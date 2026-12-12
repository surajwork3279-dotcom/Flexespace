import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "flexespaces_admin_session";
export const ADMIN_SESSION_TOKEN = "flexespaces-admin-v1-authenticated";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return token === ADMIN_SESSION_TOKEN;
}
