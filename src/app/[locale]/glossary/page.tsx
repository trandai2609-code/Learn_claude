import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { catalog, getGlossary } from "@/lib/content/loaders";
import { GlossaryList } from "@/components/glossary/GlossaryList";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "glossary" });
  return { title: t("title") };
}

export default async function GlossaryPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("glossary");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
      <p className="mt-2 text-muted leading-relaxed">{t("intro")}</p>
      <GlossaryList entries={getGlossary(locale)} groups={catalog.groups.map((g) => ({ id: g.id, title: g.title[locale] }))} />
    </div>
  );
}
