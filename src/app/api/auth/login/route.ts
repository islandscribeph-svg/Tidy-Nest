import { NextResponse } from "next/server";
import { PASSWORD_LOGIN_DISABLED_MESSAGE, passwordLoginEnabled } from "@/lib/password-login";

export async function POST() {
  if (!passwordLoginEnabled()) {
    return NextResponse.json({ error: PASSWORD_LOGIN_DISABLED_MESSAGE }, { status: 403 });
  }
  return NextResponse.json({ error: PASSWORD_LOGIN_DISABLED_MESSAGE }, { status: 403 });
}
