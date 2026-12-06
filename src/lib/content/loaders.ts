import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import certsJson from "../../../content/certs.json";
import {
  CertsFile,
  Glossary,
  Lab,
  LessonFrontmatter,
  QuestionBank,
  groupOf,
  lessonKind,
  type Cert,
  type CertId,
  type GroupId,
  type Question,
} from "./schemas";
import type { Locale } from "@/i18n/routing";

const CONTENT_DIR = path.join(process.cwd(), "content");

export const catalog: CertsFile = CertsFile.parse(certsJson);
export const certs: Cert[] = catalog.certs;
export const projects = catalog.projects;

export function getCert(id: string): Cert | undefined {
  return certs.find((c) => c.id === id);
}

/** Domain ids are generated per certification: "ccdv-f-d3", shown as "D3". */
export const certDomainId = (certId: string, index: number) => `${certId}-d${index + 1}`;

export function lessonPath(locale: Locale, group: GroupId, id: string) {
  return path.join(CONTENT_DIR, "lessons", locale, group, `${id}.mdx`);
}

export type LessonSource = { frontmatter: LessonFrontmatter; body: string };

export function readLesson(locale: Locale, group: GroupId, id: string): LessonSource | null {
  const file = lessonPath(locale, group, id);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const frontmatter = LessonFrontmatter.parse(data);
  if (frontmatter.id !== id || frontmatter.domain !== group) {
    throw new Error(`Lesson ${file}: frontmatter id/domain do not match its path`);
  }
  return { frontmatter, body: content };
}

/** A lesson is "published" only when both locales exist. */
export function isPublished(id: string) {
  const group = groupOf(id);
  return (["vi", "en"] as const).every((l) => fs.existsSync(lessonPath(l, group, id)));
}

export type RoadmapItem = {
  id: string;
  /** Content group (URL segment), not the certification domain. */
  domain: GroupId;
  kind: "lesson" | "lab";
  title: string;
  published: boolean;
  minutes?: number;
};

function lessonMeta(locale: Locale, id: string): RoadmapItem {
  const group = groupOf(id);
  const published = isPublished(id);
  const src = published ? readLesson(locale, group, id) : null;
  return { id, domain: group, kind: lessonKind(id), title: src?.frontmatter.title ?? id, published, minutes: src?.frontmatter.minutes };
}

export type CertDomain = { id: string; label: string; weight: number; title: string; items: RoadmapItem[] };

export function getCertRoadmap(locale: Locale, certId: string): CertDomain[] {
  const cert = getCert(certId);
  if (!cert) throw new Error(`Unknown certification ${certId}`);
  return cert.domains.map((d, i) => ({
    id: certDomainId(cert.id, i),
    label: `D${i + 1}`,
    weight: d.weight,
    title: d.title[locale],
    items: d.lessons.map((l) => lessonMeta(locale, l)),
  }));
}

/** Every distinct lesson across all certifications, in certification order. */
export function allLessonIds(): string[] {
  return [...new Set(certs.flatMap((c) => c.domains.flatMap((d) => d.lessons)))];
}

export function getPublishedLessons(locale: Locale): RoadmapItem[] {
  return allLessonIds()
    .map((id) => lessonMeta(locale, id))
    .filter((l) => l.published);
}

export function certsOfLesson(id: string): CertId[] {
  return certs.filter((c) => c.domains.some((d) => d.lessons.includes(id))).map((c) => c.id);
}

/** Small per-certification summary for client components (navigation, progress). */
export type CertSummary = {
  id: CertId;
  code: string;
  role: "developer" | "architect";
  level: "foundations" | "professional";
  title: string;
  domains: { id: string; label: string; title: string; weight: number; lessons: { id: string; domain: string; title: string; kind: "lesson" | "lab" }[] }[];
};

export function getCertSummaries(locale: Locale): CertSummary[] {
  return certs.map((c) => ({
    id: c.id,
    code: c.code,
    role: c.role,
    level: c.level,
    title: c.title[locale],
    domains: getCertRoadmap(locale, c.id).map((d) => ({
      id: d.id,
      label: d.label,
      title: d.title,
      weight: d.weight,
      lessons: d.items.filter((i) => i.published).map((i) => ({ id: i.id, domain: i.domain, title: i.title, kind: i.kind })),
    })),
  }));
}

let questionCache: Map<string, Question> | null = null;
export function getQuestionBank(): Map<string, Question> {
  if (questionCache) return questionCache;
  const dir = path.join(CONTENT_DIR, "questions");
  const map = new Map<string, Question>();
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    for (const q of QuestionBank.parse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")))) {
      if (map.has(q.id)) throw new Error(`Duplicate question id ${q.id}`);
      map.set(q.id, q);
    }
  }
  questionCache = map;
  return map;
}

/** Question shape sent to the client: one language only, answers included (quiz is self-checked). */
export type ClientQuestion = {
  id: string;
  /** Certification domain id in exams (e.g. "ccdv-f-d3"); content group in lesson quizzes. */
  domain: string;
  lessonRef: string;
  scenario: string;
  stem: string;
  type: "single" | "multi";
  options: { id: string; text: string; explanation: string }[];
  correct: string[];
};

export function getClientQuestions(ids: string[], locale: Locale): ClientQuestion[] {
  const bank = getQuestionBank();
  return ids.map((id) => {
    const q = bank.get(id);
    if (!q) throw new Error(`Unknown question id ${id}`);
    return {
      id: q.id,
      domain: q.domain,
      lessonRef: q.lessonRef,
      scenario: q.scenario[locale],
      stem: q.stem[locale],
      type: q.type,
      options: q.options.map((o) => ({
        id: o.id,
        text: o.text[locale],
        explanation: q.explanation[o.id]![locale],
      })),
      correct: q.correct,
    };
  });
}

/** The certification's question bank: questions of its published lessons, domain remapped to the cert's domains. */
export function getCertQuestions(certId: string, locale: Locale): ClientQuestion[] {
  const cert = getCert(certId);
  if (!cert) throw new Error(`Unknown certification ${certId}`);
  const domainOf = new Map<string, string>();
  cert.domains.forEach((d, i) => d.lessons.forEach((l) => isPublished(l) && domainOf.set(l, certDomainId(cert.id, i))));
  const ids = [...getQuestionBank().values()].filter((q) => domainOf.has(q.lessonRef)).map((q) => q.id);
  return getClientQuestions(ids, locale).map((q) => ({ ...q, domain: domainOf.get(q.lessonRef)! }));
}

export function readLab(id: string): Lab {
  const file = path.join(CONTENT_DIR, "labs", `${id}.json`);
  return Lab.parse(JSON.parse(fs.readFileSync(file, "utf8")));
}

export type ClientFinding = {
  id: string;
  kind: "issue" | "distractor";
  severity?: "critical" | "major" | "minor";
  title: string;
  explanation: string;
  fix?: string;
  lesson?: { id: string; domain: string; title: string };
};

/** One locale only; lesson links resolved to published lessons. */
export function getClientLab(id: string, locale: Locale): { id: string; findings: ClientFinding[] } {
  const lab = readLab(id);
  const published = new Map(getPublishedLessons(locale).map((l) => [l.id, l]));
  return {
    id: lab.id,
    findings: lab.findings.map((f) => {
      const l = f.lessonRef ? published.get(f.lessonRef) : undefined;
      return {
        id: f.id,
        kind: f.kind,
        severity: f.severity,
        title: f.title[locale],
        explanation: f.explanation[locale],
        fix: f.fix?.[locale],
        lesson: l ? { id: l.id, domain: l.domain, title: l.title } : undefined,
      };
    }),
  };
}

export type ClientGlossaryEntry = {
  term: string;
  domain: GroupId;
  def: string;
  lesson?: { id: string; domain: string; title: string };
};

export function getGlossary(locale: Locale): ClientGlossaryEntry[] {
  const entries = Glossary.parse(JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, "glossary.json"), "utf8")));
  const published = new Map(getPublishedLessons(locale).map((l) => [l.id, l]));
  return entries
    .map((e) => {
      const l = e.lessonRef ? published.get(e.lessonRef) : undefined;
      return { term: e.term, domain: e.domain, def: e.def[locale], lesson: l ? { id: l.id, domain: l.domain, title: l.title } : undefined };
    })
    .sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
}
