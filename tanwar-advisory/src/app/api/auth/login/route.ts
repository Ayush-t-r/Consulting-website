import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { attachSessionCookie, createSessionToken, isStaffRole, type UserRole } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`login:${getClientIp(req)}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const roleUpper = user.role.toUpperCase();
    const role: UserRole =
      roleUpper === "ADMIN" ? "ADMIN" : roleUpper === "PARTNER" ? "PARTNER" : "CLIENT";

    const token = await createSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role,
      title: user.title,
      companyName: user.companyName,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role,
        title: user.title,
        companyName: user.companyName,
      },
      redirectTo: isStaffRole(role) ? "/admin" : "/portal",
    });
    attachSessionCookie(res, token);
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to sign in." }, { status: 500 });
  }
}
