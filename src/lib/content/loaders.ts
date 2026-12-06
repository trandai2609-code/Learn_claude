import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import blueprintJson from "../../../content/exam-blueprint.json";
import {
  ExamBlueprint,
  Glossary,
  Lab,
  LessonFrontmatter,
  QuestionBank,
  type DomainId,
  type Question,
} from "./schemas";
import type { Locale } from "@/i18n/routing";

const CONTENT_DIR = path.join(process.cwd(), "content");

export const blueprint: ExamBlueprint = ExamBlueprint.parse(blueprintJson);

export function lessonPath(locale: Locale, domain: DomainId, id: string) {
  return path.join(CONTENT_DIR, "lessons", locale, domain, `${id}.mdx`);
}

export type LessonSource = { frontmatter: LessonFrontmatter; body: string };

export function readLesson(locale: Locale, domain: DomainId, id: string): LessonSource | null {
  const file = lessonPath(locale, domain, id);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const frontmatter = LessonFrontmatter.parse(data);
  if (frontmatter.id !== id || frontmatter.domain !== domain) {
    throw new Error(`Lesson ${file}: frontmatter id/domain do not match its path`);
  }
  return { frontmatter, body: content };
}

/** A lesson is "published" only when both locales exist. */
export function isPublished(domain: DomainId, id: string) {
  return (["vi", "en"] as const).every((l) => fs.existsSync(lessonPath(l, domain, id)));
}

export type RoadmapItem = {
  id: string;
  domain: DomainId;
  kind: "lesson" | "lab";
  title: string;
  published: boolean;
  minutes?: number;
};

export function getRoadmap(locale: Locale) {
  return blueprint.domains.map((d) => ({
    id: d.id,
    weight: d.weight,
    title: d.title[locale],
    items: d.lessons.map<RoadmapItem>((l) => {
      const published = isPublished(d.id, l.id);
      const src = published ? readLesson(locale, d.id, l.id) : null;
      return {
        id: l.id,
        domain: d.id,
        kind: l.kind,
        title: src?.frontmatter.title ?? l.title[locale],
        published,
        minutes: src?.frontmatter.minutes,
      };
    }),
  }));
}

export function getPublishedLessons(locale: Locale) {
  return getRoadmap(locale).flatMap((d) => d.items.filter((i) => i.published));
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
  domain: DomainId;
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

export function kindOf(id: string): "lesson" | "lab" {
  for (const d of blueprint.domains) for (const l of d.lessons) if (l.id === id) return l.kind;
  throw new Error(`Unknown lesson id ${id}`);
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
  domain: DomainId;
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
