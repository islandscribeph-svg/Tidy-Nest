"use client";

import Link from "next/link";

export function EmptyState({
  title = "Nothing here yet",
  body,
  actionLabel,
  href,
  action,
}: {
  title?: string;
  body: string;
  actionLabel: string;
  href?: string;
  action?: "new-lead";
}) {
  const className = "inline-flex min-h-11 items-center justify-center rounded-full bg-[#1c2116] px-4 text-sm font-medium text-white";
  return (
    <div className="rounded-2xl border border-dashed border-[#d9d3c4] bg-white px-4 py-10 text-center">
      <p className="text-base font-medium text-[#1c2116]">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-600">{body}</p>
      <div className="mt-4">
        {href ? (
          <Link href={href} className={className}>
            {actionLabel}
          </Link>
        ) : (
          <button
            type="button"
            className={className}
            onClick={() => {
              if (action === "new-lead") window.dispatchEvent(new CustomEvent("tidynest-new-lead"));
            }}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
