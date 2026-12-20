import type { ITextExtractor } from './ITextExtractor';

/**
 * Client-side DOCX text extractor using mammoth loaded lazily on demand.
 */
export class DocxTextExtractor implements ITextExtractor {
  public readonly sourceType = 'docx' as const;

  public supports(file: File): boolean {
    const ext = file.name.toLowerCase();
    return (
      ext.endsWith('.docx') ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
  }

  public async extract(file: File): Promise<string> {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = result.value.trim();
    if (!text) {
      throw new Error('No readable text was found in this DOCX file.');
    }
    return text;
  }
}
