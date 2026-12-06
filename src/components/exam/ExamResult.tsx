"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ClientQuestion } from "@/lib/content/loaders";
import { sameSet, score } from "@/lib/exam/engine";
import { useExam, type Attempt } from "@/store/exam";
import { QuestionCard } from "./QuestionCard";
import { formatDuration, type ExamData, type StartFn } from "./shared";

type Props = {
  data: ExamData;
  byId: Map<string, ClientQuestion>;
  attempt: Attempt;
  onStart: StartFn;
};

export function ExamResult({ data, byId, attempt, onStart }: Props) {
  const t = useTranslations("exam");
  const discard = useExam((s) => s.discard);
  const questions = attempt.questionIds.map((id) => byId.get(id)).filter((q): q is ClientQuestion => !!q);
  const r = score(questions, attempt.answers, data.config.scale);
  const wrong = questions.filter((q) => !sameSet(attempt.answers[q.id] ?? [], q.correct));
  const [onlyWrong, setOnlyWrong] = useState(wrong.length > 0);
  const shown = onlyWrong ? wrong : questions;
  const passRatio = (data.config.scale.pass - data.config.scale.min) / (data.config.scale.max - data.config.scale.min);
  const { min, max, pass } = data.config.scale;
  const scorePct = ((r.scaled - min) / (max - min)) * 100;
  const passPct = passRatio * 100;

  return (
    <div className="mt-6 space-y-8">
      {attempt.timedOut && (
        <p className="rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn" role="status">
          {t("timeUp")}
        </p>
      )}

      {/* Score */}
      <section className="rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">{t("scaledScore")}</div>
            <div className="text-5xl font-bold tabular-nums">{r.scaled}</div>
          </div>
          <span
            className={`mb-2 rounded-full px-3 py-1 text-sm font-semibold ${r.passed ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"}`}
          >
            {r.passed ? t("passed") : t("failed")}
          </span>
          <div className="mb-2 text-sm text-muted">
            <div>{t("rawScore", { correct: r.correct, total: r.total })}</div>
            {attempt.submittedAt && (
              <div>
                {t("duration", {
                  // A timed-out attempt may be submitted later (e.g. on reload): never show more than the limit.
                  time: formatDuration(
                    Math.min(attempt.submittedAt - attempt.startedAt, (attempt.durationSec ?? Infinity) * 1000),
                  ),
                })}
              </div>
            )}
          </div>
        </div>
        <div className="relative mt-4 h-2 rounded-full bg-surface-2" aria-hidden>
          <div className={`h-full rounded-full ${r.passed ? "bg-ok" : "bg-bad"}`} style={{ width: `${scorePct}%` }} />
          <div className="absolute -top-1 h-4 w-0.5 bg-fg" style={{ left: `${passPct}%` }} />
        </div>
        <div className="mt-1 text-xs text-muted">{t("passMark", { pass })}</div>
        <p className="mt-3 text-xs text-muted">{t("scoreDisclaimer")}</p>
      </section>

      {/* By domain */}
      <section>
        <h2 className="text-lg font-semibold">{t("byDomain")}</h2>
        <ul className="mt-3 space-y-3">
          {data.domains
            .filter((d) => r.byDomain[d.id])
            .map((d) => {
              const s = r.byDomain[d.id]!;
              const pct = Math.round((s.correct / s.total) * 100);
              const weak = pct / 100 < passRatio;
              return (
                <li key={d.id} className="rounded-xl border border-border bg-surface p-4">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold">
                      {d.label} · {d.title}
                    </span>
                    <span className="ml-auto text-sm tabular-nums text-muted">
                      {s.correct}/{s.total} · {pct}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-surface-2">
                    <div className={`h-full rounded-full ${weak ? "bg-warn" : "bg-ok"}`} style={{ width: `${pct}%` }} />
                  </div>
                  {weak && (
                    <div className="mt-2 flex items-center gap-2 text-sm">
                      <span className="rounded-full bg-warn-soft px-2 py-0.5 text-xs font-semibold text-warn">{t("weak")}</span>
                      <Link href={`/cert/${data.certId}#${d.id}`} className="text-accent underline-offset-2 hover:underline">
                        {t("reviewDomain")} →
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        {wrong.length > 0 && (
          <button
            onClick={() => onStart("practice", { ids: wrong.map((q) => q.id) })}
            className="rounded-lg bg-accent px-4 py-2 font-semibold text-accent-fg"
          >
            {t("retryWrong", { n: wrong.length })}
          </button>
        )}
        <button onClick={discard} className="rounded-lg border border-border px-4 py-2 font-medium hover:bg-surface-2">
          {t("newAttempt")}
        </button>
      </div>

      {/* Review */}
      <section>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold">{t("reviewTitle")}</h2>
          <div className="ml-auto flex rounded-lg border border-border p-0.5 text-sm">
            {[true, false].map((w) => (
              <button
                key={String(w)}
                aria-pressed={onlyWrong === w}
                onClick={() => setOnlyWrong(w)}
                className={`rounded-md px-3 py-1 ${onlyWrong === w ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
              >
                {w ? t("filterWrong", { n: wrong.length }) : t("filterAll", { n: questions.length })}
              </button>
            ))}
          </div>
        </div>
        {shown.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{t("allCorrect")}</p>
        ) : (
          <div className="mt-4 space-y-5">
            {shown.map((q) => {
              const lesson = data.lessons[q.lessonRef];
              const picked = attempt.answers[q.id] ?? [];
              return (
                <QuestionCard
                  key={q.id}
                  q={q}
                  label={`${t("progress", { n: questions.indexOf(q) + 1, total: questions.length })} · ${data.domains.find((d) => d.id === q.domain)?.label ?? ""}`}
                  picked={picked}
                  reveal
                  footer={
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-sm">
                      {picked.length === 0 && <span className="font-semibold text-bad">{t("unanswered")}</span>}
                      {lesson && (
                        <Link
                          href={`/learn/${lesson.domain}/${q.lessonRef}`}
                          className="text-accent underline-offset-2 hover:underline"
                        >
                          {t("studyLesson", { lesson: lesson.title })} →
                        </Link>
                      )}
                    </div>
                  }
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
