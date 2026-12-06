"use client";

import { useTranslations } from "next-intl";
import type { ClientQuestion } from "@/lib/content/loaders";

type Props = {
  q: ClientQuestion;
  label: string;
  picked: string[];
  /** Show correctness + per-option explanations; options become read-only. */
  reveal: boolean;
  onChoose?: (optionId: string) => void;
  footer?: React.ReactNode;
};

export function QuestionCard({ q, label, picked, reveal, onChoose, footer }: Props) {
  const t = useTranslations("quiz");
  const te = useTranslations("exam");
  return (
    <fieldset className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-muted">{label}</legend>
      <p className="text-[15px] leading-relaxed text-muted">
        <span className="font-semibold text-fg">{t("scenario")}: </span>
        {q.scenario}
      </p>
      <p className="mt-3 font-semibold leading-snug">{q.stem}</p>
      {q.type === "multi" && <p className="mt-1 text-sm text-muted">{te("multiHint")}</p>}
      <div className="mt-3 space-y-2">
        {q.options.map((o, i) => {
          const sel = picked.includes(o.id);
          const correct = q.correct.includes(o.id);
          let tone = sel ? "border-accent bg-accent-soft" : "border-border hover:bg-surface-2";
          if (reveal) {
            if (correct) tone = "border-ok bg-ok-soft";
            else if (sel) tone = "border-bad bg-bad-soft";
            else tone = "border-border opacity-80";
          }
          return (
            <div key={o.id}>
              <button
                type="button"
                onClick={() => onChoose?.(o.id)}
                aria-pressed={sel}
                aria-keyshortcuts={String(i + 1)}
                disabled={reveal || !onChoose}
                className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-[15px] leading-snug transition-colors ${tone}`}
              >
                <span
                  className={`mt-px grid h-6 w-6 shrink-0 place-items-center rounded-md border text-xs font-bold ${
                    sel ? "border-accent bg-accent text-accent-fg" : "border-border"
                  }`}
                >
                  {o.id}
                </span>
                <span>{o.text}</span>
              </button>
              {reveal && (correct || sel) && (
                <p className={`mt-1.5 ml-9 text-sm leading-relaxed ${correct ? "text-ok" : "text-bad"}`}>
                  <span className="font-semibold">{correct ? t("whyCorrect") : t("whyWrong")}: </span>
                  {o.explanation}
                </p>
              )}
              {reveal && !correct && !sel && <p className="mt-1 ml-9 text-sm leading-relaxed text-muted">{o.explanation}</p>}
            </div>
          );
        })}
      </div>
      {footer}
    </fieldset>
  );
}
