import sharp from 'sharp';

export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface PhotoCheck {
  id: 'background' | 'sharpness' | 'light' | 'shape';
  label: string;
  status: CheckStatus;
  detail: string;
}

const WORK = 512;

/**
 * Pixel-based photo checks that run anywhere (no AI model): background, sharpness, lighting and
 * shape. Face checks need the on-device model and run on the website's Photo Checker.
 */
export async function checkPhoto(input: Buffer): Promise<{ checks: PhotoCheck[]; width: number; height: number }> {
  const meta = await sharp(input).rotate().metadata();
  const { data, info } = await sharp(input)
    .rotate()
    .flatten({ background: '#ffffff' })
    .resize(WORK, WORK, { fit: 'inside' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const at = (x: number, y: number) => data[y * w + x];
  const checks: PhotoCheck[] = [];

  // Background: a band along the top and both sides (rarely covered by the person).
  const band = Math.max(2, Math.round(Math.min(w, h) * 0.06));
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (y >= band && x >= band && x < w - band) continue;
      if (y > h * 0.6) continue;
      const v = at(x, y);
      sum += v;
      sumSq += v * v;
      n++;
    }
  }
  const bgMean = sum / n;
  const bgSpread = Math.sqrt(Math.max(0, sumSq / n - bgMean * bgMean));
  checks.push(
    bgMean > 205 && bgSpread < 28
      ? { id: 'background', label: 'Background is plain and light', status: 'pass', detail: 'Good for exam and passport photos.' }
      : { id: 'background', label: 'Background is not plain white', status: bgMean > 170 ? 'warn' : 'fail', detail: `Edges average ${Math.round(bgMean)}/255. Most exams want a white or light plain background — the FreePDFLab Photo Checker can make it white.` },
  );

  // Sharpness: variance of a 3x3 Laplacian.
  let lSum = 0;
  let lSq = 0;
  let ln = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const v = at(x, y - 1) + at(x, y + 1) + at(x - 1, y) + at(x + 1, y) - 4 * at(x, y);
      lSum += v;
      lSq += v * v;
      ln++;
    }
  }
  const lMean = lSum / ln;
  const sharpness = lSq / ln - lMean * lMean;
  checks.push(
    sharpness < 40
      ? { id: 'sharpness', label: 'Photo looks blurry', status: 'fail', detail: 'Retake the photo in focus, holding the phone steady.' }
      : sharpness < 90
        ? { id: 'sharpness', label: 'Photo is a little soft', status: 'warn', detail: 'It may pass, but a sharper photo is safer.' }
        : { id: 'sharpness', label: 'Photo is sharp', status: 'pass', detail: 'Details are clear.' },
  );

  let total = 0;
  for (let i = 0; i < data.length; i++) total += data[i];
  const light = total / data.length;
  checks.push(
    light < 70
      ? { id: 'light', label: 'Photo is too dark', status: 'fail', detail: 'Take the photo facing a window or in brighter light.' }
      : light > 235
        ? { id: 'light', label: 'Photo is too bright', status: 'warn', detail: 'Avoid direct flash or strong light on the face.' }
        : { id: 'light', label: 'Lighting is good', status: 'pass', detail: 'The photo is evenly lit.' },
  );

  const ratio = (meta.width ?? w) / (meta.height ?? h);
  checks.push(
    ratio > 1.05
      ? { id: 'shape', label: 'Photo is landscape', status: 'warn', detail: 'Exam and passport photos are portrait (taller than wide). The resizer will crop it.' }
      : { id: 'shape', label: 'Photo is portrait', status: 'pass', detail: 'Taller than wide, as exam photos should be.' },
  );

  return { checks, width: meta.width ?? w, height: meta.height ?? h };
}
