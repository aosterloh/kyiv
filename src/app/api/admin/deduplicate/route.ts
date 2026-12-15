import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { computeDHash, isDuplicateHash } from "@/lib/image-hash";
import { getStorage } from "@/lib/storage";
import { Photo } from "@/lib/types";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    const storage = getStorage();
    const gallery = await storage.getMetadata();

    // Ensure every existing photo has a 256-bit (64 hex char) dHash computed
    for (const photo of gallery.photos) {
      if (!photo.dHash || photo.dHash.length !== 64) {
        const file = await storage.getFile(photo.thumbKey) || (await storage.getFile(photo.fullKey));
        if (file) {
          photo.dHash = await computeDHash(file.buffer);
        }
      }
    }

    // Prefer keeping google-photos copies first (so album removal sync stays linked), then direct uploads
    const ordered = [...gallery.photos].sort((a, b) => {
      if (a.source === "google-photos" && b.source !== "google-photos") return -1;
      if (b.source === "google-photos" && a.source !== "google-photos") return 1;
      return 0;
    });

    const kept: Photo[] = [];
    const keptHashes: string[] = [];
    const duplicates: Photo[] = [];

    for (const photo of ordered) {
      if (photo.dHash && isDuplicateHash(photo.dHash, keptHashes)) {
        duplicates.push(photo);
      } else {
        kept.push(photo);
        if (photo.dHash) keptHashes.push(photo.dHash);
      }
    }

    for (const dup of duplicates) {
      await Promise.all([
        storage.deleteFile(dup.fullKey),
        storage.deleteFile(dup.thumbKey),
      ]);
      // Remember duplicate google-photos source URLs so future syncs don't re-import them
      if (dup.sourceUrl && gallery.syncConfig) {
        const set = new Set(gallery.syncConfig.duplicateSourceUrls || []);
        set.add(dup.sourceUrl);
        gallery.syncConfig.duplicateSourceUrls = Array.from(set);
      }
    }

    // Preserve original display order among kept photos
    const keptIds = new Set(kept.map((p) => p.id));
    gallery.photos = gallery.photos.filter((p) => keptIds.has(p.id));
    await storage.saveMetadata(gallery);

    return NextResponse.json({
      ok: true,
      removedDuplicates: duplicates.length,
      remainingPhotos: gallery.photos.length,
    });
  } catch (err) {
    console.error("POST /api/admin/deduplicate error:", err);
    return NextResponse.json(
      { error: "Duplikat-Prüfung fehlgeschlagen." },
      { status: 500 }
    );
  }
}
