import "server-only";
import { getPool } from "./db";
export type Staff = { id: string; username: string; displayName: string; active: boolean };
export async function getStaff(): Promise<Staff[]> {
  const r = await getPool().query(`SELECT u.id,u.username,u.display_name "displayName",u.active
    FROM admin_users u WHERE u.role='LOCATION_ADMIN' AND EXISTS
    (SELECT 1 FROM admin_user_locations a WHERE a.admin_user_id=u.id AND a.location_id='spb')
    ORDER BY u.active DESC,u.username`);
  return r.rows;
}
