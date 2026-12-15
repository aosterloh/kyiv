import { computeDHash, isDuplicateHash } from "./image-hash";
import { processAndSavePhoto } from "./image-processor";
import { DEFAULT_SYNC_CONFIG, getStorage } from "./storage";
import { GalleryData, Photo } from "./types";

const RESOLVE_USER_AGENT = "curl/8.0";
const FETCH_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const AUTO_SYNC_INTERVAL_MS = 2 * 60 * 1000; // Check every 2 minutes max
const MAX_ALBUM_PAGES = 20; // Up to ~6,000 photos
let syncInFlight: Promise<void> | null = null;

export interface GooglePhotoItem {
  url: string;
  timestampMs?: number;
}

function parseItemsArray(items: unknown): GooglePhotoItem[] {
  if (!Array.isArray(items)) return [];
  const parsed: GooglePhotoItem[] = [];
  for (const item of items) {
    if (!Array.isArray(item)) continue;
    const rawUrl = item[1]?.[0];
    if (typeof rawUrl !== "string" || !rawUrl.startsWith("https://lh3.googleusercontent.com/pw/")) {
      continue;
    }
    const baseUrl = rawUrl.split("=")[0];
    const ts = typeof item[2] === "number" && item[2] > 0 ? item[2] : undefined;
    parsed.push({ url: baseUrl, timestampMs: ts });
  }
  return parsed;
}

async function fetchGooglePhotosNextPage(
  shareId: string,
  shareKey: string,
  pageToken: string
): Promise<{ items: GooglePhotoItem[]; nextToken: string | null }> {
  const fReq = JSON.stringify([
    [
      [
        "snAcKc",
        JSON.stringify([shareId, pageToken, null, shareKey]),
        null,
        "generic",
      ],
    ],
  ]);

  const res = await fetch(
    "https://photos.google.com/_/PhotosUi/data/batchexecute?rpcids=snAcKc",
    {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": FETCH_USER_AGENT,
      },
      body: `f.req=${encodeURIComponent(fReq)}`,
    }
  );

  if (!res.ok) {
    return { items: [], nextToken: null };
  }

  const text = await res.text();
  // batchexecute wraps lines with )]}' prefix and numeric chunk lengths
  const lines = text.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("[[")) continue;
    try {
      const outer = JSON.parse(trimmed);
      const rpcEntry = Array.isArray(outer)
        ? outer.find((entry: unknown) => Array.isArray(entry) && entry[1] === "snAcKc")
        : null;
      if (!rpcEntry || typeof rpcEntry[2] !== "string") continue;

      const payload = JSON.parse(rpcEntry[2]);
      const items = parseItemsArray(payload?.[1]);
      const nextToken =
        typeof payload?.[2] === "string" && payload[2].length > 0
          ? payload[2]
          : null;
      return { items, nextToken };
    } catch {
      // Try next line
    }
  }

  // Fallback regex if JSON structure changes
  const fallbackUrls = Array.from(
    new Set(text.match(/https:\/\/lh3\.googleusercontent\.com\/pw\/[A-Za-z0-9_-]+/g) || [])
  );
  return {
    items: fallbackUrls.map((url) => ({ url })),
    nextToken: null,
  };
}

/**
 * Extracts all Google Photos items (across all pages via snAcKc pagination)
 * together with each photo's real Google Photos timestamp.
 */
export async function extractGooglePhotosItems(albumUrl: string): Promise<GooglePhotoItem[]> {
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

  const finalUrl = res.url || targetUrl;
  const html = await res.text();

  const seen = new Map<string, GooglePhotoItem>();
  let nextToken: string | null = null;

  // Parse Page 1 from AF_initDataCallback ds:1
  const ds1Match = html.match(
    /AF_initDataCallback\(\{key:\s*'ds:1',[^]*?data:(\[[\s\S]*?\]),\s*sideChannel:/
  );
  if (ds1Match) {
    try {
      const data = JSON.parse(ds1Match[1]);
      for (const item of parseItemsArray(data?.[1])) {
        if (!seen.has(item.url)) seen.set(item.url, item);
      }
      if (typeof data?.[2] === "string" && data[2].length > 0) {
        nextToken = data[2];
      }
    } catch {
      // Fallback below
    }
  }

  // Paginate remaining pages via snAcKc RPC
  const shareIdMatch = finalUrl.match(/\/share\/([^/?#]+)/);
  const shareKeyMatch = finalUrl.match(/[?&]key=([^&#]+)/);
  if (nextToken && shareIdMatch && shareKeyMatch) {
    const shareId = shareIdMatch[1];
    const shareKey = shareKeyMatch[1];
    let pageCount = 1;

    while (nextToken && pageCount < MAX_ALBUM_PAGES) {
      pageCount++;
      const page = await fetchGooglePhotosNextPage(shareId, shareKey, nextToken);
      for (const item of page.items) {
        if (!seen.has(item.url)) seen.set(item.url, item);
      }
      if (!page.nextToken || page.nextToken === nextToken || page.items.length === 0) {
        break;
      }
      nextToken = page.nextToken;
    }
  }

  // Fallback regex if ds:1 parsing yielded nothing
  if (seen.size === 0) {
    const regex = /https:\/\/lh3\.googleusercontent\.com\/pw\/[A-Za-z0-9_-]+/g;
    const matches = html.match(regex) || [];
    for (const url of matches) {
      if (!seen.has(url)) seen.set(url, { url });
    }
  }

  return Array.from(seen.values());
}

export async function importGooglePhotosAlbum(
  albumUrl: string,
  albumId: string,
  maxPhotos = 1000,
  options?: { includeIgnored?: boolean; pruneRemoved?: boolean }
): Promise<{
  imported: Photo[];
  removedCount: number;
  duplicateCount: number;
  totalFound: number;
  skippedExisting: number;
  failed: number;
}> {
  const items = await extractGooglePhotosItems(albumUrl);
  const currentUrlMap = new Map(items.map((it) => [it.url, it]));
  const storage = getStorage();
  const gallery = await storage.getMetadata();

  // Claim sync window immediately so other Cloud Run instances don't start overlapping syncs
  if (!gallery.syncConfig) {
    gallery.syncConfig = structuredClone(DEFAULT_SYNC_CONFIG);
  }
  gallery.syncConfig.lastCheckedAt = new Date().toISOString();
  await storage.saveMetadata(gallery);

  const existingUrls = new Set(
    gallery.photos.map((p) => p.sourceUrl).filter(Boolean) as string[]
  );
  const ignoredUrls = new Set(
    options?.includeIgnored ? [] : gallery.syncConfig?.ignoredSourceUrls || []
  );
  const knownDuplicateUrls = new Set(
    gallery.syncConfig?.duplicateSourceUrls || []
  );

  // Known 256-bit perceptual hashes across ALL existing photos
  const knownHashes: string[] = gallery.photos
    .map((p) => p.dHash)
    .filter((h): h is string => Boolean(h && h.length === 64));

  const newItems = items.filter(
    (it) =>
      !existingUrls.has(it.url) &&
      !ignoredUrls.has(it.url) &&
      !knownDuplicateUrls.has(it.url)
  );
  const skippedExisting = items.length - newItems.length;

  const toImport = newItems.slice(0, maxPhotos);
  const imported: Photo[] = [];
  const newlyDetectedDuplicateUrls: string[] = [];
  let duplicateCount = 0;
  let failed = 0;

  const batchSize = 5;
  for (let i = 0; i < toImport.length; i += batchSize) {
    const batch = toImport.slice(i, i + batchSize);
    const downloaded = await Promise.allSettled(
      batch.map(async (item, idx) => {
        const downloadUrl = `${item.url}=w1800-h1800`;
        const imgRes = await fetch(downloadUrl, {
          headers: { "User-Agent": FETCH_USER_AGENT },
        });
        if (!imgRes.ok) {
          throw new Error(`HTTP ${imgRes.status}`);
        }
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        const dHash = await computeDHash(buffer);
        return { item, buffer, dHash, idx };
      })
    );

    for (const r of downloaded) {
      if (r.status !== "fulfilled") {
        failed++;
        continue;
      }
      const { item, buffer, dHash, idx } = r.value;
      if (isDuplicateHash(dHash, knownHashes)) {
        duplicateCount++;
        newlyDetectedDuplicateUrls.push(item.url);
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
        photo.sourceUrl = item.url;
        if (item.timestampMs) {
          photo.uploadedAt = new Date(item.timestampMs).toISOString();
        }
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
      currentUrlMap.has(u)
    ),
    ...newlyDetectedDuplicateUrls,
  ]);
  latestGallery.syncConfig.duplicateSourceUrls = Array.from(mergedDupUrls);

  // Backfill real Google Photos timestamps on already-imported photos so sort order matches Google Photos
  let remainingPhotos = latestGallery.photos.map((p) => {
    if (p.source === "google-photos" && p.sourceUrl) {
      const match = currentUrlMap.get(p.sourceUrl);
      if (match?.timestampMs) {
        return { ...p, uploadedAt: new Date(match.timestampMs).toISOString() };
      }
    }
    return p;
  });

  let removedCount = 0;

  if (options?.pruneRemoved !== false && currentUrlMap.size > 0) {
    const toRemove = remainingPhotos.filter(
      (p) =>
        p.source === "google-photos" &&
        p.sourceUrl &&
        !currentUrlMap.has(p.sourceUrl)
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
    const existingLatestUrls = new Set(
      nonPlaceholders.map((p) => p.sourceUrl).filter(Boolean) as string[]
    );
    const uniqueNew: Photo[] = [];
    for (const p of imported) {
      if (p.sourceUrl && existingLatestUrls.has(p.sourceUrl)) {
        // Another concurrent sync already saved this exact photo — remove orphan files
        await Promise.all([
          storage.deleteFile(p.fullKey),
          storage.deleteFile(p.thumbKey),
        ]);
        continue;
      }
      if (p.sourceUrl) existingLatestUrls.add(p.sourceUrl);
      uniqueNew.push(p);
    }
    latestGallery.photos = [...uniqueNew, ...nonPlaceholders];
  } else {
    latestGallery.photos = remainingPhotos;
  }

  // Final defense-in-depth: guarantee no two entries share the exact same sourceUrl
  const seenUrls = new Set<string>();
  const dedupedPhotos: Photo[] = [];
  for (const p of latestGallery.photos) {
    if (p.sourceUrl) {
      if (seenUrls.has(p.sourceUrl)) continue;
      seenUrls.add(p.sourceUrl);
    }
    dedupedPhotos.push(p);
  }
  latestGallery.photos = dedupedPhotos;

  // Keep stored order newest-first by real timestamp
  latestGallery.photos.sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  );

  await storage.saveMetadata(latestGallery);

  return {
    imported,
    removedCount,
    duplicateCount,
    totalFound: items.length,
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
      await importGooglePhotosAlbum(cfg.linkedAlbumUrl, cfg.targetAlbumId, 1000);
    } catch (err) {
      console.error("Background Google Photos auto-sync error:", err);
    } finally {
      syncInFlight = null;
    }
  })();
}
