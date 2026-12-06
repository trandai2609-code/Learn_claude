"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useHydrated, useProgress } from "@/store/progress";

export type CertPath = {
  id: string;
  code: string;
  domainLabel: string;
  domainTitle: string;
  domainId: string;
  lessons: { id: string; domain: string; title: string }[];
};

/** The certification context for a shared lesson: the one being followed if it contains the lesson, else the first. */
function usePath(paths: CertPath[]) {
  const hydrated = useHydrated();
  const active = useProgress((s) => s.activeCert);
  return (hydrated && paths.find((p) => p.id === active)) || paths[0];
}

export function LessonBreadcrumb({ paths }: { paths: CertPath[] }) {
  const t = useTranslations("lesson");
  const p = usePath(paths);
  if (!p) return null;
  return (
    <nav className="mb-3 flex flex-wrap items-center gap-x-2 text-sm text-muted">
      <Link href={`/cert/${p.id}`} className="hover:text-fg">
        {p.code} · {t("back")}
      </Link>
      <span aria-hidden>/</span>
      <Link href={`/cert/${p.id}#${p.domainId}`} className="hover:text-fg">
        {p.domainLabel} · {p.domainTitle}
      </Link>
      {paths.length > 1 && (
        <span className="w-full text-xs">
          {t("inCerts")}:{" "}
          {paths.map((x, i) => (
            <span key={x.id}>
              {i > 0 && ", "}
              <Link href={`/cert/${x.id}`} className={x.id === p.id ? "font-semibold text-fg" : "hover:text-fg"}>
                {x.code}
              </Link>
            </span>
          ))}
        </span>
      )}
    </nav>
  );
}

export function LessonPager({ paths, lessonId }: { paths: CertPath[]; lessonId: string }) {
  const t = useTranslations("lesson");
  const p = usePath(paths);
  if (!p) return null;
  const idx = p.lessons.findIndex((l) => l.id === lessonId);
  const prev = p.lessons[idx - 1];
  const next = p.lessons[idx + 1];
  return (
    <div className="mt-8 grid grid-cols-2 gap-3">
      {prev ? (
        <Link href={`/learn/${prev.domain}/${prev.id}`} className="rounded-xl border border-border p-4 hover:bg-surface-2">
          <div className="text-xs text-muted">← {t("prev")}</div>
          <div className="mt-1 font-medium">{prev.title}</div>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={`/learn/${next.domain}/${next.id}`} className="rounded-xl border border-border p-4 text-right hover:bg-surface-2">
          <div className="text-xs text-muted">{t("next")} →</div>
          <div className="mt-1 font-medium">{next.title}</div>
        </Link>
      ) : (
        <Link href={`/cert/${p.id}/exam`} className="rounded-xl border border-border p-4 text-right hover:bg-surface-2">
          <div className="text-xs text-muted">→</div>
          <div className="mt-1 font-medium">{p.code}</div>
        </Link>
      )}
    </div>
  );
}
