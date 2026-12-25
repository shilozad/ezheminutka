import { CityLanding } from "@/components/CityLanding";
import { CAFE_ID } from "@/config/locations";
import { mediaByLocation } from "@/config/media";
import { servicesByLocation } from "@/content/services";
import { connection } from "next/server";
import { getLocationPresentation } from "@/lib/public-content";
import { getPublicGallery } from "@/lib/public-gallery";
import { getCafeSettings, getCafeNews } from "@/lib/cafe-settings";
export default async function Home() {
  await connection();
  const [presentation, gallery, settings] = await Promise.all([
    getLocationPresentation(CAFE_ID),
    getPublicGallery(CAFE_ID),
    getCafeSettings(),
  ]);
  const news = await getCafeNews(settings);
  return (
    <CityLanding
      location={settings.location}
      tariffs={settings.tariffs}
      media={mediaByLocation[CAFE_ID]}
      services={servicesByLocation[CAFE_ID]}
      presentation={presentation}
      gallery={gallery}
      news={news}
    />
  );
}
