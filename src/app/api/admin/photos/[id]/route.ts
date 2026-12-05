import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  const { id } = await context.params;
  const storage = getStorage();
  const gallery = await storage.getMetadata();
  const photo = gallery.photos.find((p) => p.id === id);

  if (!photo) {
    return NextResponse.json({ error: "Foto nicht gefunden." }, { status: 404 });
  }

  await Promise.all([
    storage.deleteFile(photo.fullKey),
    storage.deleteFile(photo.thumbKey),
  ]);

  gallery.photos = gallery.photos.filter((p) => p.id !== id);
  await storage.saveMetadata(gallery);

  return NextResponse.json({ ok: true });
}
