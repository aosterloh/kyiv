"use client";

import { useEffect, useState } from "react";
import { ArrowDownUp, Download, Heart, Images, Loader2, Trash2 } from "lucide-react";
import { Album, Photo } from "@/lib/types";
import { Lightbox } from "./Lightbox";

interface PhotoGalleryProps {
  albums: Album[];
  photos: Photo[];
  likedIds: Set<string>;
  showLikedOnly: boolean;
  onSetShowLikedOnly: (val: boolean) => void;
  onToggleLike: (id: string) => void;
  onClearLikes: () => void;
}

const SORT_STORAGE_KEY = "ukraine_paeckchen_sort";

export function PhotoGallery({
  albums,
  photos,
  likedIds,
  showLikedOnly,
  onSetShowLikedOnly,
  onToggleLike,
  onClearLikes,
}: PhotoGalleryProps) {
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SORT_STORAGE_KEY);
      if (saved === "newest" || saved === "oldest") {
        setSortOrder(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleToggleSort = () => {
    setSortOrder((prev) => {
      const next = prev === "newest" ? "oldest" : "newest";
      try {
        localStorage.setItem(SORT_STORAGE_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const visiblePhotos = photos
    .filter((photo) => {
      if (showLikedOnly) {
        return !photo.isPlaceholder && likedIds.has(photo.id);
      }
      if (selectedAlbumId !== "all") {
        return photo.albumId === selectedAlbumId;
      }
      return true;
    })
    .sort((a, b) => {
      const diff =
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      return sortOrder === "newest" ? diff : -diff;
    });

  const onlyPlaceholderVisible =
    visiblePhotos.length === 1 && Boolean(visiblePhotos[0].isPlaceholder);

  const realPhotoCount = photos.filter((p) => !p.isPlaceholder).length;

  const handleDownloadLikedZip = async () => {
    if (likedIds.size === 0 || downloadingZip) return;
    setDownloadingZip(true);
    try {
      const res = await fetch("/api/download-zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoIds: Array.from(likedIds) }),
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "paeckchen-mit-herz-auswahl.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Der ZIP-Download konnte leider nicht gestartet werden.");
    } finally {
      setDownloadingZip(false);
    }
  };

  const allActive = !showLikedOnly && selectedAlbumId === "all";

  return (
    <section id="galerie" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Filter Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Bilder der Weihnachtsaktion 2026
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {onlyPlaceholderVisible
              ? "Die neuen Fotos der Weihnachtsaktion 2026 folgen in Kürze direkt aus Kyiv."
              : "Klicke auf ein Foto zum Vergrößern oder auf das Herz ♥, um Bilder für den späteren Download zu sammeln."}
          </p>
        </div>

        {realPhotoCount > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSetShowLikedOnly(false);
                setSelectedAlbumId("all");
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                allActive
                  ? "btn-ua-primary shadow-xs"
                  : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Alle ({realPhotoCount})
            </button>

            {albums.map((album) => {
              const count = photos.filter(
                (p) => p.albumId === album.id && !p.isPlaceholder
              ).length;
              if (count === 0) return null;
              const active = !showLikedOnly && selectedAlbumId === album.id;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => {
                    onSetShowLikedOnly(false);
                    setSelectedAlbumId(album.id);
                  }}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    active
                      ? "btn-ua-primary shadow-xs"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {album.title} ({count})
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onSetShowLikedOnly(!showLikedOnly)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                showLikedOnly
                  ? "bg-rose-600 text-white shadow-xs"
                  : "bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  showLikedOnly || likedIds.size > 0 ? "fill-current" : ""
                }`}
              />
              <span>Meine Auswahl ({likedIds.size})</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSort}
              title="Sortierung wechseln"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[#0057B7] hover:text-[var(--text-primary)]"
            >
              <ArrowDownUp className="h-3.5 w-3.5 text-[#0057B7] dark:text-[#FFD700]" />
              <span>
                {sortOrder === "newest" ? "Neueste zuerst" : "Älteste zuerst"}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {visiblePhotos.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <Images className="h-12 w-12 text-[var(--text-secondary)]/50" />
          <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
            {showLikedOnly
              ? "Noch keine Fotos gemerkt"
              : "Noch keine Fotos in diesem Album"}
          </h3>
          <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            {showLikedOnly
              ? "Tippe auf das Herz-Symbol an einem Foto, um es in deiner persönlichen Auswahl zu speichern."
              : "Sobald die neuen Fotos im Admin-Bereich hochgeladen werden, erscheinen sie hier."}
          </p>
        </div>
      ) : onlyPlaceholderVisible ? (
        /* Featured Coming-Soon Card when only the placeholder image is present */
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="group relative block w-full overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-md transition-all hover:shadow-xl focus:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/media/${visiblePhotos[0].fullKey}`}
              alt="Bilder von diesem Jahr sind bald hier zu sehen"
              className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
            />
          </button>
        </div>
      ) : (
        /* Google Photos-style responsive grid */
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 md:grid-cols-4 lg:grid-cols-5">
          {visiblePhotos.map((photo, index) => {
            const isLiked = likedIds.has(photo.id);
            return (
              <div
                key={photo.id}
                className="group relative aspect-square overflow-hidden rounded-xl bg-[var(--bg-subtle)] shadow-xs transition-transform duration-200 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="h-full w-full focus:outline-none"
                  aria-label={`Foto ${index + 1} öffnen`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/media/${photo.thumbKey}`}
                    alt={photo.filename}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>

                {/* Subtle top gradient on hover */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

                {/* Heart / Like button */}
                {!photo.isPlaceholder && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(photo.id);
                    }}
                    aria-label={
                      isLiked ? "Foto nicht mehr merken" : "Foto merken"
                    }
                    className={`absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm transition-all ${
                      isLiked
                        ? "bg-rose-600 text-white shadow-md scale-100"
                        : "bg-black/35 text-white opacity-90 hover:bg-black/60 sm:opacity-0 sm:group-hover:opacity-100"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`}
                    />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Download Bar when photos are liked */}
      {likedIds.size > 0 && (
        <div className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)]/95 px-4 py-2.5 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2 pl-1 text-sm font-semibold text-[var(--text-primary)]">
            <Heart className="h-4 w-4 fill-rose-600 text-rose-600" />
            <span>
              {likedIds.size} {likedIds.size === 1 ? "Foto" : "Fotos"} gemerkt
            </span>
          </div>

          <button
            type="button"
            onClick={handleDownloadLikedZip}
            disabled={downloadingZip}
            className="btn-ua-primary inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm disabled:opacity-60"
          >
            {downloadingZip ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4 text-[#FFD700]" />
            )}
            <span>
              {downloadingZip ? "Wird gepackt..." : "Als ZIP herunterladen"}
            </span>
          </button>

          <button
            type="button"
            onClick={onClearLikes}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-rose-600"
            title="Auswahl leeren"
            aria-label="Auswahl leeren"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={visiblePhotos}
          currentIndex={lightboxIndex}
          likedIds={likedIds}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
          onToggleLike={onToggleLike}
        />
      )}
    </section>
  );
}
