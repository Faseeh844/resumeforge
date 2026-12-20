import { ResumeNormalizer, type ResumeData, type ResumeSettings } from '../domain';
import { ExtractorRegistry } from '../extractors';
import { ResumeTextParser } from '../parsers';

export type ImportOutcome =
  | { kind: 'json'; resume: ResumeData }
  | { kind: 'parsed'; resume: ResumeData; rawText: string; source: 'pdf' | 'docx' | 'text' };

/**
 * High-level application service coordinating file text extraction,
 * JSON backup validation, and structured resume parsing.
 */
export class ResumeImportService {
  private readonly extractorRegistry: ExtractorRegistry;
  private readonly textParser: ResumeTextParser;

  public constructor(
    extractorRegistry: ExtractorRegistry = new ExtractorRegistry(),
    textParser: ResumeTextParser = new ResumeTextParser()
  ) {
    this.extractorRegistry = extractorRegistry;
    this.textParser = textParser;
  }

  public async importFile(
    file: File,
    currentSettings?: Partial<ResumeSettings>
  ): Promise<ImportOutcome> {
    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.json') || file.type === 'application/json') {
      const raw = await file.text();
      const parsed: unknown = JSON.parse(raw);
      const normalized = ResumeNormalizer.normalize(parsed);
      if (!normalized) {
        throw new Error('This JSON file does not match the ResumeForge backup format.');
      }
      return { kind: 'json', resume: normalized };
    }

    const extractor = this.extractorRegistry.resolve(file);
    const rawText = await extractor.extract(file);
    const resume = this.textParser.parse(rawText, currentSettings);
    return { kind: 'parsed', resume, rawText, source: extractor.sourceType };
  }

  public parseRawText(rawText: string, currentSettings?: Partial<ResumeSettings>): ResumeData {
    return this.textParser.parse(rawText, currentSettings);
  }
}

export const resumeImportService = new ResumeImportService();
