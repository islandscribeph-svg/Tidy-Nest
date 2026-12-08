-- Sign-in and forgot-password attempt counters. Additive only. No existing rows change.
CREATE TABLE "AuthThrottle" (
    "id" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuthThrottle_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AuthThrottle_scope_subject_createdAt_idx" ON "AuthThrottle"("scope", "subject", "createdAt");
