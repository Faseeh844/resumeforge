import type { ITextExtractor } from './ITextExtractor';

interface PositionedTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Client-side PDF text extractor using pdfjs-dist loaded lazily on demand.
 * Reconstructs visual line order from positioned PDF glyph runs.
 */
export class PdfTextExtractor implements ITextExtractor {
  public readonly sourceType = 'pdf' as const;

  public supports(file: File): boolean {
    const ext = file.name.toLowerCase();
    return ext.endsWith('.pdf') || file.type === 'application/pdf';
  }

  public async extract(file: File): Promise<string> {
    const pdfjsLib = await import('pdfjs-dist');
    const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

    const buffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
    const pdfDoc = await loadingTask.promise;

    const pages: string[] = [];
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const content = await page.getTextContent();
      const items: PositionedTextItem[] = [];

      for (const rawItem of content.items) {
        if (!('str' in rawItem) || typeof rawItem.str !== 'string') continue;
        const transform = rawItem.transform as number[];
        items.push({
          str: rawItem.str,
          x: transform[4] ?? 0,
          y: transform[5] ?? 0,
          width: typeof rawItem.width === 'number' ? rawItem.width : 0,
          height: typeof rawItem.height === 'number' ? rawItem.height : Math.abs(transform[0] ?? 10),
        });
      }

      const lines = this.reconstructLines(items);
      if (lines.length > 0) {
        pages.push(lines.join('\n'));
      }
    }

    const text = pages.join('\n\n').trim();
    if (!text) {
      throw new Error(
        'No selectable text was found in this PDF. Scanned image PDFs cannot be parsed locally without OCR.'
      );
    }
    return text;
  }

  private reconstructLines(items: PositionedTextItem[]): string[] {
    const usable = items.filter((item) => item.str.length > 0);
    if (usable.length === 0) return [];

    const sortedByY = [...usable].sort((a, b) => b.y - a.y || a.x - b.x);
    const rows: { y: number; height: number; items: PositionedTextItem[] }[] = [];

    for (const item of sortedByY) {
      const tolerance = Math.max(3, Math.min(6, (item.height || 10) * 0.45));
      const existing = rows.find((row) => Math.abs(row.y - item.y) <= tolerance);
      if (existing) {
        existing.items.push(item);
        existing.height = Math.max(existing.height, item.height || 10);
      } else {
        rows.push({ y: item.y, height: item.height || 10, items: [item] });
      }
    }

    rows.sort((a, b) => b.y - a.y);

    const diffs: number[] = [];
    for (let i = 1; i < rows.length; i++) {
      const diff = rows[i - 1].y - rows[i].y;
      if (diff > 4 && diff < 40) diffs.push(diff);
    }
    diffs.sort((a, b) => a - b);
    const typicalGap = diffs.length > 0 ? diffs[Math.floor(diffs.length / 2)] : 14;

    const lines: string[] = [];
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (r > 0 && rows[r - 1].y - row.y > typicalGap * 1.55) {
        lines.push('');
      }

      row.items.sort((a, b) => a.x - b.x);
      let line = '';
      let prevEndX = -Infinity;

      for (const item of row.items) {
        if (!item.str) continue;
        if (line.length > 0) {
          const gapX = item.x - prevEndX;
          const spaceThreshold = Math.max(1.5, (item.height || 10) * 0.18);
          const endsWithSpace = /\s$/.test(line);
          const startsWithSpace = /^\s/.test(item.str);
          const startsWithPunct = /^[,.;:!?)}\]]/.test(item.str);
          if (!endsWithSpace && !startsWithSpace && !startsWithPunct && gapX > spaceThreshold) {
            line += ' ';
          } else if (!endsWithSpace && !startsWithSpace && gapX > 18) {
            line += ' ';
          }
        }
        line += item.str;
        prevEndX = Math.max(prevEndX, item.x + Math.max(item.width || 0, 0));
      }

      const cleaned = line.replace(/\s{2,}/g, ' ').trim();
      if (cleaned.length > 0) {
        lines.push(cleaned);
      }
    }

    return lines;
  }
}
