import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { importGooglePhotosAlbum } from "@/lib/google-photos";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const url = typeof body?.url === "string" ? body.url.trim() : "";
    const albumId =
      typeof body?.albumId === "string" ? body.albumId : "weihnachten-2026";
    const maxPhotos =
      typeof body?.maxPhotos === "number" ? Math.min(body.maxPhotos, 1000) : 1000;
    const includeIgnored = Boolean(body?.includeIgnored);

    if (!url || !url.startsWith("http")) {
      return NextResponse.json(
        { error: "Bitte einen gültigen Google-Photos-Link eingeben." },
        { status: 400 }
      );
    }

    const result = await importGooglePhotosAlbum(url, albumId, maxPhotos, {
      includeIgnored,
    });
    return NextResponse.json({
      ok: true,
      importedCount: result.imported.length,
      removedCount: result.removedCount,
      duplicateCount: result.duplicateCount,
      totalFound: result.totalFound,
      skippedExisting: result.skippedExisting,
      failedCount: result.failed,
      photos: result.imported,
    });
  } catch (err) {
    console.error("POST /api/admin/import-gphotos error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Google-Photos-Import fehlgeschlagen.",
      },
      { status: 500 }
    );
  }
}
