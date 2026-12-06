import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getPublishedLessons, getRoadmap } from "@/lib/content/loaders";
import { ContinueCta } from "@/components/learn/ProgressWidgets";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const roadmap = getRoadmap(locale);
  const published = getPublishedLessons(locale).map(({ id, domain, title }) => ({ id, domain, title }));

  const steps = [
    { n: 1, title: t("step1"), body: t("step1Body") },
    { n: 2, title: t("step2"), body: t("step2Body") },
    { n: 3, title: t("step3"), body: t("step3Body") },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="py-12 sm:py-20">
        <p className="text-sm font-semibold text-accent">{t("eyebrow")}</p>
        <h1 className="mt-3 max-w-3xl text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]">{t("title")}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted leading-relaxed">{t("subtitle")}</p>
        <div className="mt-8">
          <ContinueCta published={published} />
        </div>
      </section>

      <section className="pb-12">
        <h2 className="text-xl font-semibold tracking-tight">{t("pathTitle")}</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="rounded-xl border border-border bg-surface p-5">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-accent-soft font-semibold text-accent">{s.n}</div>
              <div className="mt-3 font-semibold">{s.title}</div>
              <p className="mt-1 text-sm text-muted leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="pb-12">
        <h2 className="text-xl font-semibold tracking-tight">{t("domainsTitle")}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {roadmap.map((d) => (
            <li key={d.id}>
              <Link href={`/learn#${d.id}`} className="block h-full rounded-xl border border-border bg-surface p-5 hover:bg-surface-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-accent">{d.id.toUpperCase()}</span>
                  <span className="text-2xl font-bold tabular-nums">{d.weight}%</span>
                </div>
                <div className="mt-2 font-semibold leading-snug">{d.title}</div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="pb-16">
        <div className="rounded-xl border border-border bg-surface-2 p-5">
          <div className="font-semibold">📱 {t("installTitle")}</div>
          <p className="mt-1 text-sm text-muted leading-relaxed">{t("installBody")}</p>
        </div>
      </section>
    </div>
  );
}
