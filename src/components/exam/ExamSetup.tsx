"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useExam } from "@/store/exam";
import { mockSize, type ExamData, type StartFn } from "./shared";

type Props = {
  data: ExamData;
  onStart: StartFn;
};

const COUNTS = [10, 20] as const;

export function ExamSetup({ data, onStart }: Props) {
  const t = useTranslations("exam");
  const locale = useLocale();
  const history = useExam((s) => s.history).filter((h) => h.certId === data.certId);
  const { count, durationSec } = mockSize(data);
  const { scale, questionCount } = data.config;

  const withQuestions = data.domains.filter((d) => data.bank.some((q) => q.domain === d.id));
  const [domains, setDomains] = useState<string[]>(withQuestions.map((d) => d.id));
  const [practiceCount, setPracticeCount] = useState<number | "all">(10);
  const available = data.bank.filter((q) => domains.includes(q.domain)).length;

  const toggle = (id: string) => setDomains((ds) => (ds.includes(id) ? ds.filter((x) => x !== id) : [...ds, id]));
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });

  return (
    <div className="mt-6 space-y-6">
      <p className="text-muted leading-relaxed">{t("setupIntro")}</p>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">{t("mockTitle")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t("mockBody", { count, minutes: Math.round(durationSec / 60), min: scale.min, max: scale.max, pass: scale.pass })}
        </p>
        {count < questionCount && (
          <p className="mt-2 rounded-lg bg-info-soft px-3 py-2 text-sm text-info">
            {t("bankNote", { available: data.bank.length, full: questionCount })}
          </p>
        )}
        <button
          onClick={() => onStart("mock")}
          disabled={count === 0}
          className="mt-4 rounded-lg bg-accent px-4 py-2 font-semibold text-accent-fg disabled:opacity-50"
        >
          {t("startMock")}
        </button>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">{t("practiceTitle")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t("practiceBody")}</p>

        <fieldset className="mt-4">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted">{t("domainsLabel")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {data.domains.map((d) => {
              const n = data.bank.filter((q) => q.domain === d.id).length;
              const on = domains.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  disabled={n === 0}
                  onClick={() => toggle(d.id)}
                  className={`rounded-lg border px-3 py-1.5 text-sm transition-colors disabled:opacity-40 ${
                    on ? "border-accent bg-accent-soft font-semibold" : "border-border hover:bg-surface-2"
                  }`}
                  title={d.title}
                >
                  {d.label} <span className="text-muted">· {n}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-4">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted">{t("countLabel")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...COUNTS, "all" as const].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={practiceCount === c}
                onClick={() => setPracticeCount(c)}
                className={`rounded-lg border px-3 py-1.5 text-sm ${
                  practiceCount === c ? "border-accent bg-accent-soft font-semibold" : "border-border hover:bg-surface-2"
                }`}
              >
                {c === "all" ? t("all", { n: available }) : c}
              </button>
            ))}
          </div>
        </fieldset>

        {available === 0 ? (
          <p className="mt-4 text-sm text-muted">{t("noQuestions")}</p>
        ) : (
          <button
            onClick={() => onStart("practice", { domains, count: practiceCount === "all" ? available : practiceCount })}
            className="mt-4 rounded-lg bg-fg px-4 py-2 font-semibold text-bg"
          >
            {t("startPractice")}
          </button>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">{t("historyTitle")}</h2>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t("historyEmpty")}</p>
        ) : (
          <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-surface">
            {history.slice(0, 10).map((h) => (
              <li key={h.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
                <span className="text-muted">{fmt.format(h.finishedAt)}</span>
                <span className="font-medium">{h.mode === "mock" ? t("modeMock") : t("modePractice")}</span>
                <span className="tabular-nums">{t("rawScore", { correct: h.correct, total: h.total })}</span>
                <span className="ml-auto flex items-center gap-2">
                  <span className="font-semibold tabular-nums">{h.scaled}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      h.passed ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"
                    }`}
                  >
                    {h.passed ? t("passed") : t("failed")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
