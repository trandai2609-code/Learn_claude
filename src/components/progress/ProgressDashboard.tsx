"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useExam } from "@/store/exam";
import { useHydrated, useProgress } from "@/store/progress";

type DomainInfo = {
  id: string;
  title: string;
  planned: number;
  lessons: { id: string; domain: string; title: string; kind: "lesson" | "lab" }[];
};

/** Below this share of correct answers a domain is flagged for review (≈ 720/1000 on the scale). */
const WEAK = 0.69;

export function ProgressDashboard({ domains }: { domains: DomainInfo[] }) {
  const t = useTranslations("progress");
  const te = useTranslations("exam");
  const locale = useLocale();
  const hydrated = useHydrated();
  const lessons = useProgress((s) => s.lessons);
  const history = useExam((s) => s.history);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!hydrated) return <div className="mt-6 h-64 animate-pulse rounded-xl bg-surface" aria-hidden />;

  const all = domains.flatMap((d) => d.lessons);
  const done = all.filter((l) => lessons[l.id]?.done).length;
  const quizzed = all.map((l) => lessons[l.id]?.quizBest ?? 0).filter((x) => x > 0);
  const avgQuiz = quizzed.length ? Math.round(quizzed.reduce((s, x) => s + x, 0) / quizzed.length) : null;
  const mocks = history.filter((h) => h.mode === "mock");
  const bestMock = mocks.length ? Math.max(...mocks.map((h) => h.scaled)) : null;
  const lastMock = mocks[0];
  const nextLesson = all.find((l) => !lessons[l.id]?.done);
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });

  const stats = [
    { label: t("lessonsDone"), value: `${done}/${all.length}` },
    { label: t("avgQuiz"), value: avgQuiz === null ? t("none") : `${avgQuiz}%` },
    { label: t("bestMock"), value: bestMock ?? t("none") },
    { label: t("attempts"), value: mocks.length },
  ];

  const reset = () => {
    useProgress.setState({ lessons: {}, lastLessonId: null, examUnlockedManually: false });
    useExam.setState({ current: null, history: [] });
    for (const k of Object.keys(localStorage)) if (k.startsWith("claudecert-lab-notes:")) localStorage.removeItem(k);
    setConfirmReset(false);
  };

  return (
    <div className="mt-6 space-y-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-surface p-4">
            <div className="text-xs font-medium text-muted">{s.label}</div>
            <div className="mt-1 text-2xl font-bold tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">{t("next")}</div>
        {nextLesson ? (
          <Link href={`/learn/${nextLesson.domain}/${nextLesson.id}`} className="mt-1 inline-block font-semibold text-accent underline-offset-2 hover:underline">
            {nextLesson.title} →
          </Link>
        ) : (
          <p className="mt-1 font-medium">{t("allDone")}</p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">{t("byDomain")}</h2>
        <div className="mt-3 space-y-3">
          {domains.map((d) => {
            const dDone = d.lessons.filter((l) => lessons[l.id]?.done).length;
            const dQuiz = d.lessons.map((l) => lessons[l.id]?.quizBest ?? 0).filter((x) => x > 0);
            const quizAvg = dQuiz.length ? Math.round(dQuiz.reduce((s, x) => s + x, 0) / dQuiz.length) : null;
            const exam = lastMock?.byDomain[d.id];
            const examPct = exam ? Math.round((exam.correct / exam.total) * 100) : null;
            const weak = (examPct !== null && examPct / 100 < WEAK) || (quizAvg !== null && quizAvg / 100 < WEAK);
            const pct = d.lessons.length ? (dDone / d.lessons.length) * 100 : 0;
            return (
              <div key={d.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <Link href={`/learn#${d.id}`} className="font-semibold hover:text-accent">
                    {d.id.toUpperCase()} · {d.title}
                  </Link>
                  {weak && <span className="rounded-full bg-warn-soft px-2 py-0.5 text-xs font-semibold text-warn">{t("weak")}</span>}
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-surface-2" aria-hidden>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-muted">{t("lessonsCol")}</dt>
                    <dd className="font-semibold tabular-nums">
                      {d.lessons.length ? `${dDone}/${d.lessons.length}` : t("none")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">{t("quizCol")}</dt>
                    <dd className="font-semibold tabular-nums">{quizAvg === null ? t("none") : `${quizAvg}%`}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">{t("examCol")}</dt>
                    <dd className="font-semibold tabular-nums">{examPct === null ? t("none") : `${examPct}%`}</dd>
                  </div>
                </dl>
                {d.planned > d.lessons.length && (
                  <p className="mt-2 text-xs text-muted">{t("comingSoon", { n: d.planned - d.lessons.length })}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">{t("trend")}</h2>
        {mocks.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t("noAttempts")}</p>
        ) : (
          <ol className="mt-3 flex items-end gap-1.5 overflow-x-auto rounded-xl border border-border bg-surface p-4" aria-label={t("trend")}>
            {[...mocks].reverse().map((h) => (
              <li key={h.id} className="flex min-w-9 flex-col items-center gap-1" title={`${fmt.format(h.finishedAt)} · ${h.scaled}`}>
                <span className="text-[11px] font-semibold tabular-nums">{h.scaled}</span>
                <span
                  className={`w-6 rounded-t ${h.passed ? "bg-ok" : "bg-bad"}`}
                  style={{ height: `${Math.max(6, ((h.scaled - 100) / 900) * 96)}px` }}
                  aria-label={`${fmt.format(h.finishedAt)}: ${h.scaled} (${h.passed ? te("passed") : te("failed")})`}
                />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="border-t border-border pt-6">
        {!confirmReset ? (
          <button onClick={() => setConfirmReset(true)} className="text-sm text-muted underline-offset-2 hover:text-bad hover:underline">
            {t("reset")}
          </button>
        ) : (
          <div className="rounded-xl border border-bad/40 bg-bad-soft p-4 text-sm" role="alertdialog">
            <p>{t("resetConfirm")}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={reset} className="rounded-lg bg-bad px-4 py-2 font-semibold text-white">
                {t("resetYes")}
              </button>
              <button onClick={() => setConfirmReset(false)} className="rounded-lg border border-border px-4 py-2 font-medium">
                {t("cancel")}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
