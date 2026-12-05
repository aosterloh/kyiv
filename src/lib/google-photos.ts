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

  // photos.app.goo.gl returns a 302 redirect to photos.google.com/share/... for non-browser UAs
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

  // Match lh3.googleusercontent.com/pw/... URLs embedded in the Google Photos AF_initDataCallback JSON
  const regex = /https:\/\/lh3\.googleusercontent\.com\/pw\/[A-Za-z0-9_-]+/g;
  const matches = html.match(regex) || [];

  return Array.from(new Set(matches));
}

export async function importGooglePhotosAlbum(
  albumUrl: string,
  albumId: string,
  maxPhotos = 120,
  options?: { includeIgnored?: boolean; pruneRemoved?: boolean }
): Promise<{
  imported: Photo[];
  removedCount: number;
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

  const newUrls = urls.filter((u) => !existingUrls.has(u) && !ignoredUrls.has(u));
  const skippedExisting = urls.length - newUrls.length;

  const toImport = newUrls.slice(0, maxPhotos);
  const imported: Photo[] = [];
  let failed = 0;

  const batchSize = 5;
  for (let i = 0; i < toImport.length; i += batchSize) {
    const batch = toImport.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map(async (baseUrl, idx) => {
        const downloadUrl = `${baseUrl}=w1800-h1800`;
        const imgRes = await fetch(downloadUrl, {
          headers: { "User-Agent": FETCH_USER_AGENT },
        });
        if (!imgRes.ok) {
          throw new Error(`HTTP ${imgRes.status}`);
        }
        const arrayBuf = await imgRes.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);
        const photoNum = String(gallery.photos.length + i + idx + 1).padStart(3, "0");
        const photo = await processAndSavePhoto(
          buffer,
          albumId,
          `kyiv-paeckchen-${photoNum}.jpg`,
          "google-photos"
        );
        photo.sourceUrl = baseUrl;
        return photo;
      })
    );

    for (const r of results) {
      if (r.status === "fulfilled") {
        imported.push(r.value);
      } else {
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

  let remainingPhotos = latestGallery.photos;
  let removedCount = 0;

  // Remove photos that were previously synced from Google Photos but removed from the album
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
    // Automatically remove "coming soon" placeholder photos when real photos arrive!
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
    totalFound: urls.length,
    skippedExisting,
    failed,
  };
}

/**
 * Throttled automatic sync check called when visitors load the gallery.
 * If autoSyncEnabled is true and lastCheckedAt is older than 2 minutes,
 * triggers a non-blocking sync against the linked Google Photos album.
 */
export async function maybeTriggerAutoSync(gallery: GalleryData): Promise<void> {
  const cfg = gallery.syncConfig;
  if (!cfg || !cfg.autoSyncEnabled || !cfg.linkedAlbumUrl) return;

  const lastChecked = cfg.lastCheckedAt ? new Date(cfg.lastCheckedAt).getTime() : 0;
  if (Date.now() - lastChecked < AUTO_SYNC_INTERVAL_MS) return;

  if (syncInFlight) return;

  syncInFlight = (async () => {
    try {
      await importGooglePhotosAlbum(cfg.linkedAlbumUrl, cfg.targetAlbumId, 60);
    } catch (err) {
      console.error("Background Google Photos auto-sync error:", err);
    } finally {
      syncInFlight = null;
    }
  })();
}
