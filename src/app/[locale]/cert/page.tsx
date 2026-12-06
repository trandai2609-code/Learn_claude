import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { CertGrid } from "@/components/cert/CertGrid";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale, namespace: "cert" });
  return { title: t("indexTitle") };
}

/** Entry of the certification feature: pick one of the 4 certifications. */
export default async function CertIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("cert");
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <p className="text-sm font-semibold text-accent">{t("indexEyebrow")}</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight">{t("indexTitle")}</h1>
      <p className="mt-2 max-w-2xl text-muted leading-relaxed">{t("indexIntro")}</p>
      <div className="mt-6">
        <CertGrid locale={locale} />
      </div>
      <p className="mt-4 text-xs text-muted">{t("weightsNote")}</p>
    </div>
  );
}
