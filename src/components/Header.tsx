"use client";

import Link from "next/link";
import { Gift, Heart, Lock, Moon, Sun, Users } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface HeaderProps {
  likedCount?: number;
  onShowLiked?: () => void;
  showLikedActive?: boolean;
}

export function Header({
  likedCount = 0,
  onShowLiked,
  showLikedActive = false,
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
      {/* Subtle Ukraine Flag Ribbon */}
      <div className="ua-ribbon w-full" aria-hidden="true" />

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0057B7] text-[#FFD700] shadow-sm transition-transform group-hover:scale-105">
            <Gift className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-[var(--text-primary)]">
              Päckchen mit Herz
            </span>
            <span
              className="block text-xs font-medium"
              style={{ color: "var(--accent-text)" }}
            >
              München für Kyiv
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-[var(--text-secondary)] md:flex">
          <a
            href="/#galerie"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Fotogalerie
          </a>
          <a
            href="/#projekt"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Über das Projekt
          </a>
          <a
            href="/#spenden"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Spenden
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {onShowLiked && likedCount > 0 && (
            <button
              type="button"
              onClick={onShowLiked}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                showLikedActive
                  ? "bg-rose-600 text-white shadow-sm"
                  : "bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
              }`}
              title="Gemerkte Fotos anzeigen"
            >
              <Heart className="h-4 w-4 fill-current" />
              <span className="hidden sm:inline">Auswahl</span>
              <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-xs font-semibold dark:bg-white/15">
                {likedCount}
              </span>
            </button>
          )}

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            aria-label="Design wechseln (Hell/Dunkel)"
            title={theme === "light" ? "Dunkles Design" : "Helles Design"}
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          <Link
            href="/team"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs sm:text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[#0057B7] hover:text-[var(--accent-text)]"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Das Team</span>
          </Link>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0057B7] px-3 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#004494] dark:text-[#FFD700]"
          >
            <Lock className="h-3.5 w-3.5 text-[#FFD700]" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
