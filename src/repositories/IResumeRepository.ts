import type { ResumeData } from '../domain';

/**
 * Persistence abstraction so storage engines can be swapped cleanly.
 */
export interface IResumeRepository {
  load(): ResumeData | null;
  save(resume: ResumeData): void;
  clear(): void;
}
