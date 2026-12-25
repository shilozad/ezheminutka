import { getAdminContext } from "@/lib/admin-auth";
import { verifySameOrigin } from "@/lib/admin-origin";
import { getPool } from "@/lib/db";
import { hashAdminPassword } from "@/lib/admin-password";
import { randomUUID } from "node:crypto";
const err = (message: string, status: number) => Response.json({ error: { message } }, { status });
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) return err("Запрос отклонён.", 403);
  try {
    const admin = await getAdminContext();
    if (!admin) return err("Требуется вход.", 401);
    if (admin.role !== "SUPERADMIN") return err("Требуются права владельца.", 403);
    let body;
    try {
      body = await request.json();
    } catch {
      return err("Проверьте данные.", 400);
    }
    const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
    const name = typeof body?.displayName === "string" ? body.displayName.trim() : "";
    const password = body?.password;
    if (
      !/^[a-z0-9_.-]{3,80}$/.test(username) ||
      !name ||
      name.length > 120 ||
      typeof password !== "string" ||
      password.length < 12 ||
      password.length > 128
    )
      return err(
        "Логин: 3–80 латинских букв, цифр или . _ -; пароль: 12–128 символов; укажите имя.",
        422,
      );
    const id = randomUUID(),
      hash = await hashAdminPassword(password),
      client = await getPool().connect();
    try {
      await client.query("BEGIN");
      await client.query(
        "INSERT INTO admin_users(id,username,display_name,password_hash,role) VALUES($1,$2,$3,$4,'LOCATION_ADMIN')",
        [id, username, name, hash],
      );
      await client.query(
        "INSERT INTO admin_user_locations(admin_user_id,location_id) VALUES($1,'spb')",
        [id],
      );
      await client.query("COMMIT");
      return Response.json(
        { ok: true, staff: { id, username, displayName: name, active: true } },
        { status: 201 },
      );
    } catch (e) {
      await client.query("ROLLBACK");
      if ((e as { code?: string }).code === "23505") return err("Этот логин уже занят.", 409);
      return err("Не удалось создать сотрудника.", 503);
    } finally {
      client.release();
    }
  } catch {
    return err("Сервис временно недоступен.", 503);
  }
}
export async function PATCH(request: Request) {
  if (!verifySameOrigin(request)) return err("Запрос отклонён.", 403);
  try {
    const admin = await getAdminContext();
    if (!admin) return err("Требуется вход.", 401);
    if (admin.role !== "SUPERADMIN") return err("Требуются права владельца.", 403);
    let body;
    try {
      body = await request.json();
    } catch {
      return err("Проверьте данные.", 400);
    }
    const id = body?.id;
    if (
      typeof id !== "string" ||
      !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id) ||
      id === admin.id
    )
      return err("Некорректный сотрудник.", 422);
    const password = body.password,
      active = body.active;
    if (
      password !== undefined &&
      (typeof password !== "string" || password.length < 12 || password.length > 128)
    )
      return err("Пароль: 12–128 символов.", 422);
    if (active !== undefined && typeof active !== "boolean")
      return err("Некорректный статус.", 422);
    if (password === undefined && active === undefined) return err("Нет изменений.", 422);
    const hash = password === undefined ? null : await hashAdminPassword(password);
    const result = await getPool().query(
      `UPDATE admin_users u SET active=COALESCE($2,active),password_hash=COALESCE($3,password_hash),session_version=session_version+1,updated_at=NOW() WHERE u.id=$1 AND u.role='LOCATION_ADMIN' AND EXISTS(SELECT 1 FROM admin_user_locations a WHERE a.admin_user_id=u.id AND a.location_id='spb') RETURNING id,username,display_name "displayName",active`,
      [id, active ?? null, hash],
    );
    if (!result.rowCount) return err("Сотрудник не найден.", 404);
    return Response.json({ ok: true, staff: result.rows[0] });
  } catch {
    return err("Сервис временно недоступен.", 503);
  }
}
