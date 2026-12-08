import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie, verifyPassword } from "@/lib/auth";
import { staffAccessError } from "@/lib/staff-users";
import { logActivity } from "@/lib/activity";
import { presentClientJson } from "@/lib/present";
import { LOCKOUT_MESSAGE, clientIp } from "@/lib/auth-rate-limit";
import { checkThrottle, clearThrottle, recordThrottle } from "@/lib/auth-throttle";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
  }

  if (process.env.PASSWORD_LOGIN_ENABLED === "0") {
    return NextResponse.json({ error: "Password sign-in is turned off. Use Google." }, { status: 403 });
  }

  const email = parsed.data.email.toLowerCase();
  const { password } = parsed.data;
  const ip = clientIp(req.headers);
  const limit = await checkThrottle("login", email, ip);
  if (limit.locked) {
    return NextResponse.json(
      { error: LOCKOUT_MESSAGE },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const denied = async () => {
    await recordThrottle("login", email, ip);
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  };

  if (staffAccessError(email)) return denied();
  const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  if (!user) return denied();

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return denied();

  await clearThrottle("login", email, ip);
  const token = await createSessionToken({ userId: user.id, role: user.role });
  await setSessionCookie(token);
  await logActivity(prisma, { userId: user.id, action: "sign-in", recordType: "user", recordId: user.id, field: "session", newValue: "signed in" });

  return NextResponse.json(presentClientJson({ id: user.id, name: user.name, role: user.role }));
}
