// Synced from the FreePDFLab website's exam presets — edit there, then re-sync.
import type { ToolFAQItem } from '../stubs/ToolFAQ.js';

export interface ExamDocPreset {
  id: string;
  label: string;
  /** Upload limits in KB. The resizer aims just under `maxKb` and never below `minKb`. */
  minKb: number;
  maxKb: number;
  /** Exact output pixels when the notice fixes them; otherwise the aspect is kept. */
  width?: number;
  height?: number;
  note: string;
}

export interface ExamConfig {
  slug: string;
  name: string;
  fullName: string;
  /** Exams whose portal now takes the photo live by webcam — upload presets cover signature/docs only. */
  livePhoto: boolean;
  presets: ExamDocPreset[];
  pdfLimitKb?: number;
  officialSite: { label: string; url: string };
  /** ISO date the specs were last checked against public sources. Re-check every exam cycle. */
  lastVerified: string;
  caution?: string;
  seo: { title: string; description: string; h1: string; intro: string; keywords: string[] };
  faqs: ToolFAQItem[];
}

const SIGNATURE_140x60: ExamDocPreset = {
  id: 'signature', label: 'Signature', minKb: 10, maxKb: 20, width: 140, height: 60,
  note: 'Black ink on white paper, not in capital letters.',
};

const BANK_PRESETS: ExamDocPreset[] = [
  { id: 'photo', label: 'Photo', minKb: 20, maxKb: 50, width: 200, height: 230, note: 'Recent colour passport photo (about 4.5 × 3.5 cm), light background.' },
  SIGNATURE_140x60,
  { id: 'thumb', label: 'Left thumb impression', minKb: 20, maxKb: 50, width: 240, height: 240, note: 'Black or blue ink on white paper. Use the right thumb only if the left is not available.' },
  { id: 'declaration', label: 'Handwritten declaration', minKb: 50, maxKb: 100, width: 800, height: 400, note: 'Copy the text from the notification in your own handwriting, in English, black ink, not in capital letters.' },
];

export const EXAMS: ExamConfig[] = [
  {
    slug: 'bpsc',
    name: 'BPSC',
    fullName: 'Bihar Public Service Commission (TRE, CCE)',
    livePhoto: true,
    presets: [
      { id: 'signature', label: 'Signature', minKb: 5, maxKb: 20, note: 'JPG under 20 KB. Sign in black ink on white paper.' },
      { id: 'photo', label: 'Photo (if upload is asked)', minKb: 20, maxKb: 50, width: 200, height: 230, note: 'Recent BPSC forms capture the photo live — use this only if your form asks for an upload.' },
    ],
    pdfLimitKb: 200,
    officialSite: { label: 'bpsc.bihar.gov.in', url: 'https://bpsc.bihar.gov.in' },
    lastVerified: '2026-11-28',
    caution: 'Sources disagree on BPSC signature dimensions and recent portals capture the photo by webcam. Check the advertisement for your exam before uploading.',
    seo: {
      title: 'BPSC Photo & Signature Size 2026 — Resize to KB Free',
      description: 'BPSC signature size (under 20 KB JPG), photo rules and document PDF limits for TRE and CCE 2026. Resize and compress free in seconds.',
      h1: 'BPSC Photo & Signature Resizer 2026',
      intro: 'Get your BPSC TRE or CCE signature under 20 KB and your documents under the upload limit — free, no sign-up.',
      keywords: ['bpsc photo size', 'bpsc signature size', 'bpsc photo resize', 'bpsc signature resize 20kb', 'bpsc tre photo size', 'bpsc document compress', 'bpsc online form photo size kb'],
    },
    faqs: [
      { question: 'What is the BPSC signature size?', answer: 'Recent BPSC forms ask for a JPG signature under 20 KB. Sign in black ink on white paper, scan or photograph it, and resize it here.' },
      { question: 'Do I need to upload a photo for BPSC?', answer: 'Recent BPSC portals capture your photo live with a webcam or phone camera. If your form still asks for an upload, use the photo preset (20–50 KB).' },
      { question: 'How do I compress BPSC certificates to the upload limit?', answer: 'Use Compress PDF to 200KB, or set an exact size in Compress PDF if your form allows a different limit.' },
    ],
  },
  {
    slug: 'ssc-cgl',
    name: 'SSC CGL',
    fullName: 'SSC Combined Graduate Level (CGL)',
    livePhoto: true,
    presets: [
      { id: 'signature', label: 'Signature', minKb: 10, maxKb: 20, note: 'JPG/JPEG, 10–20 KB, black ink on white paper.' },
    ],
    officialSite: { label: 'ssc.gov.in', url: 'https://ssc.gov.in' },
    lastVerified: '2026-11-28',
    caution: 'SSC captures your photo live in the form, so no photo upload is needed. Sources disagree on signature pixel size — keep 10–20 KB, which is what the form checks.',
    seo: {
      title: 'SSC CGL Signature Size 2026 — Resize to 10–20 KB Free',
      description: 'SSC CGL 2026 signature size is 10–20 KB JPG and the photo is captured live. Resize your SSC CGL signature to the right KB free.',
      h1: 'SSC CGL Signature Resizer (10–20 KB) 2026',
      intro: 'Resize your SSC CGL signature to 10–20 KB in seconds. The photo is taken live in the SSC form, so you only need the signature file.',
      keywords: ['ssc cgl signature size', 'ssc cgl signature size kb', 'ssc cgl signature resize 20kb', 'ssc cgl photo size 2026', 'ssc cgl live photo', 'ssc signature 10kb to 20kb'],
    },
    faqs: [
      { question: 'What is the SSC CGL signature size?', answer: 'The signature must be a JPG/JPEG file between 10 KB and 20 KB. Sign in black ink on white paper and resize it here.' },
      { question: 'Do I need to upload a photo for SSC CGL 2026?', answer: 'No. The SSC application captures a live photo through your webcam or phone camera. Sit in good light against a plain background without glasses or a cap.' },
      { question: 'My signature is under 10 KB — will it be rejected?', answer: 'Yes, files below the minimum are rejected too. This tool keeps the file between 10 and 20 KB.' },
    ],
  },
  {
    slug: 'ssc-chsl',
    name: 'SSC CHSL',
    fullName: 'SSC Combined Higher Secondary Level (LDC, JSA, DEO)',
    livePhoto: true,
    presets: [
      { id: 'signature', label: 'Signature', minKb: 10, maxKb: 20, note: 'JPG/JPEG, 10–20 KB, about 6 × 2 cm. Black ink on white paper, in running hand.' },
    ],
    officialSite: { label: 'ssc.gov.in', url: 'https://ssc.gov.in' },
    lastVerified: '2026-12-24',
    caution: 'SSC CHSL captures your photo live in the application module — do not photograph a printed or saved photo. Older guides list 4 × 2 cm for the signature; the 2026 notice is cited as about 6 × 2 cm. The form checks the 10–20 KB size.',
    seo: {
      title: 'SSC CHSL Signature Size 2026 — Resize to 10–20 KB Free',
      description: 'SSC CHSL 2026 signature is 10–20 KB JPG (about 6 × 2 cm) and the photo is captured live. Resize your CHSL signature free in seconds.',
      h1: 'SSC CHSL Signature Resizer (10–20 KB) 2026',
      intro: 'Resize your SSC CHSL signature to 10–20 KB for the LDC, JSA and DEO application. The photo is taken live, so the signature is the only image you upload.',
      keywords: ['ssc chsl signature size', 'ssc chsl photo size', 'ssc chsl signature resize', 'ssc chsl signature 10kb to 20kb', 'ssc chsl photo size 2026', 'ssc chsl live photo'],
    },
    faqs: [
      { question: 'What is the SSC CHSL signature size?', answer: 'A JPG/JPEG file between 10 KB and 20 KB, about 6 cm wide and 2 cm high. Sign in black ink on white paper and resize it here.' },
      { question: 'Do I need to upload a photo for SSC CHSL 2026?', answer: 'No. The application module takes your photo live with the webcam or phone camera. Use a plain, well-lit background with no cap, mask or dark glasses.' },
      { question: 'Can I use the same signature as for SSC CGL?', answer: 'Yes — both forms check a 10–20 KB JPG signature, so one correctly resized file works for both.' },
    ],
  },
  {
    slug: 'ssc-mts',
    name: 'SSC MTS',
    fullName: 'SSC Multi-Tasking Staff and Havaldar (CBIC & CBN)',
    livePhoto: true,
    presets: [
      { id: 'signature', label: 'Signature', minKb: 10, maxKb: 20, note: 'JPG/JPEG, 10–20 KB. Black ink on white paper, in running hand — not in capital letters.' },
    ],
    officialSite: { label: 'ssc.gov.in', url: 'https://ssc.gov.in' },
    lastVerified: '2026-12-24',
    caution: 'SSC MTS takes your photo live through the webcam or the official app (by QR code). Signature dimensions differ between sources (4 × 2 cm, 6 × 2 cm or 140 × 60 px); keep 10–20 KB and check the notice on ssc.gov.in.',
    seo: {
      title: 'SSC MTS Signature Size 2026 — Resize to 10–20 KB Free',
      description: 'SSC MTS and Havaldar 2026 signature is 10–20 KB JPG and the photo is captured live. Resize your SSC MTS signature to the right size free.',
      h1: 'SSC MTS Signature Resizer (10–20 KB) 2026',
      intro: 'Resize your SSC MTS or Havaldar signature to 10–20 KB in seconds. The photo is captured live, so you only upload the signature.',
      keywords: ['ssc mts signature size', 'ssc mts photo size', 'ssc mts signature resize', 'ssc mts signature 10kb to 20kb', 'ssc havaldar signature size', 'ssc mts photo size 2026'],
    },
    faqs: [
      { question: 'What is the SSC MTS signature size?', answer: 'A JPG/JPEG file between 10 KB and 20 KB, signed in black ink on white paper.' },
      { question: 'Is a photo upload needed for SSC MTS 2026?', answer: 'No. The photo is captured live with your webcam or through the official app after scanning a QR code. A plain background and good light help it pass.' },
      { question: 'Why does the form say my signature is invalid?', answer: 'Usually the file is outside 10–20 KB, or the signature is too small or blurred. Sign larger on plain paper, take a clear photo and resize it here.' },
    ],
  },
  {
    slug: 'ssc-gd',
    name: 'SSC GD',
    fullName: 'SSC GD Constable (BSF, CISF, CRPF, ITBP, SSB, Assam Rifles)',
    livePhoto: true,
    presets: [
      { id: 'signature', label: 'Signature', minKb: 10, maxKb: 20, note: 'JPG/JPEG, 10–20 KB. Sign clearly in black ink on white paper — tiny or blurred signatures are rejected.' },
    ],
    officialSite: { label: 'ssc.gov.in', url: 'https://ssc.gov.in' },
    lastVerified: '2026-11-28',
    caution: 'SSC GD captures your photo live through a webcam or the mySSC app — never upload an old photo or a photo of a photo. Sources disagree on signature dimensions (about 6 × 2 cm or 4 × 2 cm); the form checks the 10–20 KB size.',
    seo: {
      title: 'SSC GD Signature Size 2026 — Resize to 10–20 KB Free',
      description: 'SSC GD Constable 2026 signature is 10–20 KB JPG and the photo is captured live. Resize your SSC GD signature to the right size free, in seconds.',
      h1: 'SSC GD Signature Resizer (10–20 KB) 2026',
      intro: 'Resize your SSC GD Constable signature to 10–20 KB in seconds. The photo is taken live in the form, so the signature is the only image you upload.',
      keywords: ['ssc gd signature size', 'ssc gd photo size', 'ssc gd signature resize', 'ssc gd signature 10kb to 20kb', 'ssc gd constable photo size 2026', 'ssc gd live photo'],
    },
    faqs: [
      { question: 'What is the SSC GD signature size?', answer: 'A JPG/JPEG file between 10 KB and 20 KB. Sign in black ink on white paper, take a clear photo and resize it here.' },
      { question: 'Do I upload a photo for SSC GD 2026?', answer: 'No. The photo is captured live with your webcam or the mySSC app. Remove caps, masks and glasses, keep your ears visible and use a plain background.' },
      { question: 'Why was my SSC GD signature rejected?', answer: 'Common reasons are a file outside 10–20 KB, a blurred or very small signature, or a signature in capital letters. Sign larger and clearer, then resize again.' },
    ],
  },
  {
    slug: 'rrb-ntpc',
    name: 'RRB NTPC',
    fullName: 'Railway RRB NTPC (Graduate and Undergraduate posts)',
    livePhoto: true,
    presets: [
      { id: 'signature', label: 'Signature', minKb: 30, maxKb: 49, note: 'JPG/JPEG, 30–49 KB, at least 140 × 60 px. Black ink on white paper.' },
    ],
    pdfLimitKb: 500,
    officialSite: { label: 'rrbapply.gov.in', url: 'https://www.rrbapply.gov.in' },
    lastVerified: '2026-11-28',
    caution: 'RRB NTPC captures your photo live in the application. Older notices used a 30–70 KB signature band and sites disagree on exact pixels — check your CEN notice before uploading.',
    seo: {
      title: 'RRB NTPC Signature Size 2026 — Resize to 30–49 KB Free',
      description: 'RRB NTPC 2026 signature must be 30–49 KB JPG, at least 140×60 px; the photo is captured live. Resize your RRB NTPC signature free in seconds.',
      h1: 'RRB NTPC Signature Resizer (30–49 KB) 2026',
      intro: 'Resize your RRB NTPC signature to 30–49 KB for the railway application. The photo is captured live, so you only upload the signature.',
      keywords: ['rrb ntpc signature size', 'rrb ntpc photo size', 'rrb ntpc signature resize', 'rrb ntpc signature 30kb to 49kb', 'railway form signature size', 'rrb ntpc photo size 2026'],
    },
    faqs: [
      { question: 'What is the RRB NTPC signature size?', answer: 'A JPG/JPEG file between 30 KB and 49 KB, at least 140 × 60 pixels. Files of 50 KB or more are rejected.' },
      { question: 'Do I upload a photo for RRB NTPC 2026?', answer: 'No. The RRB application captures your photo live through your device camera. Sit in good light against a plain background.' },
      { question: 'My signature is only 15 KB — is that a problem?', answer: 'Yes. RRB NTPC rejects files below 30 KB too. This tool keeps your signature inside the 30–49 KB range.' },
    ],
  },
  {
    slug: 'ibps-po',
    name: 'IBPS PO / Clerk',
    fullName: 'IBPS PO, Clerk, RRB and SO (also used by many bank exams)',
    livePhoto: false,
    presets: [
      { id: 'photo', label: 'Photo', minKb: 20, maxKb: 50, width: 200, height: 230, note: 'Recent colour photo, light background.' },
      SIGNATURE_140x60,
      { id: 'thumb', label: 'Left thumb impression', minKb: 20, maxKb: 50, width: 240, height: 240, note: 'Blue or black ink on white paper.' },
      { id: 'declaration', label: 'Handwritten declaration', minKb: 50, maxKb: 100, width: 800, height: 400, note: 'Written in English, black ink, not in capital letters.' },
    ],
    officialSite: { label: 'ibps.in', url: 'https://www.ibps.in' },
    lastVerified: '2026-11-28',
    caution: 'Some sources list the thumb impression at 10–20 KB instead of 20–50 KB. Follow the size shown in your notification.',
    seo: {
      title: 'IBPS PO Photo, Signature, Thumb & Declaration Size 2026',
      description: 'IBPS PO & Clerk 2026 sizes: photo 20–50 KB (200×230), signature 10–20 KB (140×60), thumb 240×240, declaration 50–100 KB. Resize all four free.',
      h1: 'IBPS Photo, Signature & Declaration Resizer 2026',
      intro: 'Resize all four IBPS uploads — photo, signature, left thumb and handwritten declaration — to the exact pixels and KB in one place.',
      keywords: ['ibps po photo size', 'ibps signature size', 'ibps thumb impression size', 'ibps handwritten declaration size', 'ibps clerk photo resize', 'ibps photo 20kb to 50kb', 'bank exam photo size'],
    },
    faqs: [
      { question: 'What is the IBPS PO photo size?', answer: 'About 200 × 230 pixels, JPG, between 20 KB and 50 KB.' },
      { question: 'What is the IBPS signature size?', answer: '140 × 60 pixels, JPG, 10–20 KB, signed in black ink on white paper and not in capital letters.' },
      { question: 'What size is the IBPS handwritten declaration?', answer: '800 × 400 pixels, JPG, 50–100 KB, written in English in your own handwriting with black ink.' },
    ],
  },
  {
    slug: 'sbi-po',
    name: 'SBI PO',
    fullName: 'State Bank of India Probationary Officer',
    livePhoto: false,
    presets: BANK_PRESETS,
    officialSite: { label: 'sbi.co.in/careers', url: 'https://sbi.co.in/web/careers' },
    lastVerified: '2026-12-24',
    caution: 'SBI marks the pixel sizes as "preferred" — the KB ranges are what the form enforces. Copy the declaration text word for word from your SBI PO notification.',
    seo: {
      title: 'SBI PO Photo, Signature, Thumb & Declaration Size 2026',
      description: 'SBI PO 2026 sizes: photo 20–50 KB (200×230), signature 10–20 KB (140×60), thumb 20–50 KB (240×240), declaration 50–100 KB (800×400). Resize free.',
      h1: 'SBI PO Photo, Signature & Declaration Resizer 2026',
      intro: 'Resize all four SBI PO uploads — photo, signature, left thumb impression and handwritten declaration — to the exact KB and pixels.',
      keywords: ['sbi po photo size', 'sbi po signature size', 'sbi po thumb impression size', 'sbi po handwritten declaration size', 'sbi po photo resize', 'sbi po 2026 documents'],
    },
    faqs: [
      { question: 'What is the SBI PO photo size?', answer: '200 × 230 pixels (preferred), JPG, 20–50 KB — a recent passport-size colour photo.' },
      { question: 'What size is the SBI PO handwritten declaration?', answer: '800 × 400 pixels at 200 DPI (about 10 × 5 cm), JPG, 50–100 KB. Copy the exact text from the notification in your own handwriting.' },
      { question: 'Can I use my right thumb for SBI PO?', answer: 'Only if the left thumb is not available. Use black or blue ink on white paper.' },
    ],
  },
  {
    slug: 'sbi-clerk',
    name: 'SBI Clerk',
    fullName: 'SBI Junior Associate (Customer Support & Sales)',
    livePhoto: false,
    presets: BANK_PRESETS,
    officialSite: { label: 'sbi.co.in/careers', url: 'https://sbi.co.in/web/careers' },
    lastVerified: '2026-12-24',
    caution: 'One source lists a 240 × 320 photo and 160 × 60 signature for SBI Clerk; most give 200 × 230 and 140 × 60. The KB ranges match everywhere — follow your notification if it differs.',
    seo: {
      title: 'SBI Clerk Photo, Signature & Declaration Size 2026 — Resize',
      description: 'SBI Clerk (Junior Associate) 2026: photo 20–50 KB, signature 10–20 KB, left thumb 20–50 KB, handwritten declaration 50–100 KB. Resize all four free.',
      h1: 'SBI Clerk Photo, Signature & Declaration Resizer 2026',
      intro: 'Get your SBI Junior Associate photo, signature, thumb impression and handwritten declaration to the right size for the online form.',
      keywords: ['sbi clerk photo size', 'sbi clerk signature size', 'sbi clerk handwritten declaration size', 'sbi junior associate photo size', 'sbi clerk thumb impression size', 'sbi clerk photo resize'],
    },
    faqs: [
      { question: 'What is the SBI Clerk signature size?', answer: '140 × 60 pixels (preferred), JPG, 10–20 KB, signed in black ink on white paper and not in capital letters.' },
      { question: 'What is the SBI Clerk handwritten declaration size?', answer: '800 × 400 pixels, JPG, 50–100 KB, written in English in black ink on white paper.' },
      { question: 'Are SBI Clerk and IBPS Clerk sizes the same?', answer: 'Yes, the four uploads use the same KB ranges and preferred pixels, so files resized for one usually work for the other.' },
    ],
  },
  {
    slug: 'upsc',
    name: 'UPSC',
    fullName: 'UPSC Civil Services, NDA, CDS and other UPSC exams',
    livePhoto: false,
    presets: [
      { id: 'photo', label: 'Photo', minKb: 20, maxKb: 200, note: 'JPG, recent photo with a plain white background.' },
      { id: 'signature', label: 'Signature', minKb: 20, maxKb: 100, width: 500, height: 200, note: 'Black ink; check whether your form asks for the signature three times on one image.' },
    ],
    pdfLimitKb: 500,
    officialSite: { label: 'upsconline.nic.in', url: 'https://upsconline.nic.in' },
    lastVerified: '2026-11-28',
    caution: 'UPSC changed its photo and signature rules recently. Read the "Instructions for uploading documents" on upsconline.nic.in for your exam.',
    seo: {
      title: 'UPSC Photo & Signature Size 2026 — Resize to KB Free',
      description: 'UPSC 2026 photo is 20–200 KB JPG and signature 20–100 KB. Resize your UPSC CSE, NDA or CDS photo and signature to the right size free.',
      h1: 'UPSC Photo & Signature Resizer 2026',
      intro: 'Resize your UPSC photo to 20–200 KB and signature to 20–100 KB for CSE, NDA, CDS and other UPSC exams.',
      keywords: ['upsc photo size', 'upsc signature size', 'upsc photo resize', 'upsc cse photo size kb', 'upsc nda photo size', 'upsc signature 20kb to 100kb'],
    },
    faqs: [
      { question: 'What is the UPSC photo size?', answer: 'A JPG between 20 KB and 200 KB with a plain white background.' },
      { question: 'What is the UPSC signature size?', answer: 'A JPG between 20 KB and 100 KB, signed in black ink. Some UPSC forms ask for three signatures on one image — check your instructions.' },
      { question: 'Why was my UPSC photo rejected?', answer: 'Common reasons are a file outside the KB range, an old photo, a coloured background or a face that is too small. Use a recent, clear, front-facing photo.' },
    ],
  },
  {
    slug: 'ctet',
    name: 'CTET',
    fullName: 'CBSE Central Teacher Eligibility Test',
    livePhoto: false,
    presets: [
      { id: 'photo', label: 'Photo', minKb: 10, maxKb: 100, width: 413, height: 531, note: 'Passport photo 3.5 × 4.5 cm, JPG only (PNG is not accepted), face clearly visible.' },
      { id: 'signature', label: 'Signature', minKb: 4, maxKb: 30, width: 413, height: 177, note: '3.5 × 1.5 cm, JPG only, black ink on white paper.' },
    ],
    officialSite: { label: 'ctet.nic.in', url: 'https://ctet.nic.in' },
    lastVerified: '2026-12-24',
    caution: 'CTET guides disagree on KB limits (photo 10–100 or 10–200 KB; signature 3–30 or 4–30 KB). These presets fit every listed range — confirm in the information bulletin on ctet.nic.in.',
    seo: {
      title: 'CTET Photo & Signature Size 2026 — Resize to KB Free',
      description: 'CTET 2026 photo is 3.5×4.5 cm JPG and signature 3.5×1.5 cm JPG. Resize your CTET photo (10–100 KB) and signature (4–30 KB) free.',
      h1: 'CTET Photo & Signature Resizer 2026',
      intro: 'Resize your CTET photo and signature to the CBSE size limits — 3.5 × 4.5 cm photo and 3.5 × 1.5 cm signature, JPG only.',
      keywords: ['ctet photo size', 'ctet signature size', 'ctet photo resize', 'ctet photo size in kb', 'ctet signature size kb', 'ctet 2026 photo size'],
    },
    faqs: [
      { question: 'What is the CTET photo size?', answer: '3.5 × 4.5 cm (about 413 × 531 px at 300 DPI), JPG only. This tool keeps it between 10 and 100 KB, which fits every limit listed for CTET.' },
      { question: 'What is the CTET signature size?', answer: '3.5 × 1.5 cm (about 413 × 177 px), JPG only, between 4 and 30 KB.' },
      { question: 'Can I upload a PNG for CTET?', answer: 'No. CTET accepts JPG/JPEG only. This tool always saves a JPG, even if you upload a PNG.' },
    ],
  },
  {
    slug: 'neet',
    name: 'NEET UG',
    fullName: 'NTA NEET UG (similar rules for JEE Main and CUET)',
    livePhoto: false,
    presets: [
      { id: 'photo', label: 'Passport photo', minKb: 10, maxKb: 200, note: 'JPG, face covering about 80% of the photo, white background.' },
      { id: 'signature', label: 'Signature', minKb: 10, maxKb: 30, width: 350, height: 150, note: 'Black ink on white paper.' },
    ],
    officialSite: { label: 'neet.nta.nic.in', url: 'https://neet.nta.nic.in' },
    lastVerified: '2026-11-28',
    caution: 'Sources list the NEET signature as either 4–30 KB or 10–100 KB. The 10–30 KB preset satisfies both — confirm against the NTA information bulletin.',
    seo: {
      title: 'NEET Photo & Signature Size 2026 — Resize to KB Free',
      description: 'NEET UG 2026 passport photo is 10–200 KB JPG; signature 10–30 KB is safe for every listed range. Resize your NEET photo and signature free.',
      h1: 'NEET UG Photo & Signature Resizer 2026',
      intro: 'Resize your NEET UG passport photo and signature to the NTA limits in seconds — works for JEE Main and CUET too.',
      keywords: ['neet photo size', 'neet signature size', 'neet photo resize', 'neet passport photo size kb', 'nta photo size', 'jee main photo size', 'neet signature resize'],
    },
    faqs: [
      { question: 'What is the NEET UG photo size?', answer: 'A JPG passport photo between 10 KB and 200 KB, with your face covering about 80% of the image on a white background.' },
      { question: 'What is the NEET signature size?', answer: 'Sources disagree (4–30 KB or 10–100 KB), so this tool aims for 10–30 KB, which fits both ranges.' },
      { question: 'Does the same work for JEE Main and CUET?', answer: 'NTA uses similar rules for JEE Main and CUET. Check the information bulletin for your exam and adjust the size if needed.' },
    ],
  },
  {
    slug: 'up-police',
    name: 'UP Police',
    fullName: 'UPPRPB Constable, SI and other UP Police recruitments',
    livePhoto: true,
    presets: [
      { id: 'signature', label: 'Signature', minKb: 5, maxKb: 20, width: 140, height: 60, note: 'Black ink on white paper.' },
      { id: 'photo', label: 'Photo (if upload is asked)', minKb: 20, maxKb: 50, width: 180, height: 225, note: 'Recent UPPRPB forms take the photo live by webcam.' },
    ],
    officialSite: { label: 'uppbpb.gov.in', url: 'https://uppbpb.gov.in' },
    lastVerified: '2026-11-28',
    caution: 'UP Police signature limits differ between sources (5–20 KB, 10–20 KB, 30–50 KB). The preset uses the most recent portal figure — check the advertisement before uploading.',
    seo: {
      title: 'UP Police Photo & Signature Size 2026 — Resize Free',
      description: 'UP Police Constable 2026 signature 140×60 px, 5–20 KB; photo is usually captured live. Resize your UP Police signature and photo free.',
      h1: 'UP Police Photo & Signature Resizer 2026',
      intro: 'Resize your UP Police Constable or SI signature to 140×60 px under 20 KB, and your photo if the form asks for an upload.',
      keywords: ['up police photo size', 'up police signature size', 'up police constable photo resize', 'uppbpb signature size', 'up police form photo size kb'],
    },
    faqs: [
      { question: 'What is the UP Police signature size?', answer: 'The most recent portal figure is 140 × 60 pixels, 5–20 KB JPG. Older advertisements listed other limits, so check yours.' },
      { question: 'Do I need to upload a photo for UP Police?', answer: 'Recent UPPRPB forms capture the photo live by webcam. If your form asks for an upload, use the photo preset.' },
    ],
  },
];

export const EXAM_HUB_PATH = '/exam';
export const examPath = (slug: string) => `${EXAM_HUB_PATH}/${slug}`;
export const getExam = (slug: string) => EXAMS.find((exam) => exam.slug === slug);
