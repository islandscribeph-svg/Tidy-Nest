"use client";

import { useEffect, useState } from "react";

const STEPS = [
  {
    title: "This is Today",
    body: "Your home screen lists overdue work, follow-ups, new leads, and upcoming consultations.",
  },
  {
    title: "The pipeline",
    body: "Every project lives on Pipeline. On a phone, pick a stage, then tap Move.",
  },
  {
    title: "People and more",
    body: "Contacts, partners, hours, reports, and settings are under People and More.",
  },
  {
    title: "You are ready",
    body: "Tap New lead when a project comes in. Close this tour and it stays closed on this browser.",
  },
];

function storageKey(userId: string) {
  return `tidynest-welcome-${userId}`;
}

export function WelcomeTour({ userId }: { userId: string }) {
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey(userId)) === "done") return;
    } catch {
      return;
    }
    setStep(0);
  }, [userId]);

  function dismiss() {
    try {
      window.localStorage.setItem(storageKey(userId), "done");
    } catch {
      // Private mode can block storage. Closing for this visit is still fine.
    }
    setStep(null);
  }

  if (step === null) return null;
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="fixed inset-x-0 bottom-20 z-40 px-3 md:bottom-6 md:left-auto md:right-6 md:w-96 md:px-0">
      <div className="rounded-2xl border border-[#e4dfd2] bg-white p-4 shadow-xl" role="dialog" aria-label="Welcome">
        <p className="text-xs font-medium text-[#5c6b3f]">
          {step + 1} of {STEPS.length}
        </p>
        <h2 className="mt-1 text-base font-semibold text-[#1c2116]">{current.title}</h2>
        <p className="mt-1 text-sm text-neutral-600">{current.body}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button type="button" onClick={dismiss} className="inline-flex min-h-11 items-center px-2 text-sm text-neutral-600">
            Skip
          </button>
          <button
            type="button"
            onClick={() => {
              if (last) dismiss();
              else setStep(step + 1);
            }}
            className="inline-flex min-h-11 items-center rounded-full bg-[#1c2116] px-4 text-sm font-medium text-white"
          >
            {last ? "Got it" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
