import { computeDHash, isDuplicateHash } from "./image-hash";
import { processAndSavePhoto } from "./image-processor";
import { DEFAULT_SYNC_CONFIG, getStorage } from "./storage";
import { GalleryData, Photo } from "./types";

const RESOLVE_USER_AGENT = "curl/8.0";
const FETCH_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const AUTO_SYNC_INTERVAL_MS = 2 * 60 * 1000; // Check every 2 minutes max
let syncInFlight: Promise<void> | null = null;

/**
 * Extracts unique Google Photos image base URLs from a shared album page.
 */
export async function extractGooglePhotosUrls(albumUrl: string): Promise<string[]> {
  let targetUrl = albumUrl;

  if (targetUrl.includes("photos.app.goo.gl")) {
    const resolveRes = await fetch(targetUrl, {
      redirect: "manual",
      headers: { "User-Agent": RESOLVE_USER_AGENT },
      cache: "no-store",
    });
    const loc = resolveRes.headers.get("location");
    if (loc) {
      targetUrl = loc;
    }
  }

  const res = await fetch(targetUrl, {
    redirect: "follow",
    cache: "no-store",
    headers: {
      "User-Agent": FETCH_USER_AGENT,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });

  if (!res.ok) {
    throw new Error(`Google Photos album could not be fetched (HTTP ${res.status})`);
  }

  const html = await res.text();
  const regex = /https:\/\/lh3\.googleusercontent\.com\/pw\/[A-Za-z0-9_-]+/g;
  const matches = html.match(regex) || [];

  return Array.from(new Set(matches));
}

export async function importGooglePhotosAlbum(
  albumUrl: string,
  albumId: string,
  maxPhotos = 500,
  options?: { includeIgnored?: boolean; pruneRemoved?: boolean }
): Promise<{
  imported: Photo[];
  removedCount: number;
  duplicateCount: number;
  totalFound: number;
  skippedExisting: number;
  failed: number;
}> {
  const urls = await extractGooglePhotosUrls(albumUrl);
  const currentUrlSet = new Set(urls);
  const storage = getStorage();
  const gallery = await storage.getMetadata();

  const existingUrls = new Set(
    gallery.photos.map((p) => p.sourceUrl).filter(Boolean) as string[]
  );
  const ignoredUrls = new Set(
    options?.includeIgnored ? [] : gallery.syncConfig?.ignoredSourceUrls || []
  );
  const knownDuplicateUrls = new Set(
    gallery.syncConfig?.duplicateSourceUrls || []
  );

  // Known perceptual hashes across ALL existing photos (both direct uploads & google-photos)
  const knownHashes: string[] = gallery.photos
    .map((p) => p.dHash)
    .filter(Boolean) as string[];

  const newUrls = urls.filter(
    (u) => !existingUrls.has(u) && !ignoredUrls.has(u) && !knownDuplicateUrls.has(u)
  );
  const skippedExisting = urls.length - newUrls.length;

  const toImport = newUrls.slice(0, maxPhotos);
  const imported: Photo[] = [];
  const newlyDetectedDuplicateUrls: string[] = [];
  let duplicateCount = 0;
  let failed = 0;

  const batchSize = 5;
  for (let i = 0; i < toImport.length; i += batchSize) {
    const batch = toImport.slice(i, i + batchSize);
    const downloaded = await Promise.allSettled(
      batch.map(async (baseUrl, idx) => {
        const downloadUrl = `${baseUrl}=w1800-h1800`;
        const imgRes = await fetch(downloadUrl, {
          headers: { "User-Agent": FETCH_USER_AGENT },
        });
        if (!imgRes.ok) {
          throw new Error(`HTTP ${imgRes.status}`);
        }
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        const dHash = await computeDHash(buffer);
        return { baseUrl, buffer, dHash, idx };
      })
    );

    // Check perceptual hashes sequentially within the batch to avoid intra-batch duplicates too
    for (const r of downloaded) {
      if (r.status !== "fulfilled") {
        failed++;
        continue;
      }
      const { baseUrl, buffer, dHash, idx } = r.value;
      if (isDuplicateHash(dHash, knownHashes)) {
        duplicateCount++;
        newlyDetectedDuplicateUrls.push(baseUrl);
        continue;
      }
      try {
        const photoNum = String(gallery.photos.length + i + idx + 1).padStart(3, "0");
        const photo = await processAndSavePhoto(
          buffer,
          albumId,
          `kyiv-paeckchen-${photoNum}.jpg`,
          "google-photos",
          dHash
        );
        photo.sourceUrl = baseUrl;
        knownHashes.push(dHash);
        imported.push(photo);
      } catch {
        failed++;
      }
    }
  }

  // Reload latest metadata before saving
  const latestGallery = await storage.getMetadata();
  if (!latestGallery.syncConfig) {
    latestGallery.syncConfig = structuredClone(DEFAULT_SYNC_CONFIG);
  }
  latestGallery.syncConfig.lastCheckedAt = new Date().toISOString();
  latestGallery.syncConfig.lastImportedCount = imported.length;

  // Keep duplicateSourceUrls pruned to only URLs still present in the album
  const mergedDupUrls = new Set([
    ...(latestGallery.syncConfig.duplicateSourceUrls || []).filter((u) =>
      currentUrlSet.has(u)
    ),
    ...newlyDetectedDuplicateUrls,
  ]);
  latestGallery.syncConfig.duplicateSourceUrls = Array.from(mergedDupUrls);

  let remainingPhotos = latestGallery.photos;
  let removedCount = 0;

  if (options?.pruneRemoved !== false) {
    const toRemove = remainingPhotos.filter(
      (p) =>
        p.source === "google-photos" &&
        p.sourceUrl &&
        !currentUrlSet.has(p.sourceUrl)
    );
    for (const oldPhoto of toRemove) {
      await Promise.all([
        storage.deleteFile(oldPhoto.fullKey),
        storage.deleteFile(oldPhoto.thumbKey),
      ]);
    }
    removedCount = toRemove.length;
    if (removedCount > 0) {
      const removedIds = new Set(toRemove.map((p) => p.id));
      remainingPhotos = remainingPhotos.filter((p) => !removedIds.has(p.id));
    }
  }

  if (imported.length > 0) {
    const placeholders = remainingPhotos.filter((p) => p.isPlaceholder);
    for (const ph of placeholders) {
      await Promise.all([
        storage.deleteFile(ph.fullKey),
        storage.deleteFile(ph.thumbKey),
      ]);
    }
    const nonPlaceholders = remainingPhotos.filter((p) => !p.isPlaceholder);
    latestGallery.photos = [...imported, ...nonPlaceholders];
  } else {
    latestGallery.photos = remainingPhotos;
  }

  await storage.saveMetadata(latestGallery);

  return {
    imported,
    removedCount,
    duplicateCount,
    totalFound: urls.length,
    skippedExisting,
    failed,
  };
}

export async function maybeTriggerAutoSync(gallery: GalleryData): Promise<void> {
  const cfg = gallery.syncConfig;
  if (!cfg || !cfg.autoSyncEnabled || !cfg.linkedAlbumUrl) return;

  const lastChecked = cfg.lastCheckedAt ? new Date(cfg.lastCheckedAt).getTime() : 0;
  if (Date.now() - lastChecked < AUTO_SYNC_INTERVAL_MS) return;

  if (syncInFlight) return;

  syncInFlight = (async () => {
    try {
      await importGooglePhotosAlbum(cfg.linkedAlbumUrl, cfg.targetAlbumId, 500);
    } catch (err) {
      console.error("Background Google Photos auto-sync error:", err);
    } finally {
      syncInFlight = null;
    }
  })();
}
