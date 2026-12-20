import type { ITextExtractor } from './ITextExtractor';

/**
 * Zero-dependency extractor for plain text and Markdown resume files.
 */
export class PlainTextExtractor implements ITextExtractor {
  public readonly sourceType = 'text' as const;

  public supports(file: File): boolean {
    const ext = file.name.toLowerCase();
    return ext.endsWith('.txt') || ext.endsWith('.md') || file.type.startsWith('text/');
  }

  public async extract(file: File): Promise<string> {
    const text = (await file.text()).trim();
    if (!text) {
      throw new Error('This text file appears to be empty.');
    }
    return text;
  }
}
