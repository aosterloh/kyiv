import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { computeDHash, isDuplicateHash } from "@/lib/image-hash";
import { processAndSavePhoto } from "@/lib/image-processor";
import { getStorage } from "@/lib/storage";
import { Photo } from "@/lib/types";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const albumId = String(formData.get("albumId") || "weihnachten-2026");
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "Keine Dateien ausgewählt." },
        { status: 400 }
      );
    }

    const storage = getStorage();
    const gallery = await storage.getMetadata();
    const knownHashes: string[] = gallery.photos
      .map((p) => p.dHash)
      .filter(Boolean) as string[];

    const uploaded: Photo[] = [];
    let duplicateCount = 0;
    let failed = 0;

    for (const file of files) {
      if (!(file instanceof File) || file.size === 0) continue;
      try {
        const buffer = Buffer.from(await file.arrayBuffer());
        const dHash = await computeDHash(buffer);

        if (isDuplicateHash(dHash, knownHashes)) {
          duplicateCount++;
          continue;
        }

        const photo = await processAndSavePhoto(
          buffer,
          albumId,
          file.name,
          "upload",
          dHash
        );
        knownHashes.push(dHash);
        uploaded.push(photo);
      } catch (err) {
        console.error("Failed to process uploaded file:", file.name, err);
        failed++;
      }
    }

    if (uploaded.length > 0) {
      const latest = await storage.getMetadata();
      const placeholders = latest.photos.filter((p) => p.isPlaceholder);
      for (const ph of placeholders) {
        await Promise.all([
          storage.deleteFile(ph.fullKey),
          storage.deleteFile(ph.thumbKey),
        ]);
      }
      latest.photos = [
        ...uploaded,
        ...latest.photos.filter((p) => !p.isPlaceholder),
      ];
      await storage.saveMetadata(latest);
    }

    return NextResponse.json({
      ok: true,
      uploadedCount: uploaded.length,
      duplicateCount,
      failedCount: failed,
      photos: uploaded,
    });
  } catch (err) {
    console.error("POST /api/admin/upload error:", err);
    return NextResponse.json(
      { error: "Upload fehlgeschlagen." },
      { status: 500 }
    );
  }
}
