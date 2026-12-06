import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getRoadmap } from "@/lib/content/loaders";
import { ProgressDashboard } from "@/components/progress/ProgressDashboard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "progress" });
  return { title: t("title") };
}

export default async function ProgressPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("progress");
  const domains = getRoadmap(locale).map((d) => ({
    id: d.id,
    title: d.title,
    planned: d.items.length,
    lessons: d.items.filter((i) => i.published).map((i) => ({ id: i.id, domain: i.domain, title: i.title, kind: i.kind })),
  }));
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("intro")}</p>
      <ProgressDashboard domains={domains} />
    </div>
  );
}
