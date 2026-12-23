import { PDFDocument, PDFName, PDFNumber, PDFRawStream, type PDFDict, type PDFRef } from 'pdf-lib';
import { inflateSync } from 'node:zlib';
import sharp from 'sharp';

/** Image settings from best to smallest; the search keeps the best one that fits. */
const LADDER = [
  { scale: 1, quality: 80 }, { scale: 0.9, quality: 70 }, { scale: 0.8, quality: 62 },
  { scale: 0.7, quality: 55 }, { scale: 0.6, quality: 48 }, { scale: 0.5, quality: 42 },
  { scale: 0.42, quality: 36 }, { scale: 0.35, quality: 30 },
];

interface ImageEntry {
  ref: PDFRef;
  stream: PDFRawStream;
  dict: PDFDict;
  width: number;
  height: number;
  /** Decoded pixels as sharp input: JPEG bytes or raw RGB/gray. */
  source: { kind: 'jpeg'; data: Buffer } | { kind: 'raw'; data: Buffer; channels: 1 | 3 };
}

const num = (dict: PDFDict, key: string) => (dict.get(PDFName.of(key)) as PDFNumber | undefined)?.asNumber();
const name = (dict: PDFDict, key: string) => dict.get(PDFName.of(key))?.toString();

/** Finds images we can safely re-encode: JPEG, or 8-bit Flate RGB/gray without masks or predictors. */
function collectImages(doc: PDFDocument): ImageEntry[] {
  const found: ImageEntry[] = [];
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const dict = obj.dict;
    if (name(dict, 'Subtype') !== '/Image') continue;
    const width = num(dict, 'Width');
    const height = num(dict, 'Height');
    if (!width || !height || dict.has(PDFName.of('SMask')) || dict.has(PDFName.of('Mask'))) continue;
    const filter = name(dict, 'Filter');
    const colour = name(dict, 'ColorSpace');
    const bits = num(dict, 'BitsPerComponent');
    if (filter === '/DCTDecode') {
      found.push({ ref, stream: obj, dict, width, height, source: { kind: 'jpeg', data: Buffer.from(obj.contents) } });
    } else if (filter === '/FlateDecode' && bits === 8 && (colour === '/DeviceRGB' || colour === '/DeviceGray') && !dict.has(PDFName.of('DecodeParms'))) {
      const channels = colour === '/DeviceRGB' ? 3 : 1;
      const data = inflateSync(Buffer.from(obj.contents));
      if (data.length === width * height * channels) found.push({ ref, stream: obj, dict, width, height, source: { kind: 'raw', data, channels } });
    }
  }
  return found;
}

async function encode(entry: ImageEntry, step: { scale: number; quality: number }): Promise<Buffer> {
  const img = entry.source.kind === 'jpeg'
    ? sharp(entry.source.data)
    : sharp(entry.source.data, { raw: { width: entry.width, height: entry.height, channels: entry.source.channels } });
  const w = Math.max(1, Math.round(entry.width * step.scale));
  const h = Math.max(1, Math.round(entry.height * step.scale));
  return img.resize(w, h).jpeg({ quality: step.quality, mozjpeg: true }).toBuffer();
}

async function build(bytes: Uint8Array, step: { scale: number; quality: number }): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  for (const entry of collectImages(doc)) {
    const jpeg = await encode(entry, step);
    const w = Math.max(1, Math.round(entry.width * step.scale));
    const h = Math.max(1, Math.round(entry.height * step.scale));
    // Keep a re-encode only when it is actually smaller.
    if (jpeg.length >= entry.stream.contents.length && step.scale === 1) continue;
    const dict = entry.dict.clone(doc.context);
    dict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
    dict.set(PDFName.of('Width'), PDFNumber.of(w));
    dict.set(PDFName.of('Height'), PDFNumber.of(h));
    dict.set(PDFName.of('ColorSpace'), PDFName.of(entry.source.kind === 'raw' && entry.source.channels === 1 ? 'DeviceGray' : 'DeviceRGB'));
    dict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
    dict.delete(PDFName.of('DecodeParms'));
    dict.set(PDFName.of('Length'), PDFNumber.of(jpeg.length));
    doc.context.assign(entry.ref, PDFRawStream.of(dict, jpeg));
  }
  return doc.save({ useObjectStreams: true });
}

export interface CompressResult {
  data: Uint8Array;
  fits: boolean;
  imageCount: number;
}

/**
 * Compresses a PDF to at most `targetKb` by re-encoding its images, keeping text and vectors.
 * Binary-searches the quality ladder for the best setting that fits.
 */
export async function compressPdfToKb(input: Uint8Array, targetKb: number): Promise<CompressResult> {
  const limit = targetKb * 1024;
  const imageCount = collectImages(await PDFDocument.load(input, { updateMetadata: false })).length;
  if (input.length <= limit) return { data: input, fits: true, imageCount };

  const results = new Map<number, Uint8Array>();
  let lo = 0;
  let hi = LADDER.length - 1;
  let best: number | null = null;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const out = await build(input, LADDER[mid]);
    results.set(mid, out);
    if (out.length <= limit) { best = mid; hi = mid - 1; } else { lo = mid + 1; }
  }
  if (best !== null) return { data: results.get(best)!, fits: true, imageCount };
  const last = LADDER.length - 1;
  return { data: results.get(last) ?? (await build(input, LADDER[last])), fits: false, imageCount };
}
