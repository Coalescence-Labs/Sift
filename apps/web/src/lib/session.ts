import { cookies } from "next/headers";

export const SESSION_COOKIE = "sift_uid";

export async function getOrCreateUserId(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(SESSION_COOKIE)?.value;
  if (existing) return existing;

  const userId = crypto.randomUUID();
  cookieStore.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return userId;
}

export async function getUserIdFromRequest(request: Request): Promise<string | null> {
  const header = request.headers.get("cookie");
  if (!header) return null;
  const match = header.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  return match?.[1] ?? null;
}
