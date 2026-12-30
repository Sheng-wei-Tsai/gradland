/**
 * PDF → page texts + photo signals, server-side only.
 *
 * Uses the same plain-text layer an applicant tracking system reads. If we
 * can't extract text here (scanned image, text as vectors), an ATS usually
 * can't either — that becomes a scored finding, not an error.
 */

import { PDFParse } from 'pdf-parse';

export interface ExtractedPdf {
  pageTexts:    string[];
  /** Images on page 1 that are photo-sized (roughly square, at least 60px). */
  photoSignals: number;
}

export async function extractPdf(data: Uint8Array): Promise<ExtractedPdf> {
  const parser = new PDFParse({ data });
  try {
    const text = await parser.getText();
    let photoSignals = 0;
    try {
      const images = await parser.getImage({ partial: [1], imageThreshold: 59, imageDataUrl: false, imageBuffer: false });
      for (const img of images.pages[0]?.images ?? []) {
        const ratio = img.width / Math.max(1, img.height);
        if (ratio > 0.6 && ratio < 1.6) photoSignals++;
      }
    } catch {
      // Image extraction is best-effort; text is what the score depends on.
    }
    return { pageTexts: text.pages.map(p => p.text), photoSignals };
  } finally {
    await parser.destroy();
  }
}
