"use client";

import { useEffect, useState } from "react";
import { Album, Photo } from "@/lib/types";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { PhotoGallery } from "./PhotoGallery";
import { ProjectStory } from "./ProjectStory";

const LIKES_STORAGE_KEY = "ukraine_paeckchen_likes";

interface HomeClientProps {
  initialAlbums: Album[];
  initialPhotos: Photo[];
}

export function HomeClient({ initialAlbums, initialPhotos }: HomeClientProps) {
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [showLikedOnly, setShowLikedOnly] = useState(false);

  const realPhotos = initialPhotos.filter((p) => !p.isPlaceholder);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LIKES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const validPhotoIds = new Set(
            initialPhotos.filter((p) => !p.isPlaceholder).map((p) => p.id)
          );
          setLikedIds(new Set(parsed.filter((id) => validPhotoIds.has(id))));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [initialPhotos]);

  const persistLikes = (next: Set<string>) => {
    try {
      localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // Ignore
    }
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      persistLikes(next);
      return next;
    });
  };

  const handleClearLikes = () => {
    setLikedIds(new Set());
    persistLikes(new Set());
    setShowLikedOnly(false);
  };

  const handleHeaderShowLiked = () => {
    setShowLikedOnly((prev) => !prev);
    const el = document.getElementById("galerie");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        likedCount={likedIds.size}
        onShowLiked={handleHeaderShowLiked}
        showLikedActive={showLikedOnly}
      />
      <main className="flex-1">
        <HeroSection realPhotoCount={realPhotos.length} />
        <PhotoGallery
          albums={initialAlbums}
          photos={initialPhotos}
          likedIds={likedIds}
          showLikedOnly={showLikedOnly}
          onSetShowLikedOnly={setShowLikedOnly}
          onToggleLike={handleToggleLike}
          onClearLikes={handleClearLikes}
        />
        <ProjectStory />
      </main>
    </div>
  );
}
