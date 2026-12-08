# Päckchen mit Herz – München für Kyiv (`kyiv-pakete.de`)

Interactive photo gallery website for the Munich volunteer initiative **„Päckchen mit Herz – München für Kyiv“**, where ~5,500 Christmas packages packed by children from ~45 Munich primary schools are personally delivered to ~20 schools in Kyiv, Ukraine.

**Live Website:** https://kyiv-pakete.de

---

## Features

- **Google Photos-Style Gallery**: Fast lazy-loaded WebP thumbnail grid with fullscreen Lightbox viewer (`←` / `→` keyboard arrow navigation, `Esc` to close, click-to-zoom, adjacent image preloading).
- **Fast Previews & Full-Size Downloads**: Lightbox displays lightweight ~1080px WebP previews (`?preview=1`) for instant browsing, while single-photo downloads and batch ZIP downloads serve full-resolution JPEGs.
- **Like & Batch ZIP Download**: Donors can favorite photos (stored in `localStorage`, no login required) and download their selection in one click as a `.zip` archive.
- **Automatic Google Photos Sync + Removal Mirroring**: Syncs additions and deletions automatically from the shared volunteer Google Photos album every ~2 minutes (or on demand in `/admin`), copying and optimizing images into Google Cloud Storage.
- **Perceptual Duplicate Detection (`dHash`)**: 64-bit visual fingerprinting via `sharp` prevents duplicate uploads across both Direct Upload and Google Photos sync—even if resized or re-encoded via WhatsApp/iOS.
- **Password-Protected Admin Panel (`/admin`)**: Copy/open the shared Google Photos album, upload photos directly from phone or computer, deduplicate, and delete individual images.
- **Team Page (`/team`)**: Portrait cards with hover/tap bio overlays introducing the volunteer team.
- **Light & Dark Theme**: Defaults to Light mode with Ukraine flag (`#0057B7` / `#FFD700`) accents and a minimalist German **Impressum & Datenschutz** (zero-tracking) footer modal.

---

## Architecture

- **Framework**: Next.js 15 (App Router, TypeScript, Tailwind CSS v4)
- **Image Processing**: `sharp` (auto-EXIF rotation, WebP thumbnails, on-the-fly `?preview=1` WebP previews, 64-bit `dHash`)
- **ZIP Streaming**: `archiver`
- **Storage**: Pluggable adapter ([src/lib/storage.ts](src/lib/storage.ts))
  - **Local Development**: `./data/` directory (automatic fallback when `GCS_BUCKET_NAME` is unset)
  - **Production (Cloud Run)**: Google Cloud Storage (`GCS_BUCKET_NAME`)
- **Hosting & DNS**: Google Cloud Run (`europe-west1`) with native managed-SSL domain mapping via Google Cloud Domains & Cloud DNS.

---

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000 (or `npx next start -p 3005` after `npm run build`).

### Environment Variables

| Variable | Description |
| :--- | :--- |
| `GCS_BUCKET_NAME` | Optional. Google Cloud Storage bucket name for persistent media & metadata in production. Omit for local `./data/` storage. |
| `ADMIN_PASSWORD` | Password for `/admin` login. |
| `SESSION_SECRET` | Optional. Secret used to sign `HttpOnly` admin session cookies (defaults to a derived hash of `ADMIN_PASSWORD`). |

---

## Deploying to Google Cloud Run

```bash
gcloud run deploy ukraine-paeckchen \
  --source . \
  --region europe-west1 \
  --allow-unauthenticated \
  --memory 1Gi \
  --set-env-vars="GCS_BUCKET_NAME=<YOUR_BUCKET>,ADMIN_PASSWORD=<YOUR_PASSWORD>"
```
