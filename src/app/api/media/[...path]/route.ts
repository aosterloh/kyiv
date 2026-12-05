import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { getStorage } from "@/lib/storage";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!segments || segments.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const key = segments.join("/");
  if (!key.startsWith("photos/")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const storage = getStorage();
  const file = await storage.getFile(key);
  if (!file) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const isPreview = req.nextUrl.searchParams.get("preview") === "1";
  if (isPreview) {
    try {
      const previewBuf = await sharp(file.buffer)
        .resize({ width: 1080, height: 1080, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 74 })
        .toBuffer();

      return new NextResponse(new Uint8Array(previewBuf), {
        status: 200,
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      // Fallback to original file if sharp fails
    }
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
