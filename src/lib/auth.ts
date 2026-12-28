import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSetting } from "@/lib/db/settings";
import {
  authenticateUser,
  createUserSession,
  resolveUserBySessionToken,
  revokeSessionToken,
  ROLE_PERMISSIONS,
} from "@/lib/db/users";
import type { PermissionKey, PublicCmsUser, UserRole } from "@/lib/types";

export const ADMIN_COOKIE_NAME = "flexespaces_admin_session";

export { ROLE_PERMISSIONS };

export async function getCurrentUser(): Promise<PublicCmsUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return resolveUserBySessionToken(token);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const user = await getCurrentUser();
  return Boolean(user);
}

export async function loginAndCreateSession(
  username: string | undefined,
  password: string | undefined,
): Promise<{ user: PublicCmsUser; token: string } | null> {
  if (typeof username !== "string" || typeof password !== "string") {
    return null;
  }
  const user = await authenticateUser(username, password);
  if (!user) return null;
  const token = await createUserSession(user.id);
  return { user, token };
}

export async function logoutCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (token) {
    await revokeSessionToken(token);
  }
}

export function hasPermission(
  user: PublicCmsUser | null,
  permission: PermissionKey,
): boolean {
  if (!user || !user.isActive) return false;
  return user.permissions.includes(permission);
}

export async function canEditCustomCode(
  user: PublicCmsUser | null,
): Promise<boolean> {
  if (!user || !user.isActive) return false;
  if (user.role === "admin") return true;
  if (user.role === "seo_manager") {
    const globalSettings = await getSetting("site_global");
    return Boolean(globalSettings.allowSeoManagerCustomCode);
  }
  return false;
}

export async function requireAuth(): Promise<
  { user: PublicCmsUser; errorResponse: null } | { user: null; errorResponse: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { ok: false, error: "Authentication required. Please log in." },
        { status: 401 },
      ),
    };
  }
  return { user, errorResponse: null };
}

export async function requirePermission(
  permission: PermissionKey,
): Promise<
  { user: PublicCmsUser; errorResponse: null } | { user: null; errorResponse: NextResponse }
> {
  const auth = await requireAuth();
  if (auth.errorResponse || !auth.user) return auth;

  if (!hasPermission(auth.user, permission)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        {
          ok: false,
          error: `Forbidden: role "${auth.user.role}" does not have permission "${permission}".`,
        },
        { status: 403 },
      ),
    };
  }
  return auth;
}

export async function requireRole(
  allowedRoles: UserRole[],
): Promise<
  { user: PublicCmsUser; errorResponse: null } | { user: null; errorResponse: NextResponse }
> {
  const auth = await requireAuth();
  if (auth.errorResponse || !auth.user) return auth;

  if (!allowedRoles.includes(auth.user.role)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        {
          ok: false,
          error: `Forbidden: requires role ${allowedRoles.join(" or ")}.`,
        },
        { status: 403 },
      ),
    };
  }
  return auth;
}
