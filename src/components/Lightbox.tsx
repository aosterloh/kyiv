"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Photo } from "@/lib/types";

interface LightboxProps {
  photos: Photo[];
  currentIndex: number;
  likedIds: Set<string>;
  onClose: () => void;
  onNavigate: (index: number) => void;
  onToggleLike: (id: string) => void;
}

export function Lightbox({
  photos,
  currentIndex,
  likedIds,
  onClose,
  onNavigate,
  onToggleLike,
}: LightboxProps) {
  const [zoomed, setZoomed] = useState(false);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const photo = photos[currentIndex];

  useEffect(() => {
    setZoomed(false);
    setPreviewLoaded(false);
  }, [currentIndex]);

  // Preload adjacent previews so arrow-key navigation feels instant
  useEffect(() => {
    const toPreload = [photos[currentIndex + 1], photos[currentIndex - 1]].filter(
      Boolean
    ) as Photo[];
    for (const p of toPreload) {
      const img = new Image();
      img.src = `/api/media/${p.fullKey}?preview=1`;
    }
  }, [currentIndex, photos]);

  // Keyboard navigation: Left/Right arrows + Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (currentIndex > 0) {
          onNavigate(currentIndex - 1);
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (currentIndex < photos.length - 1) {
          onNavigate(currentIndex + 1);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      document.body.style.overflow = "";
    };
  }, [currentIndex, photos.length, onClose, onNavigate]);

  if (!photo) return null;

  const isLiked = likedIds.has(photo.id);
  const thumbUrl = `/api/media/${photo.thumbKey}`;
  const previewUrl = `/api/media/${photo.fullKey}?preview=1`;
  const fullDownloadUrl = `/api/media/${photo.fullKey}`;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Foto-Vollbildansicht"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 text-sm font-medium text-white/80">
          <span>
            {currentIndex + 1} / {photos.length}
          </span>
          <span className="hidden text-xs text-white/45 sm:inline">
            ← / → Pfeiltasten zum Blättern
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLike(photo.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              isLiked
                ? "bg-rose-600 text-white hover:bg-rose-700"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
            title={isLiked ? "Aus Auswahl entfernen" : "Foto merken"}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
            <span className="hidden sm:inline">
              {isLiked ? "Gemerkt" : "Merken"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            title={zoomed ? "Verkleinern" : "Vergrößern"}
          >
            {zoomed ? (
              <ZoomOut className="h-4 w-4" />
            ) : (
              <ZoomIn className="h-4 w-4" />
            )}
          </button>

          <a
            href={fullDownloadUrl}
            download={photo.filename}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
            title="Foto in voller Auflösung herunterladen"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Original</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            aria-label="Schließen"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Image Area */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-auto px-4 pb-6"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {currentIndex > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(currentIndex - 1);
            }}
            className="fixed left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/80 sm:left-6"
            aria-label="Vorheriges Foto"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <div className="relative flex items-center justify-center">
          {/* Instant cached thumbnail placeholder while fast WebP preview loads */}
          {!previewLoaded && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbUrl}
              alt=""
              aria-hidden="true"
              className="max-h-[82vh] max-w-[92vw] rounded-lg object-contain opacity-80 blur-[1px]"
            />
          )}

          {/* Fast ~1080px WebP preview (full-res is used for download) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={photo.id}
            src={previewUrl}
            alt={photo.filename}
            onLoad={() => setPreviewLoaded(true)}
            onClick={() => setZoomed((z) => !z)}
            className={`rounded-lg object-contain shadow-2xl transition-all duration-200 ${
              previewLoaded ? "opacity-100" : "absolute inset-0 opacity-0"
            } ${
              zoomed
                ? "max-h-none max-w-none scale-125 cursor-zoom-out"
                : "max-h-[82vh] max-w-[92vw] cursor-zoom-in"
            }`}
          />
        </div>

        {currentIndex < photos.length - 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(currentIndex + 1);
            }}
            className="fixed right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/80 sm:right-6"
            aria-label="Nächstes Foto"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>
    </div>
  );
}
