import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCertSummaries } from "@/lib/content/loaders";
import { ProgressDashboard, type ProgressTrack } from "@/components/progress/ProgressDashboard";
import { MAIN_CERT_ID } from "@/lib/content/schemas";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "progress" });
  return { title: t("title") };
}

export default async function ProgressPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("progress");
  const summaries = getCertSummaries(locale);
  const main = summaries.find((c) => c.id === MAIN_CERT_ID)!;
  // Main path first (same content as the original app), then the certification feature's paths.
  const tracks: ProgressTrack[] = [
    { ...main, key: "main", tabLabel: t("mainTab"), title: t("mainTitle"), learnHref: "/learn" },
    ...summaries.map((c) => ({ ...c, key: c.id, tabLabel: c.code, learnHref: `/cert/${c.id}` })),
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("intro")}</p>
      <ProgressDashboard tracks={tracks} />
    </div>
  );
}
