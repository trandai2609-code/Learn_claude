# 01 — Tài liệu thiết kế sản phẩm (PRD + UX)

> Dự án: **ClaudeCert Prep** — app học & thi thử các chứng chỉ Claude cho developer và architect
> Phiên bản tài liệu: v2.0 (2026-12-06) · Trạng thái: **Đã duyệt, đang triển khai v2**
>
> **v2:** app phục vụ 4 chứng chỉ (CCDV-F, CCDV-P, CCAR-F, CCAR-P), mỗi chứng chỉ có lộ trình học và thi thử riêng; nội dung mới viết đơn giản, dễ hiểu cho developer. Chi tiết: [05-MULTI-CERT.md](05-MULTI-CERT.md). Các mục dưới đây mô tả v1 (CCAR-F) và vẫn đúng cho chứng chỉ đó.

---

## 1. Mục tiêu

| # | Mục tiêu | Chỉ số đo |
|---|----------|-----------|
| G0 | **v2:** chọn chứng chỉ (CCDV-F, CCDV-P, CCAR-F, CCAR-P) → học và thi theo đúng domain, trọng số của chứng chỉ đó | 4/4 chứng chỉ có lộ trình + thi thử 60 câu |
| G1 | Người học hiểu đủ các domain của kỳ thi, mỗi chủ đề học trên **1 trang duy nhất** (single page) | 100% task objective có bài học |
| G2 | Mỗi bài có **ví dụ cụ thể theo dự án thực tế** (code chạy được, kiến trúc, lỗi thường gặp) | ≥ 1 case study + ≥ 1 code block / bài |
| G3 | Thi thử sát format thật: câu hỏi tình huống (scenario-based), tính giờ, thang điểm 100–1000, đậu ≥ 720 | Bộ đề ≥ 60 câu/đề, ≥ 3 đề |
| G4 | **Song ngữ EN / VN**, đổi ngôn ngữ bất kỳ lúc nào, giữ nguyên tiến độ | 100% UI + nội dung có 2 bản |
| G5 | Theo dõi tiến độ, chỉ ra domain yếu để ôn lại | Dashboard theo domain |

### Ngoài phạm vi (v1)
- Không cấp chứng chỉ thật, không thay thế kỳ thi chính thức của Anthropic.
- Không có tài khoản/đồng bộ đám mây ở MVP (lưu local) — để giai đoạn 2.
- Không sao chép đề thi thật; toàn bộ câu hỏi là **tự biên soạn** dựa trên tài liệu công khai.

---

## 2. "Theo tiêu chuẩn của Claude" — định nghĩa cụ thể

Dự án hiểu yêu cầu này theo 3 lớp:

1. **Chuẩn nội dung = khung kỳ thi**: cấu trúc bài học bám theo 5 domain của *Claude Certified Architect – Foundations* và tài liệu chính thức tại `docs.claude.com` / `platform.claude.com` / `code.claude.com`.
2. **Chuẩn kỹ thuật = best practice của Anthropic**: mọi code mẫu dùng **SDK chính thức** (`@anthropic-ai/sdk`), model ID hiện hành, không dùng API đã lỗi thời (vd. `budget_tokens`, assistant prefill, `output_format`).
3. **Chuẩn dự án = cách Anthropic khuyến nghị làm việc với Claude Code**: repo có `CLAUDE.md`, nội dung là dữ liệu có schema kiểm tra tự động, mọi thay đổi nội dung qua review.

### Khung kỳ thi (dùng làm cây nội dung)

| Domain | Tên | Trọng số* |
|---|---|---|
| D1 | Agentic Architecture & Orchestration | 27% |
| D2 | Tool Design & MCP Integration | 18% |
| D3 | Claude Code Configuration & Workflows | 20% |
| D4 | Prompt Engineering & Structured Output | 20% |
| D5 | Context Management & Reliability | 15% |

\* Trọng số lấy từ các hướng dẫn ôn thi bên thứ ba; Anthropic chưa công bố bảng chính thức công khai. Trọng số được lưu trong file cấu hình `content/exam-blueprint.json` để sửa một chỗ khi có nguồn chính thức.

Format thi mô phỏng: câu hỏi trắc nghiệm theo tình huống, thang 100–1000, đậu 720.

---

## 3. Người dùng mục tiêu

**Đối tượng chính: Developer** — v1 nhắm senior developer; v2 mở rộng cho developer nói chung: bài mới giải thích bằng lời đơn giản trước, rồi mới đi vào trade-off và vận hành. Dưới đây là mô tả gốc của v1: senior developer (≥ 5 năm kinh nghiệm, đã làm hệ thống production). Nội dung **không giải thích kiến thức nền** (HTTP, JSON, async, REST…) mà đi thẳng vào: quyết định kiến trúc, trade-off, failure mode, chi phí/độ trễ, bảo mật, vận hành.

| Persona | Mô tả | Nhu cầu chính |
|---|---|---|
| **Senior Dev Việt** (chính) | Senior/Lead backend–fullstack, đã dùng LLM API cơ bản, đọc docs EN được nhưng muốn hệ thống hóa nhanh bằng VN | Hiểu *vì sao* chọn thiết kế A thay vì B; code production-grade; bẫy khi lên production |
| **Solution Architect** | Thiết kế hệ thống agent cho khách hàng/doanh nghiệp | Pattern kiến trúc, trade-off, checklist review thiết kế |
| **Tech Lead** | Đưa Claude Code / agent vào quy trình team | Chuẩn hóa CLAUDE.md, CI, guardrails, đo hiệu quả |

### Triết lý học: **Học trước — Thi sau**
- Lộ trình mặc định: học tuần tự theo domain → quiz cuối bài → ôn tập domain → **sau đó mới mở Thi thử**.
- Thi thử được **mở khóa mềm** khi hoàn thành ≥ 80% bài học (có nút "Tôi đã có kinh nghiệm, mở thi ngay" kèm cảnh báo) — để không chặn người đã vững.
- Trang chủ và điều hướng ưu tiên "Tiếp tục học"; mục Thi thử hiển thị tiến độ còn thiếu để mở khóa.

**Quy tắc thuật ngữ VN:** giữ nguyên thuật ngữ kỹ thuật EN lần đầu kèm giải thích, ví dụ: *"tool use (cho phép Claude gọi hàm do bạn định nghĩa)"*. Có bảng glossary EN↔VN dùng chung.

---

## 4. Tính năng

### 4.1 MVP (Phase 1)
| ID | Tính năng | Mô tả |
|---|---|---|
| F1 | **Chuyển ngôn ngữ EN/VN** | Nút chuyển ở header; URL dạng `/en/...` và `/vi/...`; nhớ lựa chọn |
| F2 | **Lộ trình học** | Danh sách 5 domain → các bài; hiển thị trọng số, thời lượng, trạng thái |
| F3 | **Bài học single page** | 1 chủ đề = 1 trang, cấu trúc cố định 8 phần (xem `03-CONTENT-SPEC.md`) |
| F4 | **Quiz cuối bài** | 3–5 câu, chấm ngay, giải thích từng đáp án |
| F5 | **Thi thử (Exam mode)** | 60 câu, tính giờ, không xem đáp án đến khi nộp, điểm 100–1000. **Mở khóa mềm sau khi học ≥ 80% bài** |
| F6 | **Luyện tập (Practice mode)** | Chọn domain, xem giải thích ngay sau mỗi câu |
| F7 | **Kết quả & phân tích** | Điểm tổng, điểm theo domain, danh sách câu sai → link về bài học |
| F8 | **Tiến độ** | Lưu local: bài đã học, quiz, lịch sử thi |
| F9 | **Glossary** | Thuật ngữ EN↔VN, tìm kiếm |
| F10 | **Dark/Light mode, responsive** | Dùng tốt trên điện thoại |
| F10b | **PWA cho iPhone & Android** | Cài lên màn hình chính (Safari "Thêm vào MH chính" / Chrome "Cài đặt ứng dụng"), chạy toàn màn hình, học offline các bài đã mở. Không cần App Store/Google Play |

### 4.2 Phase 2
| ID | Tính năng |
|---|---|
| F11 | **AI Tutor** — hỏi Claude về câu hỏi vừa làm (qua API route server-side, không lộ API key) |
| F12 | Ôn tập lặp lại ngắt quãng (spaced repetition) cho câu sai |
| F13 | Đăng nhập + đồng bộ tiến độ (Supabase/Postgres) |
| F14 | Tìm kiếm toàn văn trong bài học |

---

## 5. Thiết kế UX

### 5.1 Sơ đồ màn hình

```
/[locale]
 ├─ /                      Trang chủ: CTA chính "Bắt đầu / Tiếp tục học"; Thi thử hiển thị trạng thái khóa/mở
 ├─ /learn                 Lộ trình: 5 domain (thẻ), % hoàn thành
 │   └─ /learn/[domain]    Danh sách bài của domain
 │       └─ /learn/[domain]/[lesson]   ★ BÀI HỌC SINGLE PAGE
 ├─ /practice              Chọn domain/số câu → luyện tập
 ├─ /exam                  Chọn đề → luật thi → bắt đầu
 │   ├─ /exam/[examId]/take      Làm bài (timer, điều hướng câu, đánh dấu)
 │   └─ /exam/[examId]/result    Kết quả + phân tích theo domain
 ├─ /progress              Dashboard tiến độ
 └─ /glossary              Thuật ngữ
```

### 5.2 Wireframe — Bài học single page

```
┌──────────────────────────────────────────────────────────────┐
│ ClaudeCert   Learn  Practice  Exam  Progress     [EN|VN] ☾   │
├──────────────┬───────────────────────────────────────────────┤
│ MỤC LỤC      │ D1 · Agentic Architecture  ⏱ 15 phút          │
│ (sticky)     │ # Vòng lặp Agent và stop_reason               │
│ 1 TL;DR      │ ⚡ TL;DR cho senior (3 dòng)                   │
│ 2 Bài toán   │ 🏗 Bài toán production: TechMart Support Agent │
│ 3 Mô hình    │ 🧠 Mô hình tư duy + sơ đồ kiến trúc           │
│ 4 Quyết định │ ⚖️ Quyết định thiết kế & trade-off (bảng)     │
│ 5 Code       │ 💻 Code production-grade (TS | Python)        │
│ 6 Failure    │ 🔥 Failure modes & vận hành (cost, latency,   │
│ 7 Review     │    security, observability)                   │
│ 8 Mẹo thi    │ ✔️ Checklist review thiết kế                   │
│ 9 Quiz       │ 🧪 Mẹo thi  ✅ Quiz tình huống 4–6 câu          │
│ [✓ Đã học]   │ ← Bài trước          Bài tiếp →               │
└──────────────┴───────────────────────────────────────────────┘
```
Trên mobile: mục lục thu thành nút nổi; code block cuộn ngang trong khung, trang không cuộn ngang.

### 5.3 Wireframe — Làm bài thi

```
┌──────────────────────────────────────────────────────────┐
│ Đề 1 · Câu 12/60              ⏱ 01:12:40     [Nộp bài]   │
├──────────────────────────────────────────────────────────┤
│ Tình huống: Team TechMart vận hành agent hỗ trợ khách... │
│ Câu hỏi: Cách nào đảm bảo ... ?                          │
│  ○ A ...   ○ B ...   ○ C ...   ○ D ...                   │
│ [⚑ Đánh dấu xem lại]        [← Trước]  [Sau →]           │
├──────────────────────────────────────────────────────────┤
│ Bảng câu: ①②③…⑫… (đã làm / chưa / đánh dấu)              │
└──────────────────────────────────────────────────────────┘
```
- Đổi ngôn ngữ giữa giờ thi: **được phép**, giữ nguyên đáp án đã chọn (câu hỏi có ID chung cho 2 ngôn ngữ).
- Thoát/reload: bài thi đang làm được khôi phục từ local storage.

### 5.4 Nguyên tắc thiết kế giao diện
- Tối giản, đọc lâu không mỏi: font nội dung 16–18px, dòng ≤ 75 ký tự.
- Màu nhấn ấm (terracotta/cam đất) + nền trung tính; **không dùng logo/thương hiệu Anthropic** để tránh gây hiểu nhầm là sản phẩm chính thức. Footer ghi rõ: *"Tài liệu ôn tập không chính thức."*
- Tiếp cận (a11y): WCAG 2.1 AA, điều hướng bàn phím đầy đủ trong bài thi (phím 1–4 chọn đáp án, ←/→ chuyển câu).

---

## 6. Yêu cầu phi chức năng

| Hạng mục | Yêu cầu |
|---|---|
| Hiệu năng | Trang bài học tĩnh (SSG), LCP < 2s trên 4G |
| SEO | Mỗi bài có metadata 2 ngôn ngữ, `hreflang` |
| Bảo mật | API key Claude (phase 2) chỉ ở server; rate limit route AI Tutor |
| Chất lượng nội dung | Mỗi bài/câu hỏi có `sources[]` trỏ docs chính thức + `reviewedAt` |
| Kiểm thử | Unit test engine chấm điểm; test schema nội dung; E2E luồng thi |
| Bảo trì | Thêm bài mới = thêm 2 file MDX + khai báo metadata, không sửa code |

---

## 7. Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Nội dung lệch khi Anthropic cập nhật kỳ thi/API | `exam-blueprint.json` + trường `reviewedAt`; checklist rà soát mỗi quý |
| Bản VN và EN lệch nhau | Script kiểm tra mỗi bài/câu có đủ 2 bản và cùng số câu/đáp án |
| Câu hỏi quá dễ so với đề thật | Bắt buộc dạng tình huống, 4 phương án đều "có vẻ hợp lý", giải thích vì sao sai |
| Vi phạm bản quyền | Không chép đề/khóa học; chỉ trích dẫn ngắn + link nguồn |
