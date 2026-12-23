import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';

const A4: [number, number] = [595.28, 841.89];
const MARGIN = 24;

/** Combines images (any format sharp reads) into one PDF, one image per page, in the given order. */
export async function imagesToPdf(images: Buffer[], pageSize: 'fit' | 'a4'): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (const input of images) {
    // Normalise orientation and format: JPEG for photos keeps the PDF small.
    const { data, info } = await sharp(input).rotate().flatten({ background: '#ffffff' }).jpeg({ quality: 88 }).toBuffer({ resolveWithObject: true });
    const image = await doc.embedJpg(data);
    if (pageSize === 'fit') {
      const page = doc.addPage([info.width, info.height]);
      page.drawImage(image, { x: 0, y: 0, width: info.width, height: info.height });
    } else {
      const page = doc.addPage(A4);
      const scale = Math.min((A4[0] - MARGIN * 2) / info.width, (A4[1] - MARGIN * 2) / info.height);
      const w = info.width * scale;
      const h = info.height * scale;
      page.drawImage(image, { x: (A4[0] - w) / 2, y: (A4[1] - h) / 2, width: w, height: h });
    }
  }
  return doc.save();
}
