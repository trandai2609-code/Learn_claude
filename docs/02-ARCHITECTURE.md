# 02 — Kiến trúc hệ thống

> Phiên bản: v0.1 (2026-12-06) · Trạng thái: **Chờ duyệt**

---

## 1. Lựa chọn công nghệ (đề xuất)

| Lớp | Công nghệ | Lý do |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | SSG cho bài học (nhanh, SEO), có API route cho AI Tutor phase 2 |
| i18n | **next-intl** | Routing `/en`, `/vi`; message catalog cho UI |
| Nội dung bài học | **MDX** (`content/lessons/{locale}/...`) | Viết Markdown + nhúng component (Callout, CodeTabs, Diagram, Quiz) |
| Ngân hàng câu hỏi | **JSON + Zod schema** | Kiểm tra tự động tính hợp lệ, song ngữ trong 1 bản ghi |
| UI | **Tailwind CSS + shadcn/ui** | Nhanh, nhất quán, dark mode sẵn |
| Highlight code | **Shiki** (build-time) | Không tốn JS ở client |
| State client | **Zustand + persist (localStorage)** | Tiến độ, phiên thi đang làm |
| Test | **Vitest** (unit), **Playwright** (E2E) | |
| AI Tutor (phase 2) | **`@anthropic-ai/sdk`**, model `claude-opus-5-5`, streaming | SDK chính thức, key chỉ ở server |
| Deploy | Vercel (hoặc static export + bất kỳ host nào ở MVP) | |

> Nếu bạn muốn stack khác (vd. Vite + React thuần, hoặc Python), kiến trúc nội dung (MDX + JSON schema) vẫn giữ nguyên.

---

## 2. Sơ đồ tổng thể

```
                ┌──────────────────────────────────────────┐
                │                Trình duyệt                │
                │  React UI (next-intl)   Zustand store     │
                │  ├─ LessonPage (SSG)    ├─ progress       │
                │  ├─ QuizBlock           ├─ examSession    │
                │  ├─ ExamRunner          └─ settings(lang) │
                │  └─ ResultView               │ persist    │
                │                              ▼            │
                │                        localStorage       │
                └──────────────┬───────────────────────────┘
                               │ HTTP
                ┌──────────────▼───────────────────────────┐
                │            Next.js server                 │
                │  Static pages (build-time)                │
                │  /api/tutor  (phase 2) ──► Claude API     │
                │     rate-limit, validate, stream          │  (@anthropic-ai/sdk)
                └──────────────┬───────────────────────────┘
                               │ build-time đọc
                ┌──────────────▼───────────────────────────┐
                │  content/  (nguồn sự thật, trong git)     │
                │  exam-blueprint.json  lessons/*.mdx       │
                │  questions/*.json     glossary.json       │
                └───────────────────────────────────────────┘
```

Nguyên tắc: **nội dung là dữ liệu, không phải code.** Toàn bộ bài học, câu hỏi, đề thi nằm trong `content/`, được kiểm tra bằng Zod lúc build; build thất bại nếu nội dung sai schema hoặc thiếu bản dịch.

---

## 3. Cấu trúc thư mục

```
claude_cert/
├─ CLAUDE.md                     # Hướng dẫn cho Claude Code khi làm việc trong repo
├─ docs/                         # Tài liệu thiết kế (thư mục này)
├─ content/
│  ├─ exam-blueprint.json        # domain, trọng số, task objectives, luật thi
│  ├─ glossary.json              # thuật ngữ EN↔VN
│  ├─ lessons/
│  │  ├─ en/d1-agentic/01-agentic-loop.mdx
│  │  └─ vi/d1-agentic/01-agentic-loop.mdx
│  ├─ questions/
│  │  ├─ d1.json … d5.json       # ngân hàng câu hỏi (song ngữ trong 1 bản ghi)
│  └─ exams/
│     └─ mock-1.json             # danh sách questionId theo tỉ lệ domain
├─ messages/
│  ├─ en.json                    # chuỗi UI
│  └─ vi.json
├─ src/
│  ├─ app/[locale]/              # routes (xem PRD §5.1)
│  │  └─ api/tutor/route.ts      # phase 2
│  ├─ components/
│  │  ├─ lesson/   (Callout, CodeTabs, Diagram, AntiPattern, ExamTip, Toc)
│  │  ├─ quiz/     (QuestionCard, OptionList, Explanation)
│  │  └─ exam/     (ExamRunner, Timer, QuestionNav, ResultChart)
│  ├─ lib/
│  │  ├─ content/  (loaders + Zod schemas)
│  │  ├─ exam/     (engine: chọn câu, chấm điểm, scale điểm)
│  │  └─ i18n/
│  └─ store/       (progress.ts, examSession.ts)
├─ scripts/
│  └─ validate-content.ts        # kiểm tra schema + parity EN/VN
└─ tests/  (unit/, e2e/)
```

---

## 4. Mô hình dữ liệu

> **v2:** `content/exam-blueprint.json` được thay bằng `content/certs.json` (nhiều chứng chỉ, bài học dùng chung, nhóm nội dung `d1–d5 / dv / dp / ap`). Route mới `/cert/{id}` và `/cert/{id}/exam`; store có `certId`/`activeCert`. Xem [05-MULTI-CERT.md](05-MULTI-CERT.md) §3–4. Mục 4.1 dưới đây là thiết kế v1.

### 4.1 Exam blueprint
```ts
type ExamBlueprint = {
  examCode: "CCA-F";
  questionCount: 60;
  durationMinutes: number;          // cấu hình được
  scale: { min: 100; max: 1000; pass: 720 };
  domains: {
    id: "d1" | "d2" | "d3" | "d4" | "d5";
    weight: number;                 // 0.27, 0.18, ...
    title: { en: string; vi: string };
    objectives: { id: string; title: { en: string; vi: string } }[];
  }[];
};
```

### 4.2 Bài học (frontmatter MDX)
```yaml
---
id: d1-01-agentic-loop          # giống nhau ở cả en/ và vi/
domain: d1
objectives: [d1.1, d1.2]
order: 1
title: "Vòng lặp Agent và stop_reason"
minutes: 15
project: techmart-support       # case study dùng xuyên suốt
sources:
  - https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview
reviewedAt: 2026-12-06
---
```

### 4.3 Câu hỏi (song ngữ trong 1 bản ghi)
```ts
type Question = {
  id: string;                       // "d1-q-0007"
  domain: DomainId;
  objective: string;                // "d1.2"
  difficulty: 1 | 2 | 3;
  type: "single" | "multi";
  scenario: { en: string; vi: string };
  stem:     { en: string; vi: string };
  options: { id: "A"|"B"|"C"|"D"; text: { en: string; vi: string } }[];
  correct: ("A"|"B"|"C"|"D")[];
  explanation: {                    // giải thích CHO TỪNG đáp án
    [optionId: string]: { en: string; vi: string };
  };
  lessonRef: string;                // id bài học để "ôn lại"
  sources: string[];
  reviewedAt: string;
};
```
Lý do gộp 2 ngôn ngữ trong 1 bản ghi: đổi ngôn ngữ giữa giờ thi không mất đáp án; script dễ kiểm tra parity.

### 4.4 State phía client
```ts
type ProgressState = {
  locale: "en" | "vi";
  lessons: Record<lessonId, { done: boolean; quizBest: number; lastVisit: string }>;
  attempts: ExamAttempt[];          // lịch sử thi
};
type ExamAttempt = {
  id: string; examId: string; startedAt: string; submittedAt?: string;
  answers: Record<questionId, OptionId[]>;
  flagged: questionId[];
  result?: { scaled: number; passed: boolean; byDomain: Record<DomainId, number> };
};
```
Store có `version` để migrate khi schema đổi.

---

## 5. Engine thi

1. **Tạo đề**: đề cố định (`exams/mock-N.json`) hoặc đề ngẫu nhiên — lấy số câu mỗi domain = `round(60 × weight)`, xáo câu và xáo thứ tự đáp án (seed lưu trong attempt để tái hiện).
2. **Chấm**: `single` đúng khi khớp; `multi` đúng khi khớp toàn bộ (không điểm từng phần — mô phỏng thi thật).
3. **Quy đổi điểm**: `scaled = 100 + round(900 × correct / total)`; đậu khi `scaled ≥ 720`. Ghi chú trong UI rằng thi thật dùng scaled scoring riêng, đây là ước lượng.
4. **Phân tích**: % đúng theo domain và objective → gợi ý 3 bài nên ôn lại (dựa trên `lessonRef` của câu sai).
5. Engine là **hàm thuần** (pure functions) trong `src/lib/exam/` → unit test đầy đủ.

---

## 6. i18n

- Route: `/[locale]/...`, mặc định theo ngôn ngữ trình duyệt, fallback `en`.
- Chuỗi UI: `messages/{en,vi}.json`; nội dung bài: thư mục MDX theo locale; câu hỏi: trường `{en, vi}`.
- Nút chuyển ngôn ngữ giữ nguyên đường dẫn (`/vi/learn/d1/x` ⇄ `/en/learn/d1/x`) và vị trí cuộn (theo anchor heading có id giống nhau ở 2 bản).
- Code block **không dịch** (chỉ dịch comment nếu cần).
- `scripts/validate-content.ts` fail build nếu: thiếu bản dịch, id heading lệch, số câu quiz lệch.

---

## 7. AI Tutor (phase 2) — theo chuẩn Claude API

- Route `POST /api/tutor` chạy server; key đọc từ `ANTHROPIC_API_KEY` trong env, không bao giờ gửi về client.
- Dùng SDK chính thức `@anthropic-ai/sdk`, model `claude-opus-5-5`, **streaming** (`client.messages.stream(...)` → `finalMessage()` hoặc stream text về UI).
- System prompt cố định (đặt đầu để **prompt caching** hiệu quả), chèn câu hỏi + giải thích làm ngữ cảnh; trả lời theo ngôn ngữ người dùng đang chọn.
- Không dùng assistant prefill, không dùng `budget_tokens` (đã lỗi thời) — điều chỉnh độ sâu bằng `output_config.effort`.
- Kiểm tra `stop_reason` (bao gồm `refusal`) trước khi đọc nội dung; xử lý lỗi theo lớp lỗi của SDK (`RateLimitError`, `APIError`…).
- Rate limit theo IP; giới hạn độ dài input.

---

## 8. Chất lượng & quy trình

| Hạng mục | Cách làm |
|---|---|
| Lint/format | ESLint + Prettier, chạy trong CI |
| Kiểm tra nội dung | `npm run validate:content` trong CI (schema + parity EN/VN + link nguồn hợp lệ) |
| Unit test | Engine thi, scoring, chọn câu theo trọng số, migrate store |
| E2E | Playwright: học 1 bài → làm quiz → thi thử → xem kết quả → đổi ngôn ngữ giữa chừng |
| CLAUDE.md | Ghi lệnh build/test, quy ước nội dung, quy tắc thuật ngữ, "không sửa content mà không chạy validate" |
