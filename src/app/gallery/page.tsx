import { connection } from "next/server";
import { CityGallery } from "@/components/CityGallery";
import { CAFE_ID, cafe } from "@/config/locations";
import { getPublicGallery } from "@/lib/public-gallery";
export default async function Page() {
  await connection();
  return <CityGallery location={cafe} items={await getPublicGallery(CAFE_ID)} />;
}
