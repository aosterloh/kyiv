"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Images,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Photo, SyncConfig } from "@/lib/types";

const TARGET_ALBUM_ID = "weihnachten-2026";
const SHARED_ALBUM_DEFAULT_URL = "https://photos.app.goo.gl/ux5J7qbN6PrMaywi7";

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [syncConfig, setSyncConfig] = useState<SyncConfig>({
    linkedAlbumUrl: SHARED_ALBUM_DEFAULT_URL,
    linkedAlbumTitle: "Kyiv Paket Bilder 2026 Xmas Bilder hier ablegen",
    targetAlbumId: TARGET_ALBUM_ID,
    autoSyncEnabled: true,
  });

  const [syncingShared, setSyncingShared] = useState(false);
  const [sharedSyncMessage, setSharedSyncMessage] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [deduping, setDeduping] = useState(false);
  const [dedupStatus, setDedupStatus] = useState("");

  const loadGallery = useCallback(async () => {
    const res = await fetch("/api/gallery");
    if (res.ok) {
      const data = await res.json();
      setPhotos(data.photos || []);
      if (data.syncConfig) {
        setSyncConfig(data.syncConfig);
      }
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/session");
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          await loadGallery();
        }
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, [loadGallery]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setLoginError(data.error || "Falsches Passwort.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadGallery();
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  };

  const handleCopySharedLink = async () => {
    try {
      await navigator.clipboard.writeText(syncConfig.linkedAlbumUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Ignore
    }
  };

  const handleSyncSharedAlbum = async () => {
    setSyncingShared(true);
    setSharedSyncMessage("Prüfe Google-Photos-Album auf neue Bilder...");
    try {
      const res = await fetch("/api/admin/import-gphotos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: syncConfig.linkedAlbumUrl,
          albumId: TARGET_ALBUM_ID,
          maxPhotos: 120,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSharedSyncMessage(`Fehler: ${data.error || "Sync fehlgeschlagen"}`);
      } else if (
        data.importedCount === 0 &&
        !data.removedCount &&
        !data.duplicateCount
      ) {
        setSharedSyncMessage("Alles aktuell – keine Änderungen im Album.");
      } else {
        const parts: string[] = [];
        if (data.importedCount > 0) parts.push(`${data.importedCount} hinzugefügt`);
        if (data.removedCount > 0) parts.push(`${data.removedCount} entfernt`);
        if (data.duplicateCount > 0)
          parts.push(`${data.duplicateCount} Duplikat(e) übersprungen`);
        setSharedSyncMessage(`Synchronisiert: ${parts.join(", ")}.`);
        await loadGallery();
      }
    } catch {
      setSharedSyncMessage("Synchronisierung fehlgeschlagen.");
    } finally {
      setSyncingShared(false);
    }
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadStatus(`Lade ${files.length} Foto(s) hoch...`);
    try {
      const formData = new FormData();
      formData.append("albumId", TARGET_ALBUM_ID);
      Array.from(files).forEach((f) => formData.append("files", f));

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadStatus(`Fehler: ${data.error || "Upload fehlgeschlagen"}`);
      } else {
        const dupNote =
          data.duplicateCount > 0
            ? ` (${data.duplicateCount} Duplikat${data.duplicateCount === 1 ? "" : "e"} übersprungen)`
            : "";
        setUploadStatus(
          `${data.uploadedCount} Foto(s) hochgeladen${dupNote}!`
        );
        await loadGallery();
      }
    } catch {
      setUploadStatus("Fehler beim Hochladen.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!confirm("Dieses Foto wirklich löschen?")) return;
    const res = await fetch(`/api/admin/photos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleDeduplicate = async () => {
    setDeduping(true);
    setDedupStatus("Prüfe auf doppelte Bilder...");
    try {
      const res = await fetch("/api/admin/deduplicate", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setDedupStatus(`Fehler: ${data.error || "Prüfung fehlgeschlagen"}`);
      } else if (data.removedDuplicates === 0) {
        setDedupStatus("Keine Duplikate gefunden.");
      } else {
        setDedupStatus(
          `${data.removedDuplicates} Duplikat(e) entfernt (${data.remainingPhotos} Fotos verbleiben).`
        );
        await loadGallery();
      }
    } catch {
      setDedupStatus("Duplikat-Prüfung fehlgeschlagen.");
    } finally {
      setDeduping(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <Header />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück zur Galerie
          </Link>

          {authenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-rose-600"
            >
              <LogOut className="h-4 w-4" />
              Abmelden
            </button>
          )}
        </div>

        {checkingAuth ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#0057B7]" />
          </div>
        ) : !authenticated ? (
          /* Login Card */
          <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-8 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0057B7] text-[#FFD700]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Admin-Bereich
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Bitte Passwort eingeben, um Fotos hinzuzufügen.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Passwort
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[#0057B7] focus:outline-none"
                  placeholder="••••••••"
                />
              </div>

              {loginError && (
                <p className="text-sm font-medium text-rose-600">{loginError}</p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="btn-ua-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm disabled:opacity-60"
              >
                {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
                Anmelden
              </button>
            </form>
          </div>
        ) : (
          /* Clean, Minimal Dashboard */
          <div className="space-y-6">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Fotos hinzufügen
            </h1>

            {/* 1. Shared Google Photos Album */}
            <section className="overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-xs">
              <div className="ua-ribbon w-full" />
              <div className="p-6">
                <div className="flex items-center gap-2.5">
                  <Images className="h-5 w-5 text-[#0057B7] dark:text-[#FFD700]" />
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">
                    Google-Photos-Album (Auto-Sync aktiv)
                  </h2>
                </div>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Lege Fotos direkt im gemeinsamen Google-Photos-Album ab – neue
                  Bilder erscheinen automatisch auf der Webseite.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 rounded-xl bg-[var(--bg-subtle)] p-3">
                  <code className="min-w-0 flex-1 truncate text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                    {syncConfig.linkedAlbumUrl}
                  </code>

                  <button
                    type="button"
                    onClick={handleCopySharedLink}
                    className="btn-ua-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold shadow-xs"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-4 w-4 text-[#FFD700]" />
                        Kopiert
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[#FFD700]" />
                        Link kopieren
                      </>
                    )}
                  </button>

                  <a
                    href={syncConfig.linkedAlbumUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ua-gold inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold shadow-xs"
                  >
                    <span>Album öffnen</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleSyncSharedAlbum}
                    disabled={syncingShared}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0057B7] hover:underline disabled:opacity-50 dark:text-[#60A5FA]"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        syncingShared ? "animate-spin" : ""
                      }`}
                    />
                    <span>
                      {syncingShared
                        ? "Prüfe auf neue Fotos..."
                        : "Jetzt auf neue Fotos prüfen"}
                    </span>
                  </button>

                  {sharedSyncMessage && (
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      {sharedSyncMessage}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* 2. Direct Upload */}
            <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Upload className="h-5 w-5 text-[#0057B7] dark:text-[#60A5FA]" />
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  Direkt-Upload (Handy / Computer)
                </h2>
              </div>

              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border-color)] bg-[var(--bg-page)] px-4 py-8 text-center transition-colors hover:border-[#0057B7]">
                <Upload className="h-8 w-8 text-[var(--text-secondary)]" />
                <span className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                  {uploading ? "Wird hochgeladen..." : "Fotos auswählen"}
                </span>
                <span className="mt-1 text-xs text-[var(--text-secondary)]">
                  JPG, PNG, WebP · Mehrfachauswahl möglich
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>

              {uploadStatus && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-[#0057B7] dark:text-[#FFD700]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{uploadStatus}</span>
                </p>
              )}
            </section>

            {/* 3. Current Photos */}
            {photos.length > 0 && (
              <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    Aktuelle Bilder auf der Webseite ({photos.length})
                  </h2>
                  <button
                    type="button"
                    onClick={handleDeduplicate}
                    disabled={deduping}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#0057B7] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${deduping ? "animate-spin" : ""}`}
                    />
                    <span>
                      {deduping ? "Prüfe..." : "Duplikate entfernen"}
                    </span>
                  </button>
                </div>
                {dedupStatus && (
                  <p className="mt-2 text-xs font-medium text-[#0057B7] dark:text-[#FFD700]">
                    {dedupStatus}
                  </p>
                )}

                <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="group relative aspect-square overflow-hidden rounded-lg bg-[var(--bg-subtle)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/api/media/${photo.thumbKey}`}
                        alt={photo.filename}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {photo.isPlaceholder && (
                        <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          Platzhalter
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white opacity-90 transition-colors hover:bg-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
                        title="Foto löschen"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
