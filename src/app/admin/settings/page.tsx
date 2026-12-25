import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin-auth";
import { getCafeSettings } from "@/lib/cafe-settings";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SettingsEditor } from "@/components/admin/SettingsEditor";
export const dynamic = "force-dynamic";
export default async function Page() {
  const admin = await getAdminContext().catch(() => null);
  if (!admin) redirect("/admin/login");
  return (
    <div className="admin-page">
      <AdminHeader admin={admin} subtitle="Тарифы, контакты и новости" />
      <section className="admin-content appearance">
        <SettingsEditor initial={await getCafeSettings()} />
      </section>
    </div>
  );
}
