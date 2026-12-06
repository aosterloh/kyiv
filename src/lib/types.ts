export interface Album {
  id: string;
  title: string;
  year: number;
  description?: string;
  createdAt: string;
}

export interface Photo {
  id: string;
  albumId: string;
  filename: string;
  thumbKey: string;
  fullKey: string;
  width: number;
  height: number;
  uploadedAt: string;
  source: "upload" | "google-photos" | "placeholder";
  sourceUrl?: string;
  isPlaceholder?: boolean;
  dHash?: string;
}

export interface SyncConfig {
  linkedAlbumUrl: string;
  linkedAlbumTitle: string;
  targetAlbumId: string;
  autoSyncEnabled: boolean;
  lastCheckedAt?: string;
  lastImportedCount?: number;
  ignoredSourceUrls?: string[];
  duplicateSourceUrls?: string[];
}

export interface GalleryData {
  albums: Album[];
  photos: Photo[];
  syncConfig?: SyncConfig;
}
