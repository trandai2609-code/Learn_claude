"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useHydrated, useProgress } from "@/store/progress";

export type CertPath = {
  /** "main" for the original path (/learn, /exam), else a certification id. */
  id: string;
  code: string;
  href: string;
  examHref: string;
  domainLabel: string;
  domainTitle: string;
  domainId: string;
  lessons: { id: string; domain: string; title: string }[];
};

/**
 * The track a lesson is shown in: the certification being followed if it contains the lesson; otherwise the
 * main path if the lesson is part of it; otherwise the first certification containing it.
 */
function usePath(paths: CertPath[]) {
  const hydrated = useHydrated();
  const active = useProgress((s) => s.activeCert);
  const main = paths.find((p) => p.id === "main");
  return (hydrated && active && paths.find((p) => p.id === active)) || main || paths.find((p) => p.id !== "main");
}

export function LessonBreadcrumb({ paths }: { paths: CertPath[] }) {
  const t = useTranslations("lesson");
  const p = usePath(paths);
  if (!p) return null;
  const certPaths = paths.filter((x) => x.id !== "main");
  return (
    <nav className="mb-3 flex flex-wrap items-center gap-x-2 text-sm text-muted">
      <Link href={p.href} className="hover:text-fg">
        {p.id === "main" ? p.code : `${p.code} · ${t("back")}`}
      </Link>
      <span aria-hidden>/</span>
      <Link href={`${p.href}#${p.domainId}`} className="hover:text-fg">
        {p.domainLabel} · {p.domainTitle}
      </Link>
      {p.id !== "main" && certPaths.length > 1 && (
        <span className="w-full text-xs">
          {t("inCerts")}:{" "}
          {certPaths.map((x, i) => (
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
        <Link href={p.examHref} className="rounded-xl border border-border p-4 text-right hover:bg-surface-2">
          <div className="text-xs text-muted">{t("next")} →</div>
          <div className="mt-1 font-medium">{t("toExam")}</div>
        </Link>
      )}
    </div>
  );
}
