# ClaudeCert Prep

App học và thi thử 4 chứng chỉ Claude cho developer và architect (CCDV-F, CCDV-P, CCAR-F, CCAR-P), song ngữ Việt – Anh. Mỗi chứng chỉ có lộ trình học và đề thi thử riêng; nội dung bám tài liệu chính thức của Anthropic, có ví dụ từ dự án thật. Dùng được trên máy tính, iPhone và Android (PWA – cài lên màn hình chính, học offline các bài đã mở).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # bản production (bật offline/PWA)
```

## Nội dung

| Phần | Số lượng |
|---|---|
| Chứng chỉ (lộ trình + thi thử 60 câu riêng) | 4 |
| Bài học (9 phần, có trade-off, failure modes, code production; dùng chung giữa các chứng chỉ) | 42 bài · 8 nhóm |
| Design Review Lab (mỗi domain 1 lab) | 5 lab |
| Câu hỏi tình huống song ngữ (giải thích cho mọi phương án) | 222 câu |
| Thuật ngữ EN ↔ VN | 39 thuật ngữ |

Hai tính năng:

- **Học / Thi thử** — lộ trình chính D1–D5 (CCAR-F): bài + quiz → lab cuối domain → thi thử (mở khóa khi học ≥ 80%; có luyện tập theo domain) → kết quả gợi ý bài cần ôn.
- **Chứng chỉ** — tính năng riêng: 4 chứng chỉ, mỗi chứng chỉ có lộ trình và đề thi thử riêng. Thiết kế: `docs/05-MULTI-CERT.md`.

## Kiểm tra trước khi phát hành

```bash
npm run validate:content && npm run typecheck && npm run lint && npm test && npm run build
```

Tài liệu thiết kế: [docs/](docs/README.md). Hướng dẫn viết nội dung: [CLAUDE.md](CLAUDE.md).

> Tài liệu ôn tập không chính thức, không liên kết với Anthropic.
