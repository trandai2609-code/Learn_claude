import { z } from "zod";

export const LOCALES = ["vi", "en"] as const;
/** Content groups = lesson folders. d1–d5: v1 (CCAR-F); dv/dp/ap: v2 lessons for the other certifications. */
export const GROUP_IDS = ["d1", "d2", "d3", "d4", "d5", "dv", "dp", "ap"] as const;
export const CERT_IDS = ["ccdv-f", "ccdv-p", "ccar-f", "ccar-p"] as const;
/** The original app's path (menu "Learn" / "Exam" → /learn, /exam) follows this certification's blueprint. */
export const MAIN_CERT_ID = "ccar-f";
export const OPTION_IDS = ["A", "B", "C", "D"] as const;

/** The 9 fixed sections every lesson page must contain, in order. */
export const LESSON_SECTIONS = [
  "tldr",
  "problem",
  "model",
  "tradeoffs",
  "code",
  "failures",
  "checklist",
  "examTips",
  "quiz",
] as const;
export type LessonSectionId = (typeof LESSON_SECTIONS)[number];

/** Design Review Labs use their own, shorter template. */
export const LAB_SECTIONS = ["brief", "artifact", "review", "debrief"] as const;

export function sectionsFor(kind: "lesson" | "lab"): readonly string[] {
  return kind === "lab" ? LAB_SECTIONS : LESSON_SECTIONS;
}

export const Localized = z.object({ en: z.string().min(1), vi: z.string().min(1) });
export type Localized = z.infer<typeof Localized>;

/** A lesson's content group (frontmatter field `domain`, kept for compatibility). */
export const GroupId = z.enum(GROUP_IDS);
export type GroupId = z.infer<typeof GroupId>;
export const DomainId = GroupId;
export type DomainId = GroupId;
export const CertId = z.enum(CERT_IDS);
export type CertId = z.infer<typeof CertId>;

const LESSON_ID = /^(d[1-5]|dv|dp|ap)-[a-z0-9-]+$/;

/** Group = id prefix ("dv-01-messages-api" → "dv"). */
export function groupOf(lessonId: string): GroupId {
  return GroupId.parse(lessonId.split("-")[0]);
}
export function lessonKind(lessonId: string): "lesson" | "lab" {
  return lessonId.endsWith("-lab") ? "lab" : "lesson";
}
export const OptionId = z.enum(OPTION_IDS);
export type OptionId = z.infer<typeof OptionId>;

export const ProjectId = z.enum(["techmart-support", "researchhub", "devflow-ci", "invoice-extract"]);
export type ProjectId = z.infer<typeof ProjectId>;

export const Scale = z.object({ min: z.number(), max: z.number(), pass: z.number() });

export const Cert = z
  .object({
    id: CertId,
    code: z.string(),
    role: z.enum(["developer", "architect"]),
    level: z.enum(["foundations", "professional"]),
    title: Localized,
    audience: Localized,
    experience: Localized,
    exam: z.object({
      questionCount: z.number().int().positive(),
      durationMinutes: z.number().int().positive(),
      scale: Scale,
    }),
    unlockThreshold: z.number().min(0).max(1),
    sources: z.array(z.string().url()).min(1),
    domains: z
      .array(z.object({ weight: z.number().positive(), title: Localized, lessons: z.array(z.string().regex(LESSON_ID)).min(1) }))
      .min(1),
  })
  .superRefine((c, ctx) => {
    if (c.domains.reduce((s, d) => s + d.weight, 0) !== 100)
      ctx.addIssue({ code: "custom", message: `${c.id}: domain weights must sum to 100` });
    const ids = c.domains.flatMap((d) => d.lessons);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: `${c.id}: a lesson appears twice` });
  });
export type Cert = z.infer<typeof Cert>;

export const CertsFile = z.object({
  projects: z.record(ProjectId, Localized),
  groups: z.array(z.object({ id: GroupId, title: Localized })),
  weightsNote: z.string(),
  certs: z.array(Cert).min(1),
});
export type CertsFile = z.infer<typeof CertsFile>;

export const LessonFrontmatter = z.object({
  id: z.string(),
  domain: DomainId,
  title: z.string().min(1),
  summary: z.string().min(1),
  minutes: z.number().int().min(5).max(40),
  level: z.enum(["senior", "foundations", "professional"]),
  project: ProjectId,
  sources: z.array(z.string().url()).min(1),
  // YAML parses bare dates into Date objects; normalise to YYYY-MM-DD.
  reviewedAt: z.preprocess(
    (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  ),
});
export type LessonFrontmatter = z.infer<typeof LessonFrontmatter>;

export const Question = z
  .object({
    id: z.string().regex(/^(d[1-5]|dv|dp|ap)-q-\d{4}$/),
    domain: DomainId,
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    type: z.enum(["single", "multi"]),
    scenario: Localized,
    stem: Localized,
    options: z.array(z.object({ id: OptionId, text: Localized })).length(4),
    correct: z.array(OptionId).min(1),
    explanation: z.record(OptionId, Localized),
    lessonRef: z.string(),
    sources: z.array(z.string().url()).min(1),
    reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .superRefine((q, ctx) => {
    for (const o of q.options) {
      if (!q.explanation[o.id]) ctx.addIssue({ code: "custom", message: `${q.id}: missing explanation for ${o.id}` });
    }
    if (q.type === "single" && q.correct.length !== 1)
      ctx.addIssue({ code: "custom", message: `${q.id}: single-answer question must have exactly 1 correct option` });
  });
export type Question = z.infer<typeof Question>;
export const QuestionBank = z.array(Question);

export const LabFinding = z
  .object({
    id: z.string().regex(/^[a-z][a-z0-9-]*$/),
    kind: z.enum(["issue", "distractor"]),
    severity: z.enum(["critical", "major", "minor"]).optional(),
    title: Localized,
    explanation: Localized,
    fix: Localized.optional(),
    lessonRef: z.string().optional(),
  })
  .superRefine((f, ctx) => {
    if (f.kind === "issue" && (!f.severity || !f.fix))
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${f.id}: an issue needs severity and fix` });
    if (f.kind === "distractor" && (f.severity || f.fix))
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${f.id}: a distractor has no severity/fix` });
  });
export type LabFinding = z.infer<typeof LabFinding>;

export const Lab = z
  .object({
    id: z.string().regex(/^d[1-5]-lab$/),
    domain: DomainId,
    findings: z.array(LabFinding),
    sources: z.array(z.string().url()).min(1),
    reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .superRefine((lab, ctx) => {
    const issues = lab.findings.filter((f) => f.kind === "issue").length;
    const distractors = lab.findings.length - issues;
    if (issues < 4 || issues > 8) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "a lab needs 4–8 issues" });
    if (distractors < 2) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "a lab needs at least 2 distractors" });
    const ids = lab.findings.map((f) => f.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "duplicate finding ids" });
  });
export type Lab = z.infer<typeof Lab>;

export const GlossaryEntry = z.object({
  term: z.string().min(1),
  domain: DomainId,
  lessonRef: z.string().optional(),
  def: Localized,
});
export const Glossary = z.array(GlossaryEntry).min(1);
export type GlossaryEntry = z.infer<typeof GlossaryEntry>;
