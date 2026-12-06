import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { getCertSummaries, getClientLab, getClientQuestions, getPublishedLessons, projects, readLesson } from "@/lib/content/loaders";
import { compileLesson } from "@/lib/content/mdx";
import { GroupId, MAIN_CERT_ID, lessonKind, sectionsFor } from "@/lib/content/schemas";
import { Callout, FanOut, Flow, ProjectCase, Section, TableWrap, TLDR } from "@/components/lesson/blocks";
import { CodeTabs } from "@/components/lesson/CodeTabs";
import { Diagram } from "@/components/lesson/Diagram";
import { Quiz } from "@/components/lesson/Quiz";
import { DesignReview } from "@/components/lesson/DesignReview";
import { MarkDoneButton, Toc, VisitTracker } from "@/components/lesson/LessonChrome";
import { LessonBreadcrumb, LessonPager, type CertPath } from "@/components/lesson/LessonCertNav";

type Params = { locale: string; domain: string; lesson: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return routing.locales.flatMap((locale) =>
    getPublishedLessons(locale).map((l) => ({ locale, domain: l.domain, lesson: l.id })),
  );
}

function load(p: Params) {
  const domain = GroupId.safeParse(p.domain);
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
  const sectionTitle = (id: string) => t(`sections.${id}` as "sections.tldr");
  const kind = lessonKind(fm.id);
  const sections = sectionsFor(kind);
  const toc = sections.map((id) => ({ id, title: sectionTitle(id) }));

  // Every certification containing this lesson, with its ordered lesson list (for breadcrumb + prev/next).
  // The main path (original app, /learn) follows MAIN_CERT_ID's blueprint; certifications are a separate feature.
  const tl = await getTranslations("learn");
  const paths: CertPath[] = getCertSummaries(locale).flatMap((c) => {
    const d = c.domains.find((x) => x.lessons.some((l) => l.id === fm.id));
    if (!d) return [];
    const lessons = c.domains.flatMap((x) => x.lessons.map(({ id, domain, title }) => ({ id, domain, title })));
    const base = { domainId: d.id, domainLabel: d.label, domainTitle: d.title, lessons };
    const cert = { ...base, id: c.id, code: c.code, href: `/cert/${c.id}`, examHref: `/cert/${c.id}/exam` };
    return c.id === MAIN_CERT_ID ? [{ ...base, id: "main", code: tl("title"), href: "/learn", examHref: "/exam" }, cert] : [cert];
  });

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
      <ProjectCase name={projects[fm.project]![locale]} label={t("project")}>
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
        <LessonBreadcrumb paths={paths} />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">{fm.title}</h1>
        <p className="mt-3 text-lg text-muted leading-relaxed">{fm.summary}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
          <span className="rounded-full bg-surface-2 px-3 py-1">⏱ {fm.minutes}′</span>
          <span className="rounded-full bg-surface-2 px-3 py-1">{kind === "lab" ? "Design Review Lab" : t(`levels.${fm.level}`)}</span>
          <span className="rounded-full bg-accent-soft px-3 py-1">{projects[fm.project]![locale]}</span>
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

        <LessonPager paths={paths} lessonId={fm.id} />
      </article>
    </div>
  );
}
