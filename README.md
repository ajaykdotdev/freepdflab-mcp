# FreePDFLab MCP server

Exam-form and PDF tools for AI agents — **Claude Code, Codex, Cursor, Claude Desktop** and any
[MCP](https://modelcontextprotocol.io) client. Ask your agent things like:

> "Resize my signature.jpg for SSC CGL"
> "Compress admit-card.pdf to under 200 KB"
> "Combine aadhaar-front.jpg and aadhaar-back.jpg into one PDF"
> "What photo size does IBPS PO need?"

Everything runs **on your own computer** — files are never uploaded anywhere. Free, no account, no API key.

## Install

**Claude Code**

```bash
claude mcp add freepdflab -- npx -y freepdflab-mcp
```

**Codex**

```bash
codex mcp add freepdflab -- npx -y freepdflab-mcp
```

**Cursor / Claude Desktop / other clients** — add to the MCP config:

```json
{
  "mcpServers": {
    "freepdflab": { "command": "npx", "args": ["-y", "freepdflab-mcp"] }
  }
}
```

Requires Node.js 20 or newer.

> **First run:** `npx` downloads the package and its image library once, which can take longer than
> your app waits — if it shows *Failed to connect* the first time, check again (e.g. `claude mcp list`)
> and it will connect. After that it starts instantly.

## Tools

| Tool | What it does |
|---|---|
| `list_exams` | Exams with upload specs: SSC CGL/CHSL/MTS/GD, IBPS, SBI PO/Clerk, UPSC, NEET, CTET, BPSC, RRB NTPC, UP Police |
| `get_exam_specs` | Photo, signature, thumb and declaration rules for one exam — KB range, pixels, notes, last-verified date, official site |
| `resize_exam_document` | Resizes a photo/signature/thumb/declaration to an exam's exact KB and pixels (JPG) |
| `compress_pdf_to_kb` | Compresses a PDF to at most N KB (e.g. 100, 200, 500) by re-encoding its images; text stays sharp |
| `images_to_pdf` | Combines photos/scans into one PDF in your order (A4 or original size) |
| `check_photo` | Flags common rejection reasons: background not white, blur, lighting, landscape shape |

Output files are saved next to the originals (e.g. `photo-ibps-po-photo.jpg`); originals are never
changed.

Exam specs are the same ones used on [freepdflab.com/exam](https://www.freepdflab.com/exam) and are
re-checked each exam cycle — always confirm with your official notice.

Face checks (face size, centring, eyes open) and the one-click white background need an on-device AI
model and are available free in the browser at
[freepdflab.com/tool/photo-checker](https://www.freepdflab.com/tool/photo-checker).

## Develop

```bash
npm install
npm run build     # bundles to dist/index.js
npm run inspect   # opens the MCP Inspector
```

Exam data in `src/data/exams.ts` is synced from the FreePDFLab website's exam presets, so the
site and the connector always match.
