import sharp, { type Sharp } from 'sharp';

export interface ResizeTarget {
  minKb: number;
  maxKb: number;
  width?: number;
  height?: number;
}

export interface ResizeResult {
  data: Buffer;
  width: number;
  height: number;
  padded: boolean;
}

const MAX_FREE_SIDE = 1000;

/** Highest JPEG quality (30–95) whose output is at most `limit` bytes, or null. */
async function bestUnder(image: Sharp, limit: number): Promise<Buffer | null> {
  let lo = 30;
  let hi = 95;
  let best: Buffer | null = null;
  while (lo <= hi) {
    const q = Math.floor((lo + hi) / 2);
    const out = await image.clone().jpeg({ quality: q, mozjpeg: true }).toBuffer();
    if (out.length <= limit) { best = out; lo = q + 1; } else { hi = q - 1; }
  }
  return best;
}

/**
 * Pads a JPEG up to `bytes` with COM (comment) segments after SOI. Image data is untouched;
 * exam portals reject files below their minimum KB even when the image itself is fine.
 */
function padJpeg(data: Buffer, bytes: number): Buffer {
  let missing = bytes - data.length;
  if (missing <= 0) return data;
  const segments: Buffer[] = [data.subarray(0, 2)];
  while (missing > 0) {
    // Segment length field counts its own 2 bytes, capped at 65535.
    const payload = Math.min(missing, 65533);
    const seg = Buffer.alloc(payload + 4);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg.writeUInt16BE(payload + 2, 2);
    segments.push(seg);
    missing -= seg.length;
  }
  segments.push(data.subarray(2));
  return Buffer.concat(segments);
}

/** Resize/crop an image and encode it as a JPEG inside [minKb, maxKb] — same rules as the website. */
export async function resizeToKb(input: Buffer, target: ResizeTarget): Promise<ResizeResult> {
  const meta = await sharp(input).rotate().metadata();
  const limit = Math.floor(target.maxKb * 1024 * 0.97);
  const minimum = Math.ceil(target.minKb * 1024 * 1.03);
  const fixed = Boolean(target.width && target.height);

  let width = target.width ?? meta.width ?? MAX_FREE_SIDE;
  let height = target.height ?? meta.height ?? MAX_FREE_SIDE;
  if (!fixed) {
    const shrink = Math.min(1, MAX_FREE_SIDE / Math.max(width, height));
    width = Math.round(width * shrink);
    height = Math.round(height * shrink);
  }

  let data: Buffer | null = null;
  for (let attempt = 0; attempt < 8 && !data; attempt++) {
    const image = sharp(input)
      .rotate()
      .flatten({ background: '#ffffff' })
      // Fixed sizes are centre-cropped so faces and signatures are not stretched.
      .resize(width, height, { fit: fixed ? 'cover' : 'fill' });
    data = await bestUnder(image, limit);
    if (!data) {
      if (fixed) throw new Error('This image is too detailed to fit the size limit. Try a plainer photo.');
      width = Math.round(width * 0.8);
      height = Math.round(height * 0.8);
    }
  }
  if (!data) throw new Error('Could not get the image under the size limit.');

  const padded = data.length < minimum;
  if (padded) data = padJpeg(data, minimum);
  return { data, width, height, padded };
}
