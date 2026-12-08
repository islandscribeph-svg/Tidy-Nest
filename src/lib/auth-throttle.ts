import { prisma } from "@/lib/prisma";
import {
  AUTH_WINDOW_MS,
  type AuthScope,
  combinedLockout,
  emailSubject,
  ipSubject,
} from "@/lib/auth-rate-limit";

function subjects(email: string, ip: string | null) {
  return [emailSubject(email), ...(ip ? [ipSubject(ip)] : [])];
}

export async function checkThrottle(scope: AuthScope, email: string, ip: string | null, now = Date.now()) {
  const since = new Date(now - AUTH_WINDOW_MS);
  await prisma.authThrottle.deleteMany({ where: { createdAt: { lt: since } } });
  const keys = subjects(email, ip);
  const rows = await prisma.authThrottle.findMany({
    where: { scope, subject: { in: keys }, createdAt: { gte: since } },
    select: { subject: true, createdAt: true },
  });
  const account: number[] = [];
  const addresses: number[] = [];
  for (const row of rows) {
    const stamp = row.createdAt.getTime();
    if (row.subject === keys[0]) account.push(stamp);
    else addresses.push(stamp);
  }
  return combinedLockout(account, addresses, now);
}

export async function recordThrottle(scope: AuthScope, email: string, ip: string | null) {
  await prisma.authThrottle.createMany({
    data: subjects(email, ip).map((subject) => ({ scope, subject })),
  });
}

export async function clearThrottle(scope: AuthScope, email: string, ip: string | null) {
  await prisma.authThrottle.deleteMany({
    where: { scope, subject: { in: subjects(email, ip) } },
  });
}
