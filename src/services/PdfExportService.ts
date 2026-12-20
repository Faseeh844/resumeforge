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

  public static async download(data: ResumeData): Promise<string> {
    const blob = await this.generateBlob(data);
    const filename = FileService.buildResumeFilename(data.personalInfo.fullName, 'pdf');
    FileService.triggerDownload(blob, filename);
    return filename;
  }
}
