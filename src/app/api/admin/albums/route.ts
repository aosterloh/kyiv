import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const year = Number(body?.year) || new Date().getFullYear();
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";

    if (!title) {
      return NextResponse.json(
        { error: "Bitte einen Album-Titel angeben." },
        { status: 400 }
      );
    }

    const id = title
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const storage = getStorage();
    const gallery = await storage.getMetadata();

    if (gallery.albums.some((a) => a.id === id)) {
      return NextResponse.json(
        { error: "Ein Album mit diesem Namen existiert bereits." },
        { status: 409 }
      );
    }

    const album = {
      id,
      title,
      year,
      description,
      createdAt: new Date().toISOString(),
    };

    gallery.albums = [album, ...gallery.albums];
    await storage.saveMetadata(gallery);

    return NextResponse.json({ ok: true, album });
  } catch (err) {
    console.error("POST /api/admin/albums error:", err);
    return NextResponse.json(
      { error: "Album konnte nicht erstellt werden." },
      { status: 500 }
    );
  }
}
