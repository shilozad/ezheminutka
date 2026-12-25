import { getAdminContext } from "@/lib/admin-auth";
import { verifySameOrigin } from "@/lib/admin-origin";
import { getPool } from "@/lib/db";
import { validateCafeSettings } from "@/content/cafe-settings";
const err = (message: string, status: number) => Response.json({ error: { message } }, { status });
export async function PUT(request: Request) {
  if (!verifySameOrigin(request)) return err("Запрос отклонён.", 403);
  try {
    const admin = await getAdminContext();
    if (!admin) return err("Требуется вход.", 401);
    let settings;
    try {
      settings = validateCafeSettings(await request.json());
    } catch (e) {
      return err(e instanceof Error ? e.message : "Проверьте данные.", 422);
    }
    await getPool().query(
      "INSERT INTO cafe_settings(id,settings,updated_by_admin_id) VALUES(1,$1,$2) ON CONFLICT(id) DO UPDATE SET settings=$1,updated_by_admin_id=$2,updated_at=NOW()",
      [JSON.stringify(settings), admin.id],
    );
    return Response.json({ ok: true, settings });
  } catch {
    return err("Не удалось сохранить настройки.", 503);
  }
}
