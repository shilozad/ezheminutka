import { connection } from "next/server";
import { CityNews } from "@/components/CityNews";
import { getCafeSettings, getCafeNews } from "@/lib/cafe-settings";
export default async function Page() {
  await connection();
  const settings = await getCafeSettings();
  return <CityNews location={settings.location} items={await getCafeNews(settings)} />;
}
