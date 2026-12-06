import crypto from "crypto";
import sharp from "sharp";
import { computeDHash } from "./image-hash";
import { getStorage } from "./storage";
import { Photo } from "./types";

export async function processAndSavePhoto(
  inputBuffer: Buffer,
  albumId: string,
  originalFilename: string,
  source: "upload" | "google-photos",
  precomputedDHash?: string
): Promise<Photo> {
  const storage = getStorage();
  const id = crypto.randomUUID();
  const safeBase = originalFilename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.[^.]+$/, "")
    .slice(0, 60) || "foto";

  const dHash = precomputedDHash || (await computeDHash(inputBuffer));

  // Auto-orient from EXIF and generate optimized full-res JPEG (max 2000px)
  const fullSharp = sharp(inputBuffer)
    .rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true });

  const { data: fullBuffer, info: fullInfo } = await fullSharp
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  // Generate fast WebP thumbnail (max 420px wide)
  const thumbBuffer = await sharp(inputBuffer)
    .rotate()
    .resize({ width: 420, height: 420, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 75 })
    .toBuffer();

  const fullKey = `photos/${albumId}/full/${id}.jpg`;
  const thumbKey = `photos/${albumId}/thumb/${id}.webp`;

  await Promise.all([
    storage.saveFile(fullKey, fullBuffer, "image/jpeg"),
    storage.saveFile(thumbKey, thumbBuffer, "image/webp"),
  ]);

  return {
    id,
    albumId,
    filename: `${safeBase}.jpg`,
    thumbKey,
    fullKey,
    width: fullInfo.width || 1200,
    height: fullInfo.height || 900,
    uploadedAt: new Date().toISOString(),
    source,
    dHash,
  };
}
