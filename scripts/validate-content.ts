/**
 * Content gate run in CI and before build:
 *  - blueprint, lesson frontmatter and question bank match their schemas
 *  - every lesson exists in BOTH locales (or neither)
 *  - every lesson contains all 9 template sections, in order (labs: the 4 lab sections)
 *  - every lab has a valid content/labs/{id}.json and renders <DesignReview />
 *  - every <Quiz ids=[...]> refers to existing questions; same quiz in both locales
 *  - every question's lessonRef is in the blueprint
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import blueprintJson from "../content/exam-blueprint.json";
import { ExamBlueprint, Glossary, Lab, LessonFrontmatter, QuestionBank, LOCALES, sectionsFor } from "../src/lib/content/schemas";

const root = path.join(__dirname, "..", "content");
const errors: string[] = [];
const fail = (m: string) => errors.push(m);

const bp = ExamBlueprint.safeParse(blueprintJson);
if (!bp.success) {
  console.error(bp.error.format());
  process.exit(1);
}
const blueprint = bp.data;
const planned = new Set(blueprint.domains.flatMap((d) => d.lessons.map((l) => l.id)));

// Questions
const questionIds = new Set<string>();
const correctPositions = new Map<string, number>();
const qDir = path.join(root, "questions");
for (const f of fs.readdirSync(qDir).filter((f) => f.endsWith(".json"))) {
  const parsed = QuestionBank.safeParse(JSON.parse(fs.readFileSync(path.join(qDir, f), "utf8")));
  if (!parsed.success) {
    fail(`${f}: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
    continue;
  }
  for (const q of parsed.data) {
    if (questionIds.has(q.id)) fail(`duplicate question id ${q.id}`);
    questionIds.add(q.id);
    if (!planned.has(q.lessonRef)) fail(`${q.id}: lessonRef ${q.lessonRef} is not in the blueprint`);
    if (q.correct.length === 1) correctPositions.set(q.correct[0], (correctPositions.get(q.correct[0]) ?? 0) + 1);
  }
}
// Answer letters must be spread out, otherwise "always pick B" beats the exam (fix: npm run content:balance)
const singles = [...correctPositions.values()].reduce((a, b) => a + b, 0);
for (const [letter, n] of correctPositions) {
  if (singles >= 20 && n / singles > 0.4) fail(`correct answer ${letter} appears in ${n}/${singles} questions — run npm run content:balance`);
}

// Lessons
let published = 0;
const mdxFiles: string[] = [];
for (const d of blueprint.domains) {
  for (const l of d.lessons) {
    const files = LOCALES.map((loc) => path.join(root, "lessons", loc, d.id, `${l.id}.mdx`));
    const exists = files.map((f) => fs.existsSync(f));
    if (exists.every((e) => !e)) continue;
    if (!exists.every(Boolean)) {
      fail(`${l.id}: missing locale ${LOCALES.filter((_, i) => !exists[i]).join(", ")}`);
      continue;
    }
    published++;
    const quizzes: string[] = [];
    files.forEach((file, i) => {
      const { data, content } = matter(fs.readFileSync(file, "utf8"));
      const fm = LessonFrontmatter.safeParse(data);
      if (!fm.success) fail(`${file}: ${fm.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`);
      else if (fm.data.id !== l.id || fm.data.domain !== d.id) fail(`${file}: id/domain mismatch`);

      const expected = sectionsFor(l.kind);
      const sections = [...content.matchAll(/<Section\s+id="([a-zA-Z]+)"/g)].map((m) => m[1]);
      if (sections.join(",") !== expected.join(","))
        fail(`${file} (${LOCALES[i]}): sections must be exactly [${expected.join(", ")}], found [${sections.join(", ")}]`);

      if (l.kind === "lab") {
        if (!/<DesignReview\s*\/>/.test(content)) fail(`${file}: a lab must render <DesignReview />`);
        return;
      }

      const quiz = content.match(/<Quiz\s+ids=\{(\[[^\]]*\])\}/);
      if (!quiz) fail(`${file}: no <Quiz ids={[...]}> found`);
      else {
        const ids: string[] = JSON.parse(quiz[1].replace(/'/g, '"'));
        if (ids.length < 4 || ids.length > 6) fail(`${file}: quiz must have 4–6 questions`);
        ids.forEach((id) => questionIds.has(id) || fail(`${file}: unknown question ${id}`));
        quizzes.push(ids.join(","));
      }
    });
    if (quizzes.length === 2 && quizzes[0] !== quizzes[1]) fail(`${l.id}: quiz differs between locales`);
    if (l.kind === "lab") {
      const labFile = path.join(root, "labs", `${l.id}.json`);
      if (!fs.existsSync(labFile)) fail(`${l.id}: missing ${path.relative(root, labFile)}`);
      else {
        const lab = Lab.safeParse(JSON.parse(fs.readFileSync(labFile, "utf8")));
        if (!lab.success) fail(`${labFile}: ${lab.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`);
        else {
          if (lab.data.id !== l.id || lab.data.domain !== d.id) fail(`${labFile}: id/domain mismatch`);
          for (const f of lab.data.findings)
            if (f.lessonRef && !planned.has(f.lessonRef)) fail(`${labFile}: ${f.id} lessonRef ${f.lessonRef} not in blueprint`);
        }
      }
    }
    mdxFiles.push(...files);
  }
}

// Glossary
const gl = Glossary.safeParse(JSON.parse(fs.readFileSync(path.join(root, "glossary.json"), "utf8")));
if (!gl.success) fail(`glossary.json: ${gl.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`);
else {
  const terms = new Set<string>();
  for (const e of gl.data) {
    const k = e.term.toLowerCase();
    if (terms.has(k)) fail(`glossary: duplicate term ${e.term}`);
    terms.add(k);
    if (e.lessonRef && !planned.has(e.lessonRef)) fail(`glossary: ${e.term} lessonRef ${e.lessonRef} not in blueprint`);
  }
}

(async () => {
  // Catch MDX syntax errors (e.g. a bare "<" or "{" in prose) before the build does.
  // Both packages are ESM-only, so load them dynamically from this CJS script.
  const { compile } = await import("@mdx-js/mdx");
  const { default: remarkGfm } = await import("remark-gfm");
  for (const file of mdxFiles) {
    try {
      await compile(matter(fs.readFileSync(file, "utf8")).content, { remarkPlugins: [remarkGfm] });
    } catch (e) {
      fail(`${file}: MDX syntax error — ${(e as Error).message}`);
    }
  }
  if (errors.length) {
    console.error(`✗ Content validation failed (${errors.length}):\n- ` + errors.join("\n- "));
    process.exit(1);
  }
  console.log(`✓ Content OK — ${published} published lessons, ${questionIds.size} questions, ${gl.success ? gl.data.length : 0} glossary terms, ${planned.size} planned items.`);
})();
