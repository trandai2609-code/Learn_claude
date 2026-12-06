# 04 — Kế hoạch triển khai

> Phiên bản: v0.3 (2026-12-06) · Trạng thái: **P0–P3 đã xong** (trừ các mục còn bỏ ngỏ bên dưới)
> Nguyên tắc: **Học trước – Thi sau.** Hoàn thiện toàn bộ trải nghiệm học + nội dung senior trước, phần thi làm sau.
> Ước lượng theo ngày làm việc của 1 dev (có Claude Code hỗ trợ).

---

## Tổng quan

| Phase | Mục tiêu | Thời lượng | Kết quả bàn giao |
|---|---|---|---|
| **P0** Nền tảng | Khung dự án, i18n EN/VN, schema nội dung | 2 ngày | App chạy `/en`, `/vi`, CI xanh |
| **P1** Trải nghiệm học | Trang bài single page 9 phần + quiz + tiến độ | 4 ngày | Bài mẫu D1-01 hoàn chỉnh 2 ngôn ngữ — **bạn duyệt chất lượng tại đây** |
| **P2** Nội dung học senior | 30 bài + 5 Design Review Lab + glossary | 15–20 ngày | Toàn bộ nội dung học, ra mắt bản "Learn" |
| **P3** Thi | Practice mode, Exam mode (mở khóa ≥ 80%), kết quả | 4 ngày | 3 đề thi thử, ≥ 300 câu |
| **P4** (tùy chọn) | AI Tutor, đăng nhập/sync, spaced repetition | 4–5 ngày | |

**Mốc duyệt:** sau P1 (bài mẫu), sau mỗi domain ở P2, sau P3.

---

## P0 — Nền tảng (2 ngày)
- [x] Next.js + TypeScript + Tailwind, ESLint (không dùng shadcn/ui — component tự viết)
- [x] `CLAUDE.md`: lệnh build/test, chuẩn nội dung senior (`03-CONTENT-SPEC.md` §0), quy tắc thuật ngữ
- [x] next-intl: route `[locale]`, `messages/{en,vi}.json`, nút đổi ngôn ngữ giữ path + anchor
- [x] Zod schemas: `ExamBlueprint`, `LessonFrontmatter`, `Question`, `Lab`
- [x] `scripts/validate-content.ts` (schema + parity EN/VN + đủ 9 phần template)
- [x] Layout, dark mode, footer "tài liệu không chính thức"
- [ ] CI: lint, typecheck, validate content, unit test

## P1 — Trải nghiệm học (4 ngày)
- [x] Pipeline MDX (Shiki, heading id ổn định)
- [x] Components: `TLDR`, `ProjectCase`, `Diagram`, `Tradeoffs`, `CodeTabs`, `FailureModes`, `Checklist`, `ExamTip`, `Quiz`, `Toc`
- [ ] `npm run check:snippets`: trích code block TS ra và typecheck
- [x] Trang `/learn`, `/learn/[domain]/[lesson]` (SSG; domain là anchor trên `/learn`)
- [x] Quiz cuối bài + lưu tiến độ (Zustand persist), "Tiếp tục học" ở trang chủ
- [x] **Bài mẫu D1-01** EN + VN hoàn chỉnh → **duyệt với bạn**

## P2 — Nội dung học senior (15–20 ngày)
Thứ tự: D1 → D2 → D3 → D4 → D5 (mỗi domain: bài học → quiz → Design Review Lab → duyệt).
- [x] D1: 7 bài + Lab
- [x] D2: 5 bài + Lab
- [x] D3: 6 bài + Lab
- [x] D4: 6 bài + Lab
- [x] D5: 6 bài + Lab
- [x] Component `DesignReviewLab` (người học liệt kê vấn đề → so với rubric)
- [x] Glossary EN↔VN, dashboard tiến độ học
- [x] Rà soát kỹ thuật với docs chính thức, `reviewedAt`
- [ ] Deploy bản "Learn"

## P3 — Thi (4 ngày)
- [x] `lib/exam`: tạo đề theo trọng số, xáo có seed, chấm, quy đổi 100–1000, phân tích theo domain (unit test)
- [x] Practice mode theo domain (giải thích ngay)
- [x] Exam mode: timer, bảng câu, đánh dấu, phím tắt, khôi phục khi reload; **mở khóa mềm khi học ≥ 80%**
- [x] Trang kết quả → gợi ý bài cần ôn lại
- [ ] Soạn đủ ≥ 300 câu, 3 đề (hiện có 150 câu, đủ để tạo đề 60 câu theo trọng số với xáo ngẫu nhiên; chưa đủ cho 3 đề không trùng câu)
- [ ] E2E Playwright: học → quiz → mở khóa → thi → kết quả → đổi ngôn ngữ giữa giờ

## P4 — Tùy chọn
- [ ] `/api/tutor` (`@anthropic-ai/sdk`, `claude-opus-5-5`, streaming, prompt caching, rate limit)
- [ ] Đăng nhập + đồng bộ tiến độ
- [ ] Spaced repetition

---

## Definition of Done (mỗi bài học)
1. Đủ EN + VN; `validate:content` xanh.
2. Đủ 9 phần; có bảng trade-off ≥ 2 phương án và bảng failure modes.
3. Code production-grade, `check:snippets` xanh.
4. Có `sources` docs chính thức + `reviewedAt`.
5. Quiz 4–6 câu tình huống, giải thích từng phương án.
6. Hiển thị đúng 375px/desktop, dark/light.

## Quyết định cần bạn chốt
1. **Stack**: Next.js + TypeScript (đề xuất)?
2. **Exam mở khóa mềm ≥ 80%** (có nút bỏ qua) — hay khóa cứng?
3. **AI Tutor** ở P4: có làm không?

---

## P5 — v2: theo từng chứng chỉ (2026-12-06)

Thiết kế: [05-MULTI-CERT.md](05-MULTI-CERT.md)

- [x] Nút **Trang chủ** trên header và thanh điều hướng mobile
- [x] `content/certs.json` + schema + loader; bỏ `exam-blueprint.json`
- [x] Route `/cert/{id}`, `/cert/{id}/exam`; `/learn`, `/exam`, trang chủ thành bộ chọn chứng chỉ
- [x] Store v2: `activeCert`, `unlockedCerts`, `certId` trong lượt thi (có migrate)
- [x] Tiến độ theo từng chứng chỉ; breadcrumb + bài trước/sau theo chứng chỉ đang học
- [x] Validator v2 (trọng số, bài đã xuất bản, ≥ 60 câu / chứng chỉ)
- [x] 12 bài mới (dv-01..04, dp-01..04, ap-01..04) × 2 ngôn ngữ + 72 câu hỏi
- [x] Build, kiểm tra mobile, commit + push GitHub

## P5.1 — Tách tính năng Chứng chỉ khỏi app v1 (2026-12-06)

- [x] Menu Học / Thi thử / Trang chủ trở lại lộ trình chính v1 (D1–D5, blueprint CCAR-F)
- [x] Menu mới **Chứng chỉ** (`/cert`) chứa 4 lộ trình + 4 đề thi
- [x] Bài học: breadcrumb và bài trước/sau theo lộ trình đang theo (chính hoặc chứng chỉ)
- [x] Tiến độ: tab "Lộ trình chính" + tab theo chứng chỉ
- [x] Cập nhật `05-MULTI-CERT.md` §4
