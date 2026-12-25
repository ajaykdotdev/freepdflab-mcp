import { readFile, writeFile } from 'node:fs/promises';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { EXAMS, SITE, getExam } from './exams.js';
import { checkPhoto } from './lib/checkPhoto.js';
import { compressPdfToKb } from './lib/compressPdf.js';
import { assertFile, kb, outputPath, resolvePath } from './lib/files.js';
import { imagesToPdf } from './lib/imagesToPdf.js';
import { resizeToKb } from './lib/resize.js';

const server = new McpServer({ name: 'freepdflab', version: '0.1.2' });

const text = (body: string) => ({ content: [{ type: 'text' as const, text: body }] });
const fail = (message: string) => ({ ...text(message), isError: true });
const footer = (path: string) => `\n\nMade with FreePDFLab — free online version: ${SITE}${path}`;
const run = async <T>(fn: () => Promise<T>) => {
  try {
    return await fn();
  } catch (e) {
    return fail(e instanceof Error ? e.message : String(e));
  }
};

const EXAM_SLUGS = EXAMS.map((e) => e.slug) as [string, ...string[]];

server.registerTool(
  'list_exams',
  {
    title: 'List supported exams',
    description: 'Lists the Indian exams FreePDFLab has photo/signature upload specs for (SSC, IBPS, SBI, UPSC, NEET, CTET, BPSC, RRB, UP Police and more), with the documents each one needs.',
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async () =>
    text(
      EXAMS.map((e) => `- ${e.slug}: ${e.name} — ${e.fullName}. Uploads: ${e.presets.map((p) => p.id).join(', ')}${e.livePhoto ? ' (photo is captured live in the form)' : ''}`).join('\n') +
        footer('/exam'),
    ),
);

server.registerTool(
  'get_exam_specs',
  {
    title: 'Get exam upload specs',
    description: 'Returns the photo, signature, thumb and declaration size rules (KB range, pixels, format, notes) for one exam, plus when they were last verified and the official site.',
    inputSchema: { exam: z.enum(EXAM_SLUGS).describe('Exam slug from list_exams, e.g. "ssc-cgl", "ibps-po", "neet"') },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async ({ exam }) => {
    const config = getExam(exam);
    if (!config) return fail(`Unknown exam "${exam}". Call list_exams for the supported ones.`);
    const rows = config.presets.map((p) => `- ${p.id} (${p.label}): ${p.minKb}–${p.maxKb} KB, ${p.width && p.height ? `${p.width}×${p.height} px` : 'pixels not fixed'}, JPG. ${p.note}`);
    return text(
      [
        `${config.name} — ${config.fullName}`,
        config.livePhoto ? 'Photo: captured live in the application form (no upload).' : null,
        ...rows,
        config.caution ? `Caution: ${config.caution}` : null,
        `Last verified ${config.lastVerified}. Always confirm with the official notice: ${config.officialSite.url}`,
      ].filter(Boolean).join('\n') + footer(`/exam/${config.slug}`),
    );
  },
);

server.registerTool(
  'resize_exam_document',
  {
    title: 'Resize photo or signature for an exam',
    description: "Resizes an image to an exam's exact KB range and pixel size (centre-cropped, JPG) and saves it next to the original. Use get_exam_specs to see which documents an exam needs. Runs locally; the file never leaves this computer.",
    inputSchema: {
      exam: z.enum(EXAM_SLUGS).describe('Exam slug, e.g. "ssc-cgl"'),
      document: z.string().describe('Document id from get_exam_specs: usually "photo", "signature", "thumb" or "declaration"'),
      input_path: z.string().describe('Path to the source image (JPG, PNG, WebP or HEIC)'),
      output_path: z.string().optional().describe('Where to save the JPG. Defaults to <input>-<exam>-<document>.jpg'),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  async ({ exam, document, input_path, output_path }) =>
    run(async () => {
      const config = getExam(exam);
      if (!config) return fail(`Unknown exam "${exam}".`);
      const preset = config.presets.find((p) => p.id === document);
      if (!preset) return fail(`${config.name} has no "${document}" upload. It needs: ${config.presets.map((p) => p.id).join(', ')}.${config.livePhoto && document === 'photo' ? ' The photo is captured live in the form.' : ''}`);
      const input = resolvePath(input_path);
      await assertFile(input);
      const result = await resizeToKb(await readFile(input), preset);
      const out = outputPath(input, `${exam}-${document}`, '.jpg', output_path);
      await writeFile(out, result.data);
      return text(
        `Saved ${out}\n${kb(result.data.length)} · ${result.width}×${result.height} px · JPG — inside the ${config.name} ${preset.label} limit of ${preset.minKb}–${preset.maxKb} KB.` +
          (result.padded ? '\nThe image was small, so the file was padded up to the minimum size (the picture itself is unchanged).' : '') +
          `\nNote: ${preset.note}` +
          footer(`/exam/${config.slug}`),
      );
    }),
);

server.registerTool(
  'compress_pdf_to_kb',
  {
    title: 'Compress PDF to a size limit',
    description: 'Compresses a PDF to at most the given size in KB (e.g. 100, 200, 500) for online form uploads by re-encoding its images; text stays sharp and selectable. Saves a new file next to the original. Runs locally.',
    inputSchema: {
      input_path: z.string().describe('Path to the PDF'),
      target_kb: z.number().int().min(20).max(20000).describe('Maximum size in KB, e.g. 200'),
      output_path: z.string().optional().describe('Where to save. Defaults to <input>-<target>kb.pdf'),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  async ({ input_path, target_kb, output_path }) =>
    run(async () => {
      const input = resolvePath(input_path);
      await assertFile(input);
      const original = await readFile(input);
      const result = await compressPdfToKb(new Uint8Array(original), target_kb);
      const out = outputPath(input, `${target_kb}kb`, '.pdf', output_path);
      await writeFile(out, result.data);
      const summary = `${kb(original.length)} → ${kb(result.data.length)}`;
      if (!result.fits) {
        return text(
          `Saved the smallest version at ${out} (${summary}) — still above ${target_kb} KB.` +
            (result.imageCount === 0 ? ' This PDF has no images to compress (mostly text or vector content).' : ' Remove pages you do not need, split the file, or check if the form allows a larger size.') +
            footer('/tool/pdf-compress'),
        );
      }
      return text(`Saved ${out}\n${summary} — under ${target_kb} KB.` + footer(`/tool/compress-pdf-to-${[100, 200, 500].includes(target_kb) ? `${target_kb}kb` : '200kb'}`));
    }),
);

server.registerTool(
  'images_to_pdf',
  {
    title: 'Combine images into one PDF',
    description: 'Combines photos or scans (JPG, PNG, WebP, HEIC) into a single PDF, one image per page, in the order given — e.g. Aadhaar front and back, marksheets, certificates. Runs locally.',
    inputSchema: {
      input_paths: z.array(z.string()).min(1).max(100).describe('Image paths in page order'),
      output_path: z.string().optional().describe('Where to save. Defaults to <first-image>-combined.pdf'),
      page_size: z.enum(['fit', 'a4']).default('a4').describe('"a4" to print-ready A4 pages, "fit" to keep each image size'),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  async ({ input_paths, output_path, page_size }) =>
    run(async () => {
      const inputs = input_paths.map(resolvePath);
      for (const p of inputs) await assertFile(p);
      const pdf = await imagesToPdf(await Promise.all(inputs.map((p) => readFile(p))), page_size);
      const out = outputPath(inputs[0], 'combined', '.pdf', output_path);
      await writeFile(out, pdf);
      return text(`Saved ${out}\n${inputs.length} page${inputs.length > 1 ? 's' : ''} · ${kb(pdf.length)}. Use compress_pdf_to_kb if a form needs it smaller.` + footer('/tool/jpg-to-pdf'));
    }),
);

server.registerTool(
  'check_photo',
  {
    title: 'Check an exam photo',
    description: 'Checks a photo for common exam/passport rejection reasons: background not plain white, blur, poor lighting and landscape shape. Face checks (size, centring, eyes) and the one-click white background run in the free web Photo Checker. Runs locally.',
    inputSchema: { input_path: z.string().describe('Path to the photo') },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async ({ input_path }) =>
    run(async () => {
      const input = resolvePath(input_path);
      await assertFile(input);
      const { checks, width, height } = await checkPhoto(await readFile(input));
      const icon = { pass: '✓', warn: '⚠', fail: '✗' } as const;
      const failed = checks.filter((c) => c.status === 'fail').length;
      return text(
        [`${width}×${height} px — ${failed ? `${failed} problem${failed > 1 ? 's' : ''} to fix` : 'no blocking problems found'}`, ...checks.map((c) => `${icon[c.status]} ${c.label} — ${c.detail}`)].join('\n') +
          '\nFor face checks and a one-click white background, open the web Photo Checker (runs on your device).' +
          footer('/tool/photo-checker'),
      );
    }),
);

await server.connect(new StdioServerTransport());
