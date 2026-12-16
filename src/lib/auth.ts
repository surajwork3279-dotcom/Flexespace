import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "flexespaces_admin_session";

function getConfiguredCredentials() {
  const username = (process.env.ADMIN_USERNAME || "admin").trim();
  const password = process.env.ADMIN_PASSWORD || "admin";
  return { username, password };
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function getAdminSessionToken(): string {
  const { username, password } = getConfiguredCredentials();
  const secret =
    process.env.ADMIN_SESSION_SECRET || "flexespaces-admin-session-v2";
  return crypto
    .createHmac("sha256", secret)
    .update(`${username}:${password}`)
    .digest("hex");
}

export function verifyAdminCredentials(
  username: string | undefined,
  password: string | undefined,
): boolean {
  if (typeof username !== "string" || typeof password !== "string") {
    return false;
  }
  const configured = getConfiguredCredentials();
  const userMatch = crypto.timingSafeEqual(
    sha256(username.trim()),
    sha256(configured.username),
  );
  const passMatch = crypto.timingSafeEqual(
    sha256(password),
    sha256(configured.password),
  );
  return userMatch && passMatch;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;

  const expected = getAdminSessionToken();
  return crypto.timingSafeEqual(sha256(token), sha256(expected));
}
