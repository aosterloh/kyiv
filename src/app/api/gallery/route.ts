import { NextRequest, NextResponse } from "next/server";
import { getStorage } from "@/lib/storage";
import { maybeTriggerAutoSync } from "@/lib/google-photos";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const storage = getStorage();
    const data = await storage.getMetadata();
    void maybeTriggerAutoSync(data);

    const albumId = req.nextUrl.searchParams.get("albumId");
    const photos = albumId
      ? data.photos.filter((p) => p.albumId === albumId)
      : data.photos;

    return NextResponse.json({
      albums: data.albums,
      photos,
      syncConfig: data.syncConfig,
    });
  } catch (err) {
    console.error("GET /api/gallery error:", err);
    return NextResponse.json(
      { error: "Galerie konnte nicht geladen werden." },
      { status: 500 }
    );
  }
}
