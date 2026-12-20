import { DocxTextExtractor } from './DocxTextExtractor';
import type { ITextExtractor } from './ITextExtractor';
import { PdfTextExtractor } from './PdfTextExtractor';
import { PlainTextExtractor } from './PlainTextExtractor';

/**
 * Registry/Factory resolving the right lazy ITextExtractor strategy for a given File.
 */
export class ExtractorRegistry {
  private readonly extractors: ITextExtractor[];

  public constructor(extractors?: ITextExtractor[]) {
    this.extractors = extractors ?? [
      new PdfTextExtractor(),
      new DocxTextExtractor(),
      new PlainTextExtractor(),
    ];
  }

  public resolve(file: File): ITextExtractor {
    const match = this.extractors.find((extractor) => extractor.supports(file));
    if (!match) {
      throw new Error('Unsupported file type. Please upload a PDF, DOCX, TXT, MD, or JSON resume.');
    }
    return match;
  }
}
