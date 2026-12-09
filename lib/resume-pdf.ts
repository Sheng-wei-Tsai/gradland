/**
 * Read a resume PDF the way an applicant tracking system does: its text
 * layer, page count and embedded images. Server only.
 */
import { PDFParse } from 'pdf-parse';

export interface ExtractedPdf {
  text: string;
  pages: number;
  imageCount: number;
}

/** Throws when the file is not a readable PDF (corrupt, encrypted). */
export async function extractResumePdf(data: Uint8Array): Promise<ExtractedPdf> {
  const parser = new PDFParse({ data });
  try {
    const text = await parser.getText();
    const images = await parser.getImage({ imageBuffer: false, imageDataUrl: false });
    const imageCount = images.pages.reduce((n, p) => n + p.images.length, 0);
    return { text: text.text, pages: text.total, imageCount };
  } finally {
    await parser.destroy();
  }
}
