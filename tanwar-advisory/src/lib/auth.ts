import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "tnc_partner_session";

export type UserRole = "PARTNER" | "ADMIN" | "CLIENT";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "dev-only-insecure-fallback-change-me-immediately";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  title: string;
  companyName?: string | null;
}

export function isStaffRole(role: string | undefined | null): boolean {
  const upper = (role || "").toUpperCase();
  return upper === "PARTNER" || upper === "ADMIN";
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
    title: payload.title,
    companyName: payload.companyName || null,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    const roleRaw = String(payload.role || "CLIENT").toUpperCase();
    const role: UserRole =
      roleRaw === "ADMIN" ? "ADMIN" : roleRaw === "PARTNER" ? "PARTNER" : "CLIENT";

    return {
      sub: payload.sub,
      email: payload.email,
      name: String(payload.name || "User"),
      role,
      title: String(payload.title || "Member"),
      companyName: typeof payload.companyName === "string" ? payload.companyName : null,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireApiSession(allowedRoles?: UserRole[]): Promise<
  { session: SessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
  const permitted = allowedRoles ?? ["PARTNER", "ADMIN"];
  if (!permitted.includes(session.role)) {
    return {
      error: NextResponse.json({ error: "Insufficient permissions for this resource." }, { status: 403 }),
    };
  }
  return { session };
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
