import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { brandColor, brandLogoPath } from "@/lib/brand";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f1ea]" />}>
      <LoginForm logoPath={brandLogoPath()} brandColor={brandColor()} />
    </Suspense>
  );
}
