import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { staffAccessError } from "@/lib/staff-users";
import { LOCKOUT_MESSAGE, clientIp } from "@/lib/auth-rate-limit";
import { checkThrottle, recordThrottle } from "@/lib/auth-throttle";

const schema = z.object({ email: z.string().email() });

const GENERIC_MESSAGE = "If an account exists for that email, a reset link has been sent.";

// Always returns the same generic message regardless of whether the email
// matches an account, so this can't be used to enumerate valid logins.
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const ip = clientIp(req.headers);
  const limit = await checkThrottle("forgot", email, ip);
  if (limit.locked) {
    return NextResponse.json(
      { error: LOCKOUT_MESSAGE },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }
  await recordThrottle("forgot", email, ip);

  const user = staffAccessError(email)
    ? null
    : await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });

  if (user) {
    // A fresh request invalidates any still-outstanding tokens for this
    // user, so only the most recently emailed link works.
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });

    const token = randomBytes(32).toString("hex");
    await prisma.passwordResetToken.create({
      data: { userId: user.id, token, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });

    const resetUrl = `${req.nextUrl.origin}/reset-password?token=${token}`;
    await sendPasswordResetEmail(user.email, resetUrl).catch((err) => {
      console.error("sendPasswordResetEmail failed:", err);
    });
  }

  return NextResponse.json({ message: GENERIC_MESSAGE });
}
