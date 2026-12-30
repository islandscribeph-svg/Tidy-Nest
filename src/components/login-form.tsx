"use client";

import { useSearchParams } from "next/navigation";

const ERRORS: Record<string, string> = {
  "google-not-configured": "Google sign-in is not set up yet. Ask an admin to add the Google client.",
  "google-domain": "Sign-in is limited to verified tidynest.com emails.",
  "google-unverified": "That Google email is not verified.",
  "google-failed": "Google sign-in did not finish. Try again.",
};

export function LoginForm({
  logoPath,
  brandColor,
}: {
  logoPath: string;
  brandColor: string;
}) {
  const params = useSearchParams();
  const error = ERRORS[params.get("error") ?? ""] ?? null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f1ea] px-4 py-10">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-[#e4dfd2] bg-white shadow-sm">
        <div className="flex justify-center px-8 py-6" style={{ backgroundColor: brandColor }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoPath} alt="Tidy Nest" className="h-8 w-auto" />
        </div>
        <div className="space-y-5 p-6">
          <div>
            <h1 className="text-lg font-semibold text-[#1c2116]">Sign in</h1>
            <p className="mt-1 text-sm text-neutral-600">Use your tidynest.com Google account to open Tidy Nest.</p>
          </div>
          <a
            href="/api/auth/google"
            className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#e4dfd2] bg-white px-3 text-sm font-medium text-[#1c2116] hover:bg-[#faf8f3]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-300 text-xs font-semibold">
              G
            </span>
            Sign in with Google
          </a>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
}
