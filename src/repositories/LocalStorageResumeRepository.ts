import { ResumeNormalizer, STORAGE_KEY, type ResumeData } from '../domain';
import type { IResumeRepository } from './IResumeRepository';

/**
 * Browser localStorage implementation of IResumeRepository.
 * Handles JSON parsing, schema validation, and storage errors defensively.
 */
export class LocalStorageResumeRepository implements IResumeRepository {
  private readonly storageKey: string;

  public constructor(storageKey: string = STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  public load(): ResumeData | null {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);

      // Handle both raw ResumeData and legacy Zustand persist envelope ({ state: { resume } })
      if (parsed && typeof parsed === 'object' && 'state' in parsed) {
        const envelope = parsed as { state?: { resume?: unknown } };
        return ResumeNormalizer.normalize(envelope.state?.resume);
      }

      return ResumeNormalizer.normalize(parsed);
    } catch {
      return null;
    }
  }

  public save(resume: ResumeData): void {
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(resume));
    } catch (error) {
      console.warn('Could not persist resume to localStorage:', error);
    }
  }

  public clear(): void {
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.warn('Could not clear resume from localStorage:', error);
    }
  }
}
