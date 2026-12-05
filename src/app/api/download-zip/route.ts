import { NextRequest, NextResponse } from "next/server";
import archiver from "archiver";
import { PassThrough } from "stream";
import { getStorage } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const photoIds: string[] = Array.isArray(body?.photoIds) ? body.photoIds : [];

    if (photoIds.length === 0) {
      return NextResponse.json(
        { error: "Keine Fotos ausgewählt." },
        { status: 400 }
      );
    }

    const storage = getStorage();
    const gallery = await storage.getMetadata();
    const idSet = new Set(photoIds);
    const selectedPhotos = gallery.photos.filter((p) => idSet.has(p.id));

    if (selectedPhotos.length === 0) {
      return NextResponse.json(
        { error: "Ausgewählte Fotos wurden nicht gefunden." },
        { status: 404 }
      );
    }

    const archive = archiver("zip", { zlib: { level: 5 } });
    const passThrough = new PassThrough();
    archive.pipe(passThrough);

    const chunks: Buffer[] = [];
    const done = new Promise<Buffer>((resolve, reject) => {
      passThrough.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
      passThrough.on("end", () => resolve(Buffer.concat(chunks)));
      passThrough.on("error", reject);
      archive.on("error", reject);
    });

    const usedNames = new Set<string>();
    for (let i = 0; i < selectedPhotos.length; i++) {
      const photo = selectedPhotos[i];
      const file = await storage.getFile(photo.fullKey);
      if (!file) continue;

      let name = photo.filename || `foto-${i + 1}.jpg`;
      if (usedNames.has(name)) {
        name = `${i + 1}-${name}`;
      }
      usedNames.add(name);
      archive.append(file.buffer, { name });
    }

    await archive.finalize();
    const zipBuffer = await done;

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="paeckchen-mit-herz-auswahl.zip"',
        "Content-Length": String(zipBuffer.length),
      },
    });
  } catch (err) {
    console.error("POST /api/download-zip error:", err);
    return NextResponse.json(
      { error: "ZIP-Download fehlgeschlagen." },
      { status: 500 }
    );
  }
}
