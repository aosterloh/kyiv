import { getStorage } from "@/lib/storage";
import { maybeTriggerAutoSync } from "@/lib/google-photos";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const storage = getStorage();
  const data = await storage.getMetadata();

  // Trigger non-blocking background sync if due
  void maybeTriggerAutoSync(data);

  return (
    <HomeClient initialAlbums={data.albums} initialPhotos={data.photos} />
  );
}
