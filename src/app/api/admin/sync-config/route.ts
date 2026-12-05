import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { DEFAULT_SYNC_CONFIG, getStorage } from "@/lib/storage";

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const storage = getStorage();
    const gallery = await storage.getMetadata();
    const current = gallery.syncConfig || structuredClone(DEFAULT_SYNC_CONFIG);

    if (typeof body.autoSyncEnabled === "boolean") {
      current.autoSyncEnabled = body.autoSyncEnabled;
    }
    if (typeof body.linkedAlbumUrl === "string" && body.linkedAlbumUrl.trim()) {
      current.linkedAlbumUrl = body.linkedAlbumUrl.trim();
    }
    if (typeof body.targetAlbumId === "string" && body.targetAlbumId.trim()) {
      current.targetAlbumId = body.targetAlbumId.trim();
    }

    gallery.syncConfig = current;
    await storage.saveMetadata(gallery);

    return NextResponse.json({ ok: true, syncConfig: current });
  } catch (err) {
    console.error("PATCH /api/admin/sync-config error:", err);
    return NextResponse.json(
      { error: "Einstellungen konnten nicht gespeichert werden." },
      { status: 500 }
    );
  }
}
