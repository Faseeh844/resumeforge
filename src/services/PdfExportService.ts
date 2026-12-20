import { createElement } from 'react';
import type { ResumeData } from '../domain';
import { FileService } from './FileService';

/**
 * Lazy-loaded PDF generation and download service powered by @react-pdf/renderer.
 * Keeps @react-pdf/renderer out of the initial mobile JS bundle until PDF rendering runs.
 */
export class PdfExportService {
  private static rendererPromise: Promise<{
    pdf: typeof import('@react-pdf/renderer').pdf;
    ResumeDocument: typeof import('../components/pdf/ResumeDocument').ResumeDocument;
  }> | null = null;

  private static loadRenderer() {
    if (!this.rendererPromise) {
      this.rendererPromise = Promise.all([
        import('@react-pdf/renderer'),
        import('../components/pdf/ResumeDocument'),
      ]).then(([reactPdf, docModule]) => ({
        pdf: reactPdf.pdf,
        ResumeDocument: docModule.ResumeDocument,
      }));
    }
    return this.rendererPromise;
  }

  public static async generateBlob(data: ResumeData): Promise<Blob> {
    const { pdf, ResumeDocument } = await this.loadRenderer();
    return pdf(createElement(ResumeDocument, { data }) as never).toBlob();
  }

  /**
   * Fast page count inspection directly from generated PDF bytes without loading pdfjs-dist.
   */
  public static async countPages(blob: Blob): Promise<number> {
    try {
      const buffer = await blob.arrayBuffer();
      const text = new TextDecoder('latin1').decode(buffer);
      const countMatch = text.match(/\/Type\s*\/Pages[\s\S]{0,160}?\/Count\s+(\d+)/);
      if (countMatch) return Math.max(1, Number(countMatch[1]));
      const pageMatches = text.match(/\/Type\s*\/Page\b(?!s)/g);
      return Math.max(1, pageMatches?.length ?? 1);
    } catch {
      return 1;
    }
  }

  public static async download(data: ResumeData): Promise<string> {
    const blob = await this.generateBlob(data);
    const filename = FileService.buildResumeFilename(data.personalInfo.fullName, 'pdf');
    FileService.triggerDownload(blob, filename);
    return filename;
  }
}
