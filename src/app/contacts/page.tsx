import { getCafeSettings } from "@/lib/cafe-settings";
import { Contacts } from "@/components/Contacts";
export const metadata = { title: "Контакты" };
export default async function Page() {
  const { location } = await getCafeSettings();
  return (
    <>
      <div className="container">
        <h1 className="sr-only">Контакты Ежеминутки</h1>
      </div>
      <Contacts location={location} />
    </>
  );
}
