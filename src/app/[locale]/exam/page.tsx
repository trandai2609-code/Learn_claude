import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { blueprint, getClientQuestions, getPublishedLessons, getQuestionBank } from "@/lib/content/loaders";
import { ExamGate } from "@/components/exam/ExamGate";
import { ExamApp } from "@/components/exam/ExamApp";
import type { ExamData } from "@/components/exam/shared";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "exam" });
  return { title: t("title") };
}

export default async function ExamPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("exam");
  const published = getPublishedLessons(locale);
  const publishedIds = new Set(published.map((l) => l.id));
  // Only questions whose lesson is published: "learn first, test later" applies to the bank too.
  const ids = [...getQuestionBank().values()].filter((q) => publishedIds.has(q.lessonRef)).map((q) => q.id);

  const data: ExamData = {
    bank: getClientQuestions(ids, locale),
    domains: blueprint.domains.map((d) => ({ id: d.id, title: d.title[locale], weight: d.weight })),
    lessons: Object.fromEntries(published.map((l) => [l.id, { title: l.title, domain: l.domain }])),
    config: { questionCount: blueprint.questionCount, durationMinutes: blueprint.durationMinutes, scale: blueprint.scale },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
      <ExamGate publishedIds={[...publishedIds]} threshold={blueprint.unlockThreshold}>
        <ExamApp data={data} />
      </ExamGate>
    </div>
  );
}
