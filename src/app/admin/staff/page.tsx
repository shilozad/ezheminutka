import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin-auth";
import { getStaff } from "@/lib/admin-staff";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { StaffEditor } from "@/components/admin/StaffEditor";
export const dynamic = "force-dynamic";
export default async function Page() {
  const admin = await getAdminContext().catch(() => null);
  if (!admin) redirect("/admin/login");
  if (admin.role !== "SUPERADMIN") redirect("/admin");
  return (
    <div className="admin-page">
      <AdminHeader admin={admin} subtitle="Сотрудники" />
      <section className="admin-content appearance">
        <StaffEditor initial={await getStaff()} />
      </section>
    </div>
  );
}
