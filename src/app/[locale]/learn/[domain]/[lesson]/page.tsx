import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { blueprint, getClientLab, getClientQuestions, getPublishedLessons, kindOf, readLesson } from "@/lib/content/loaders";
import { compileLesson } from "@/lib/content/mdx";
import { DomainId, sectionsFor } from "@/lib/content/schemas";
import { Callout, FanOut, Flow, ProjectCase, Section, TableWrap, TLDR } from "@/components/lesson/blocks";
import { CodeTabs } from "@/components/lesson/CodeTabs";
import { Diagram } from "@/components/lesson/Diagram";
import { Quiz } from "@/components/lesson/Quiz";
import { DesignReview } from "@/components/lesson/DesignReview";
import { MarkDoneButton, Toc, VisitTracker } from "@/components/lesson/LessonChrome";

type Params = { locale: string; domain: string; lesson: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return routing.locales.flatMap((locale) =>
    getPublishedLessons(locale).map((l) => ({ locale, domain: l.domain, lesson: l.id })),
  );
}

function load(p: Params) {
  const domain = DomainId.safeParse(p.domain);
  if (!domain.success) return null;
  return readLesson(p.locale as Locale, domain.data, p.lesson);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const src = load(await params);
  return src ? { title: src.frontmatter.title, description: src.frontmatter.summary } : {};
}

export default async function LessonPage({ params }: { params: Promise<Params> }) {
  const p = await params;
  const locale = p.locale as Locale;
  setRequestLocale(locale);
  const src = load(p);
  if (!src) notFound();
  const { frontmatter: fm, body } = src;

  const t = await getTranslations("lesson");
  const domain = blueprint.domains.find((d) => d.id === fm.domain)!;
  const sectionTitle = (id: string) => t(`sections.${id}` as "sections.tldr");
  const kind = kindOf(fm.id);
  const sections = sectionsFor(kind);
  const toc = sections.map((id) => ({ id, title: sectionTitle(id) }));

  const published = getPublishedLessons(locale);
  const idx = published.findIndex((l) => l.id === fm.id);
  const prev = published[idx - 1];
  const next = published[idx + 1];

  const Content = await compileLesson(body);
  const components = {
    Section: ({ id, children }: { id: string; children: React.ReactNode }) => (
      <Section id={id} title={sectionTitle(id)} index={sections.indexOf(id) + 1}>
        {children}
      </Section>
    ),
    TLDR,
    Callout,
    Flow,
    FanOut,
    CodeTabs,
    ProjectCase: ({ children }: { children: React.ReactNode }) => (
      <ProjectCase name={blueprint.projects[fm.project]![locale]} label={t("project")}>
        {children}
      </ProjectCase>
    ),
    Diagram: ({ name }: { name: "agentic-loop" }) => <Diagram name={name} locale={locale} />,
    Quiz: ({ ids }: { ids: string[] }) => <Quiz lessonId={fm.id} questions={getClientQuestions(ids, locale)} />,
    DesignReview: () => <DesignReview labId={fm.id} findings={getClientLab(fm.id, locale).findings} />,
    table: TableWrap,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
      <VisitTracker lessonId={fm.id} />
      <aside className="lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto">
        <Toc items={toc} title={t("toc")} />
        <div className="hidden lg:block mt-6">
          <MarkDoneButton lessonId={fm.id} />
        </div>
      </aside>

      <article className="min-w-0">
        <nav className="mb-3 flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <Link href="/learn" className="hover:text-fg">{t("back")}</Link>
          <span aria-hidden>/</span>
          <Link href={`/learn#${domain.id}`} className="hover:text-fg">
            {domain.id.toUpperCase()} · {domain.title[locale]}
          </Link>
        </nav>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">{fm.title}</h1>
        <p className="mt-3 text-lg text-muted leading-relaxed">{fm.summary}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
          <span className="rounded-full bg-surface-2 px-3 py-1">⏱ {fm.minutes}′</span>
          <span className="rounded-full bg-surface-2 px-3 py-1">{kind === "lab" ? "Design Review Lab" : t("level")}</span>
          <span className="rounded-full bg-accent-soft px-3 py-1">{blueprint.projects[fm.project]![locale]}</span>
        </div>

        <div className="lesson-body mt-8">
          <Content components={components} />
        </div>

        <div className="mt-10 lg:hidden">
          <MarkDoneButton lessonId={fm.id} />
        </div>

        <footer className="mt-10 border-t border-border pt-6 text-sm">
          <div className="font-semibold mb-2">{t("sources")}</div>
          <ul className="space-y-1">
            {fm.sources.map((s) => (
              <li key={s}>
                <a href={s} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2 break-all">
                  {s}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-muted">{t("reviewed", { date: fm.reviewedAt })}</p>
        </footer>

        <div className="mt-8 grid grid-cols-2 gap-3">
          {prev ? (
            <Link href={`/learn/${prev.domain}/${prev.id}`} className="rounded-xl border border-border p-4 hover:bg-surface-2">
              <div className="text-xs text-muted">← {t("prev")}</div>
              <div className="mt-1 font-medium">{prev.title}</div>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={`/learn/${next.domain}/${next.id}`} className="rounded-xl border border-border p-4 text-right hover:bg-surface-2">
              <div className="text-xs text-muted">{t("next")} →</div>
              <div className="mt-1 font-medium">{next.title}</div>
            </Link>
          ) : <span />}
        </div>
      </article>
    </div>
  );
}
