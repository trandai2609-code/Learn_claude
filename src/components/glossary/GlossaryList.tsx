"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ClientGlossaryEntry } from "@/lib/content/loaders";

/** Accent-insensitive match so "tac vu" finds "tác vụ". */
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

export function GlossaryList({ entries, groups }: { entries: ClientGlossaryEntry[]; groups: { id: string; title: string }[] }) {
  // Only content groups that actually have terms get a filter chip.
  const DOMAINS = groups.filter((g) => entries.some((e) => e.domain === g.id)).map((g) => g.id);
  const titleOf = (id: string) => groups.find((g) => g.id === id)?.title;
  const t = useTranslations("glossary");
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState<string | null>(null);
  const indexed = useMemo(() => entries.map((e) => ({ e, key: norm(`${e.term} ${e.def}`) })), [entries]);
  const terms = norm(q).split(/\s+/).filter(Boolean);
  const shown = indexed.filter(({ e, key }) => (!domain || e.domain === domain) && terms.every((w) => key.includes(w))).map((x) => x.e);

  return (
    <div className="mt-6">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t("search")}
        aria-label={t("search")}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-[15px] outline-none focus:border-accent"
      />
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
        {[null, ...DOMAINS].map((d) => (
          <button
            key={d ?? "all"}
            aria-pressed={domain === d}
            onClick={() => setDomain(d)}
            title={d ? titleOf(d) : undefined}
            className={`rounded-md border px-2.5 py-1 ${domain === d ? "border-accent bg-accent-soft font-semibold" : "border-border text-muted hover:text-fg"}`}
          >
            {d ? d.toUpperCase() : t("all")}
          </button>
        ))}
        <span className="ml-auto text-muted" aria-live="polite">
          {t("count", { n: shown.length })}
        </span>
      </div>
      {shown.length === 0 ? (
        <p className="mt-6 text-muted">{t("empty")}</p>
      ) : (
        <dl className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
          {shown.map((e) => (
            <div key={e.term} className="px-4 py-3.5">
              <dt className="flex flex-wrap items-baseline gap-2">
                <span className="font-semibold">{e.term}</span>
                <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-muted">{e.domain.toUpperCase()}</span>
              </dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-muted">
                {e.def}
                {e.lesson && (
                  <Link href={`/learn/${e.lesson.domain}/${e.lesson.id}`} className="ml-1 whitespace-nowrap text-accent underline-offset-2 hover:underline">
                    {t("lesson", { lesson: e.lesson.title })} →
                  </Link>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
