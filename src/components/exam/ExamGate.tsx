"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useHydrated, useProgress } from "@/store/progress";
import { useCompletion } from "@/components/learn/ProgressWidgets";

/** "Learn first, test later": soft lock until the completion threshold is reached. */
export function ExamGate({
  certId,
  certCode,
  learnHref,
  publishedIds,
  threshold,
  children,
}: {
  certId: string;
  certCode: string;
  learnHref: string;
  publishedIds: string[];
  threshold: number;
  children: React.ReactNode;
}) {
  const t = useTranslations("exam");
  const hydrated = useHydrated();
  const manual = useProgress((s) => s.unlockedCerts.includes(certId));
  const unlockExam = useProgress((s) => s.unlockExam);
  const { pct } = useCompletion(publishedIds);
  const [confirming, setConfirming] = useState(false);
  const unlocked = hydrated && (manual || pct >= threshold * 100);

  if (!hydrated) return <div className="mt-6 h-40 animate-pulse rounded-xl bg-surface" aria-hidden />;
  if (unlocked) return <>{children}</>;

  return (
    <div className="mt-6 rounded-xl border border-border bg-surface p-5">
      <div className="text-lg font-semibold">🔒 {t("lockedTitle")}</div>
      <p className="mt-2 text-muted leading-relaxed">{t("lockedBody", { threshold: Math.round(threshold * 100), pct })}</p>
      <div className="mt-4 h-2 rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={learnHref} className="rounded-lg bg-accent px-4 py-2 font-semibold text-accent-fg">
          {learnHref === "/learn" ? t("goLearnMain") : t("goLearn", { code: certCode })}
        </Link>
        {!confirming ? (
          <button onClick={() => setConfirming(true)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-2">
            {t("unlockAnyway")}
          </button>
        ) : null}
      </div>
      {confirming && (
        <div className="mt-4 rounded-lg border border-warn/40 bg-warn-soft p-4 text-sm">
          <p>{t("unlockWarning")}</p>
          <button onClick={() => unlockExam(certId)} className="mt-3 rounded-lg bg-fg px-4 py-2 font-semibold text-bg">
            {t("unlockAnyway")}
          </button>
        </div>
      )}
    </div>
  );
}
