import type { ResumeData } from '../domain';

/**
 * Browser file download, JSON export, and URL formatting service.
 */
export class FileService {
  public static buildResumeFilename(fullName: string, extension: 'pdf' | 'json'): string {
    const cleaned = fullName
      .trim()
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .replace(/\s+/g, '_');
    const base = cleaned.length > 0 ? `${cleaned}_Resume` : 'Resume';
    return `${base}.${extension}`;
  }

  public static formatExternalUrl(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  }

  public static displayUrl(raw: string): string {
    return raw
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/$/, '');
  }

  public static formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  public static triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  public static exportResumeAsJson(data: ResumeData): void {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    this.triggerDownload(blob, this.buildResumeFilename(data.personalInfo.fullName, 'json'));
  }
}
