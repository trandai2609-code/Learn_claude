import { describe, expect, it } from "vitest";
import { allocate, buildExam, formatClock, remainingSeconds, rng, score, shuffle, type EngineQuestion } from "./engine";

const WEIGHTS = { d1: 27, d2: 18, d3: 20, d4: 20, d5: 15 };
const SCALE = { min: 100, max: 1000, pass: 720 };

function makeBank(perDomain: Record<string, number>): EngineQuestion[] {
  return Object.entries(perDomain).flatMap(([d, n]) =>
    Array.from({ length: n }, (_, i) => ({ id: `${d}-q-${String(i).padStart(4, "0")}`, domain: d, correct: ["A"] })),
  );
}

describe("rng / shuffle", () => {
  it("is deterministic for a seed", () => {
    const a = rng(42);
    const b = rng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  it("shuffle keeps every element", () => {
    const xs = Array.from({ length: 50 }, (_, i) => i);
    const out = shuffle(xs, rng(1));
    expect([...out].sort((x, y) => x - y)).toEqual(xs);
    expect(out).not.toEqual(xs);
  });
});

describe("allocate", () => {
  it("follows weights when the bank is large enough", () => {
    const a = allocate(WEIGHTS, { d1: 100, d2: 100, d3: 100, d4: 100, d5: 100 }, 60);
    expect(Object.values(a).reduce((s, n) => s + n, 0)).toBe(60);
    expect(a).toEqual({ d1: 16, d2: 11, d3: 12, d4: 12, d5: 9 });
  });
  it("redistributes when a domain runs short", () => {
    const a = allocate(WEIGHTS, { d1: 35, d2: 3, d3: 100, d4: 100, d5: 100 }, 60);
    expect(a.d2).toBe(3);
    expect(Object.values(a).reduce((s, n) => s + n, 0)).toBe(60);
  });
  it("caps at the bank size", () => {
    const a = allocate(WEIGHTS, { d1: 35, d2: 0, d3: 0, d4: 0, d5: 0 }, 60);
    expect(a).toEqual({ d1: 35, d2: 0, d3: 0, d4: 0, d5: 0 });
  });
});

describe("buildExam", () => {
  const bank = makeBank({ d1: 40, d2: 30, d3: 30, d4: 30, d5: 30 });
  it("same seed → same exam, different seed → different order", () => {
    const x = buildExam({ bank, weights: WEIGHTS, total: 60, seed: 7 });
    expect(buildExam({ bank, weights: WEIGHTS, total: 60, seed: 7 })).toEqual(x);
    expect(buildExam({ bank, weights: WEIGHTS, total: 60, seed: 8 })).not.toEqual(x);
  });
  it("has no duplicates and the requested size", () => {
    const x = buildExam({ bank, weights: WEIGHTS, total: 60, seed: 3 });
    expect(x).toHaveLength(60);
    expect(new Set(x).size).toBe(60);
  });
  it("restricts to selected domains", () => {
    const x = buildExam({ bank, weights: WEIGHTS, total: 20, seed: 3, domains: ["d2"] });
    expect(x).toHaveLength(20);
    expect(x.every((id) => id.startsWith("d2"))).toBe(true);
  });
});

describe("score", () => {
  const qs: EngineQuestion[] = [
    { id: "a", domain: "d1", correct: ["A"] },
    { id: "b", domain: "d1", correct: ["B", "C"] },
    { id: "c", domain: "d2", correct: ["D"] },
    { id: "d", domain: "d2", correct: ["A"] },
  ];
  it("requires exact sets for multi-answer and counts unanswered as wrong", () => {
    const r = score(qs, { a: ["A"], b: ["B"], c: ["D"] }, SCALE);
    expect(r).toMatchObject({ correct: 2, total: 4, answered: 3, scaled: 550, passed: false });
    expect(r.byDomain).toEqual({ d1: { correct: 1, total: 2 }, d2: { correct: 1, total: 2 } });
  });
  it("maps all correct to the max and passes", () => {
    const r = score(qs, { a: ["A"], b: ["C", "B"], c: ["D"], d: ["A"] }, SCALE);
    expect(r.scaled).toBe(1000);
    expect(r.passed).toBe(true);
  });
  it("pass threshold is inclusive", () => {
    // 100 + 900 * 31/45 = 720
    const many = Array.from({ length: 45 }, (_, i) => ({ id: `q${i}`, domain: "d1", correct: ["A"] }));
    const answers = Object.fromEntries(many.slice(0, 31).map((q) => [q.id, ["A"]]));
    expect(score(many, answers, SCALE)).toMatchObject({ scaled: 720, passed: true });
  });
  it("handles an empty exam", () => {
    expect(score([], {}, SCALE)).toMatchObject({ scaled: 100, passed: false });
  });
});

describe("timer helpers", () => {
  it("never goes negative", () => {
    expect(remainingSeconds(0, 60, 61_000)).toBe(0);
    expect(remainingSeconds(0, 60, 500)).toBe(60);
  });
  it("formats clocks", () => {
    expect(formatClock(7200)).toBe("2:00:00");
    expect(formatClock(65)).toBe("01:05");
  });
});
