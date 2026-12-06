# ClaudeCert Prep

Study app for *Claude Certified Architect – Foundations*. Bilingual (vi default, en). Principle: **learn first, test later**; content targets **senior developers**. Design docs: `docs/`.

## Commands
- `npm run dev` — dev server (service worker is disabled in dev)
- `npm run validate:content` — schema + EN/VN parity + section template check + answer-position balance (runs before every build)
- `npm run content:balance` — moves each question's correct option to a deterministic slot (hash of id); run after adding questions
- `npm test` — vitest (exam engine)
- `npm run typecheck` · `npm run lint` · `npm run build` · `npm start`

## Layout
- `content/certs.json` — the 4 certifications: domains, weights, lesson lists (lessons are shared across certs; see `docs/05-MULTI-CERT.md`)
- `content/lessons/{vi,en}/{domain}/{id}.mdx` — one file per locale; a lesson is published only when both exist
- `content/questions/d*.json` — bilingual question bank (`{en, vi}` in one record)
- `content/labs/{domain}-lab.json` — Design Review findings (issues with severity/fix/lessonRef + distractors)
- `content/glossary.json` — EN term, VN definition, `domain`, `lessonRef`
- `messages/{vi,en}.json` — UI strings
- `src/lib/content/` — Zod schemas, loaders, MDX compile (build-time, SSG)
- `src/store/progress.ts` — local progress (Zustand persist, key `claudecert-progress`)

## Writing lessons
- Exactly 9 `<Section id="...">` blocks in order: tldr, problem, model, tradeoffs, code, failures, checklist, examTips, quiz. Section titles come from `messages`, not the MDX.
- Senior level: no basics; every lesson has a trade-off table, a failure-modes table, production-grade code (errors, retries, idempotency, limits, logging).
- Code uses the official SDKs (`@anthropic-ai/sdk`, `anthropic`), current model IDs, no deprecated API (`budget_tokens`, assistant prefill, raw `output_format` request param — use `output_config.format`; the Python `messages.parse(output_format=Model)` helper is fine).
- MDX: never write a bare `<` or `{` in prose (use words or inline code). Section ids must match between locales.
- Every lesson/question needs `sources` (official docs) and `reviewedAt`. Questions: scenario-based, 4 options, an explanation for every option.
- Write questions with the correct option first, then run `npm run content:balance`; the validator fails if one letter holds over 40% of correct answers.
- Labs (`kind: lab`): 4 sections (brief, artifact, review with `<DesignReview />`, debrief) + `content/labs/{id}.json` with 4–8 issues and ≥ 2 distractors (correct decisions).
- Quiz blocks: `<Quiz ids={[...]} />` with 4–6 existing question ids.
- Keep EN technical terms in the Vietnamese text.
- Always run `npm run validate:content` after editing content.
