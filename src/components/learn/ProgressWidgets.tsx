"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useHydrated, useProgress } from "@/store/progress";

export function DoneBadge({ lessonId }: { lessonId: string }) {
  const t = useTranslations("learn");
  const hydrated = useHydrated();
  const done = useProgress((s) => s.lessons[lessonId]?.done);
  if (!hydrated || !done) return null;
  return <span className="rounded-full bg-ok-soft px-2 py-0.5 text-xs font-semibold text-ok">✓ {t("done")}</span>;
}

type LessonRef = { id: string; domain: string; title: string };

export function useCompletion(publishedIds: string[]) {
  const hydrated = useHydrated();
  const lessons = useProgress((s) => s.lessons);
  const done = hydrated ? publishedIds.filter((id) => lessons[id]?.done).length : 0;
  return { done, total: publishedIds.length, pct: publishedIds.length ? Math.round((done / publishedIds.length) * 100) : 0 };
}

export function ContinueCta({ published }: { published: LessonRef[] }) {
  const t = useTranslations("home");
  const hydrated = useHydrated();
  const lastId = useProgress((s) => s.lastLessonId);
  const lessons = useProgress((s) => s.lessons);
  const { done, total } = useCompletion(published.map((p) => p.id));
  // Continue where you left off, else the first lesson not yet done.
  const target =
    (hydrated && published.find((p) => p.id === lastId && !lessons[p.id]?.done)) ||
    (hydrated && published.find((p) => !lessons[p.id]?.done)) ||
    published[0];
  const started = hydrated && (lastId !== null || done > 0);
  if (!target) return null;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href={`/learn/${target.domain}/${target.id}`}
        className="rounded-xl bg-accent px-5 py-3 font-semibold text-accent-fg shadow-sm hover:opacity-95"
      >
        {started ? t("continue", { title: target.title }) : t("start")} →
      </Link>
      {started && <span className="text-sm text-muted">{t("progress", { done, total })}</span>}
    </div>
  );
}
