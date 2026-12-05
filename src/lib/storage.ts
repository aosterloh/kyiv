import fs from "fs/promises";
import path from "path";
import { Storage } from "@google-cloud/storage";
import { GalleryData, SyncConfig } from "./types";

export const DEFAULT_SYNC_CONFIG: SyncConfig = {
  linkedAlbumUrl: "https://photos.app.goo.gl/ux5J7qbN6PrMaywi7",
  linkedAlbumTitle: "Kyiv Paket Bilder 2026 Xmas Bilder hier ablegen",
  targetAlbumId: "weihnachten-2026",
  autoSyncEnabled: true,
  ignoredSourceUrls: [],
};

const DEFAULT_GALLERY: GalleryData = {
  albums: [
    {
      id: "weihnachten-2026",
      title: "Weihnachten 2026",
      year: 2026,
      description:
        "Aktuelle Aktion – rund 7.000 Päckchen von 45 Münchner Schulen für Kyiv",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  ],
  photos: [],
  syncConfig: DEFAULT_SYNC_CONFIG,
};

const DATA_DIR = path.join(process.cwd(), "data");
const METADATA_KEY = "metadata/gallery.json";

export interface StorageProvider {
  saveFile(key: string, buffer: Buffer, contentType?: string): Promise<void>;
  getFile(key: string): Promise<{ buffer: Buffer; contentType: string } | null>;
  deleteFile(key: string): Promise<void>;
  getMetadata(): Promise<GalleryData>;
  saveMetadata(data: GalleryData): Promise<void>;
}

class LocalStorageProvider implements StorageProvider {
  private resolvePath(key: string): string {
    const safeKey = key.replace(/^\/+/, "").replace(/\.\./g, "");
    return path.join(DATA_DIR, safeKey);
  }

  async saveFile(key: string, buffer: Buffer, _contentType?: string): Promise<void> {
    const filePath = this.resolvePath(key);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, buffer);
  }

  async getFile(key: string): Promise<{ buffer: Buffer; contentType: string } | null> {
    const filePath = this.resolvePath(key);
    try {
      const buffer = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const contentType =
        ext === ".webp"
          ? "image/webp"
          : ext === ".png"
          ? "image/png"
          : ext === ".json"
          ? "application/json"
          : "image/jpeg";
      return { buffer, contentType };
    } catch {
      return null;
    }
  }

  async deleteFile(key: string): Promise<void> {
    const filePath = this.resolvePath(key);
    try {
      await fs.unlink(filePath);
    } catch {
      // Ignore missing files
    }
  }

  async getMetadata(): Promise<GalleryData> {
    const file = await this.getFile(METADATA_KEY);
    if (!file) {
      await this.saveMetadata(DEFAULT_GALLERY);
      return structuredClone(DEFAULT_GALLERY);
    }
    try {
      const parsed = JSON.parse(file.buffer.toString("utf-8")) as GalleryData;
      if (!parsed.syncConfig) {
        parsed.syncConfig = structuredClone(DEFAULT_SYNC_CONFIG);
      }
      return parsed;
    } catch {
      return structuredClone(DEFAULT_GALLERY);
    }
  }

  async saveMetadata(data: GalleryData): Promise<void> {
    const buf = Buffer.from(JSON.stringify(data, null, 2), "utf-8");
    await this.saveFile(METADATA_KEY, buf, "application/json");
  }
}

class GcsStorageProvider implements StorageProvider {
  private bucketName: string;
  private storage: Storage;

  constructor(bucketName: string) {
    this.bucketName = bucketName;
    this.storage = new Storage();
  }

  private get bucket() {
    return this.storage.bucket(this.bucketName);
  }

  async saveFile(key: string, buffer: Buffer, contentType = "application/octet-stream"): Promise<void> {
    const file = this.bucket.file(key);
    await file.save(buffer, {
      contentType,
      resumable: false,
      metadata: {
        cacheControl: key.endsWith(".json")
          ? "no-cache"
          : "public, max-age=31536000, immutable",
      },
    });
  }

  async getFile(key: string): Promise<{ buffer: Buffer; contentType: string } | null> {
    const file = this.bucket.file(key);
    try {
      const [exists] = await file.exists();
      if (!exists) return null;
      const [buffer] = await file.download();
      const [meta] = await file.getMetadata();
      return {
        buffer,
        contentType: meta.contentType || "application/octet-stream",
      };
    } catch {
      return null;
    }
  }

  async deleteFile(key: string): Promise<void> {
    try {
      await this.bucket.file(key).delete({ ignoreNotFound: true });
    } catch {
      // Ignore
    }
  }

  async getMetadata(): Promise<GalleryData> {
    const file = await this.getFile(METADATA_KEY);
    if (!file) {
      await this.saveMetadata(DEFAULT_GALLERY);
      return structuredClone(DEFAULT_GALLERY);
    }
    try {
      const parsed = JSON.parse(file.buffer.toString("utf-8")) as GalleryData;
      if (!parsed.syncConfig) {
        parsed.syncConfig = structuredClone(DEFAULT_SYNC_CONFIG);
      }
      return parsed;
    } catch {
      return structuredClone(DEFAULT_GALLERY);
    }
  }

  async saveMetadata(data: GalleryData): Promise<void> {
    const buf = Buffer.from(JSON.stringify(data, null, 2), "utf-8");
    await this.saveFile(METADATA_KEY, buf, "application/json");
  }
}

let cachedProvider: StorageProvider | null = null;

export function getStorage(): StorageProvider {
  if (!cachedProvider) {
    const bucket = process.env.GCS_BUCKET_NAME;
    cachedProvider = bucket ? new GcsStorageProvider(bucket) : new LocalStorageProvider();
  }
  return cachedProvider;
}
