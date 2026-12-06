/**
 * Moves the correct option of every single-answer question to a deterministic
 * position derived from the question id, so answer letters are evenly spread
 * across the bank and authors can write the correct option first.
 *
 * Idempotent: re-running leaves already-balanced files unchanged.
 * Usage: npm run content:balance
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "content", "questions");
const LETTERS = ["A", "B", "C", "D", "E", "F"];

type Option = { id: string; text: unknown };
type Question = { id: string; type: string; options: Option[]; correct: string[]; explanation: Record<string, unknown> };

function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

let moved = 0;
for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json"))) {
  const path = join(DIR, file);
  const questions: Question[] = JSON.parse(readFileSync(path, "utf8"));
  let changed = false;

  for (const q of questions) {
    if (q.type !== "single" || q.correct.length !== 1) continue;
    const from = q.options.findIndex((o) => o.id === q.correct[0]);
    const target = hash(q.id) % q.options.length;
    if (from === -1 || from === target) continue;

    const others = q.options.filter((_, i) => i !== from);
    const reordered = [...others.slice(0, target), q.options[from], ...others.slice(target)];
    const explanation: Record<string, unknown> = {};
    q.options = reordered.map((o, i) => {
      explanation[LETTERS[i]] = q.explanation[o.id];
      return { ...o, id: LETTERS[i] };
    });
    q.correct = [LETTERS[target]];
    q.explanation = explanation;
    changed = true;
    moved++;
  }

  if (changed) {
    // Keep the compact house style: one option per line
    const json = JSON.stringify(questions, null, 2);
    writeFileSync(path, json + "\n", "utf8");
  }
}
console.log(`Balanced ${moved} question(s).`);
