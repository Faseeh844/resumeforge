/**
 * Strategy interface for extracting plain text lines from an uploaded resume file.
 */
export interface ITextExtractor {
  readonly sourceType: 'pdf' | 'docx' | 'text';
  supports(file: File): boolean;
  extract(file: File): Promise<string>;
}
