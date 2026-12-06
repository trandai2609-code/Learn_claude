"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { ClientQuestion } from "@/lib/content/loaders";
import { useProgress } from "@/store/progress";

type Answers = Record<string, string[]>;

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export function Quiz({ lessonId, questions }: { lessonId: string; questions: ClientQuestion[] }) {
  const t = useTranslations("quiz");
  const recordQuiz = useProgress((s) => s.recordQuiz);
  const best = useProgress((s) => s.lessons[lessonId]?.quizBest ?? 0);
  const [answers, setAnswers] = useState<Answers>({});
  const [checked, setChecked] = useState(false);

  const choose = (q: ClientQuestion, optId: string) => {
    if (checked) return;
    setAnswers((a) => {
      const cur = a[q.id] ?? [];
      if (q.type === "single") return { ...a, [q.id]: [optId] };
      return { ...a, [q.id]: cur.includes(optId) ? cur.filter((x) => x !== optId) : [...cur, optId] };
    });
  };

  const correctCount = questions.filter((q) => sameSet(answers[q.id] ?? [], q.correct)).length;
  const allAnswered = questions.every((q) => (answers[q.id] ?? []).length > 0);

  const submit = () => {
    setChecked(true);
    recordQuiz(lessonId, Math.round((correctCount / questions.length) * 100));
  };
  const reset = () => {
    setAnswers({});
    setChecked(false);
  };

  return (
    <div className="space-y-6 not-prose">
      {questions.map((q, qi) => {
        const picked = answers[q.id] ?? [];
        const isRight = sameSet(picked, q.correct);
        return (
          <fieldset key={q.id} className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-muted">
              {t("question", { n: qi + 1, total: questions.length })}
            </legend>
            <p className="text-[15px] leading-relaxed text-muted">
              <span className="font-semibold text-fg">{t("scenario")}: </span>
              {q.scenario}
            </p>
            <p className="mt-3 font-semibold leading-snug">{q.stem}</p>
            <div className="mt-3 space-y-2">
              {q.options.map((o) => {
                const sel = picked.includes(o.id);
                const correct = q.correct.includes(o.id);
                let tone = sel ? "border-accent bg-accent-soft" : "border-border hover:bg-surface-2";
                if (checked) {
                  if (correct) tone = "border-ok bg-ok-soft";
                  else if (sel) tone = "border-bad bg-bad-soft";
                  else tone = "border-border opacity-80";
                }
                return (
                  <div key={o.id}>
                    <button
                      type="button"
                      onClick={() => choose(q, o.id)}
                      aria-pressed={sel}
                      disabled={checked}
                      className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-[15px] leading-snug transition-colors ${tone}`}
                    >
                      <span className={`mt-px grid h-6 w-6 shrink-0 place-items-center rounded-md border text-xs font-bold ${sel ? "border-accent bg-accent text-accent-fg" : "border-border"}`}>
                        {o.id}
                      </span>
                      <span>{o.text}</span>
                    </button>
                    {checked && (correct || sel) && (
                      <p className={`mt-1.5 ml-9 text-sm leading-relaxed ${correct ? "text-ok" : "text-bad"}`}>
                        <span className="font-semibold">{correct ? t("whyCorrect") : t("whyWrong")}: </span>
                        <span className="text-fg">{o.explanation}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            {checked && (
              <p className={`mt-3 text-sm font-semibold ${isRight ? "text-ok" : "text-bad"}`}>
                {isRight ? `✓ ${t("correct")}` : `✗ ${t("incorrect")}`}
              </p>
            )}
          </fieldset>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        {!checked ? (
          <button
            onClick={submit}
            disabled={!allAnswered}
            className="rounded-lg bg-accent px-5 py-2.5 font-semibold text-accent-fg disabled:opacity-40"
          >
            {t("submit")}
          </button>
        ) : (
          <>
            <span className="text-lg font-semibold">{t("score", { correct: correctCount, total: questions.length })}</span>
            <button onClick={reset} className="rounded-lg border border-border px-4 py-2 font-medium hover:bg-surface-2">
              {t("retry")}
            </button>
          </>
        )}
        {best > 0 && <span className="text-sm text-muted">{t("best", { best })}</span>}
      </div>
    </div>
  );
}
