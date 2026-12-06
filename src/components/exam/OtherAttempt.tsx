"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useExam, type Attempt } from "@/store/exam";

/** Only one attempt runs at a time; an unfinished attempt of another certification blocks a new start here. */
export function OtherAttempt({ attempt }: { attempt: Attempt }) {
  const t = useTranslations("exam");
  const discard = useExam((s) => s.discard);
  const code = attempt.certId.toUpperCase();
  return (
    <div className="mt-6 rounded-xl border border-border bg-surface p-5">
      <p className="font-medium">
        {t("otherAttempt", { mode: attempt.mode === "mock" ? t("modeMock") : t("modePractice"), code })}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={`/cert/${attempt.certId}/exam`} className="rounded-lg bg-accent px-4 py-2 font-semibold text-accent-fg">
          {t("continueOther")}
        </Link>
        <button onClick={discard} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-2">
          {t("discardOther")}
        </button>
      </div>
    </div>
  );
}
