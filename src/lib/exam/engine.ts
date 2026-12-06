/**
 * Pure exam engine: deterministic (seeded) question selection, weighted by domain,
 * and scoring on the 100–1000 scale. No React, no I/O — unit-tested in engine.test.ts.
 */

export type EngineQuestion = { id: string; domain: string; correct: string[] };
export type Answers = Record<string, string[] | undefined>;

/** mulberry32 — small, fast, good enough for shuffling a question bank. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Split `total` questions across domains proportionally to their weights, never asking
 * a domain for more than it has. Shortfall in one domain is redistributed to the others.
 * Deterministic: ties are broken by the order of `weights`.
 */
export function allocate(weights: Record<string, number>, available: Record<string, number>, total: number) {
  const domains = Object.keys(weights);
  const capacity = domains.reduce((s, d) => s + (available[d] ?? 0), 0);
  const target = Math.max(0, Math.min(total, capacity));
  const alloc: Record<string, number> = Object.fromEntries(domains.map((d) => [d, 0]));

  for (let n = 0; n < target; n++) {
    // Domains that still have questions left; weights renormalised over them.
    const pool = domains.filter((d) => alloc[d]! < (available[d] ?? 0));
    const sumW = pool.reduce((s, d) => s + Math.max(weights[d]!, 0), 0);
    const share = (d: string) => (sumW > 0 ? Math.max(weights[d]!, 0) / sumW : 1 / pool.length);
    let best = pool[0]!;
    let bestDeficit = -Infinity;
    for (const d of pool) {
      const deficit = (n + 1) * share(d) - alloc[d]!;
      if (deficit > bestDeficit) {
        bestDeficit = deficit;
        best = d;
      }
    }
    alloc[best]! += 1;
  }
  return alloc;
}

export type BuildOptions = {
  bank: readonly EngineQuestion[];
  weights: Record<string, number>;
  total: number;
  seed: number;
  /** Restrict to these domains (practice mode). Defaults to all weighted domains. */
  domains?: readonly string[];
};

/** Pick question ids for an attempt. Same inputs + seed → same exam. */
export function buildExam({ bank, weights, total, seed, domains }: BuildOptions): string[] {
  const random = rng(seed);
  const allowed = new Set(domains ?? Object.keys(weights));
  const w = Object.fromEntries(Object.entries(weights).filter(([d]) => allowed.has(d)));
  const byDomain = new Map<string, EngineQuestion[]>();
  for (const q of bank) {
    if (!allowed.has(q.domain)) continue;
    byDomain.set(q.domain, [...(byDomain.get(q.domain) ?? []), q]);
  }
  const available = Object.fromEntries(Object.keys(w).map((d) => [d, byDomain.get(d)?.length ?? 0]));
  const alloc = allocate(w, available, total);
  const picked = Object.keys(w).flatMap((d) => shuffle(byDomain.get(d) ?? [], random).slice(0, alloc[d]));
  return shuffle(picked, random).map((q) => q.id);
}

export const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((x) => b.includes(x));

export type Scale = { min: number; max: number; pass: number };
export type DomainScore = { correct: number; total: number };
export type ScoreResult = {
  correct: number;
  total: number;
  answered: number;
  scaled: number;
  passed: boolean;
  byDomain: Record<string, DomainScore>;
};

/** Linear raw → scaled mapping. Unanswered counts as wrong (as on the real exam). */
export function score(questions: readonly EngineQuestion[], answers: Answers, scale: Scale): ScoreResult {
  const byDomain: Record<string, DomainScore> = {};
  let correct = 0;
  let answered = 0;
  for (const q of questions) {
    const d = (byDomain[q.domain] ??= { correct: 0, total: 0 });
    d.total += 1;
    const a = answers[q.id];
    if (a && a.length) answered += 1;
    if (a && sameSet(a, q.correct)) {
      d.correct += 1;
      correct += 1;
    }
  }
  const total = questions.length;
  const scaled = total ? Math.round(scale.min + ((scale.max - scale.min) * correct) / total) : scale.min;
  return { correct, total, answered, scaled, passed: total > 0 && scaled >= scale.pass, byDomain };
}

/** Remaining seconds for a timed attempt; never negative. */
export function remainingSeconds(startedAt: number, durationSec: number, now: number) {
  return Math.max(0, Math.ceil((startedAt + durationSec * 1000 - now) / 1000));
}

export function formatClock(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
