import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "tnc_partner_session";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "dev-only-insecure-fallback-change-me-immediately";
  return new TextEncoder().encode(secret);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminProtected =
    pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isPortalProtected =
    pathname.startsWith("/portal") && pathname !== "/portal/login";

  if (!isAdminProtected && !isPortalProtected) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    const loginUrl = new URL(isAdminProtected ? "/admin/login" : "/portal/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const role = String(payload.role || "CLIENT").toUpperCase();

    if (isAdminProtected && role !== "PARTNER" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/portal", req.url));
    }

    return NextResponse.next();
  } catch {
    const loginUrl = new URL(isAdminProtected ? "/admin/login" : "/portal/login", req.url);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/admin/:path*", "/portal/:path*"],
};
