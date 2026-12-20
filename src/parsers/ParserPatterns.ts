import type { BuiltInSectionId } from '../domain';

export const BUILT_IN_HEADINGS: Record<BuiltInSectionId, string[]> = {
  summary: [
    'summary',
    'professional summary',
    'executive summary',
    'career summary',
    'profile',
    'professional profile',
    'about',
    'about me',
    'objective',
    'career objective',
    'overview',
  ],
  experience: [
    'experience',
    'work experience',
    'professional experience',
    'employment',
    'employment history',
    'work history',
    'career history',
    'relevant experience',
    'internships',
    'internship experience',
  ],
  projects: [
    'projects',
    'selected projects',
    'personal projects',
    'key projects',
    'notable projects',
    'academic projects',
    'open source',
    'open-source',
    'side projects',
  ],
  education: [
    'education',
    'academic background',
    'academics',
    'qualifications',
    'academic qualifications',
    'degrees',
  ],
  skills: [
    'skills',
    'technical skills',
    'core skills',
    'key skills',
    'technologies',
    'tech stack',
    'tools & technologies',
    'tools and technologies',
    'competencies',
    'core competencies',
    'skills & technologies',
    'languages & tools',
  ],
};

export const KNOWN_CUSTOM_HEADINGS = new Map<string, string>([
  ['certifications', 'Certifications'],
  ['certificates', 'Certifications'],
  ['licenses & certifications', 'Certifications'],
  ['licenses and certifications', 'Certifications'],
  ['awards', 'Awards & Honors'],
  ['awards & honors', 'Awards & Honors'],
  ['awards and honors', 'Awards & Honors'],
  ['honors', 'Awards & Honors'],
  ['achievements', 'Achievements'],
  ['languages', 'Languages'],
  ['spoken languages', 'Languages'],
  ['volunteer', 'Volunteer Experience'],
  ['volunteer experience', 'Volunteer Experience'],
  ['volunteering', 'Volunteer Experience'],
  ['community service', 'Volunteer Experience'],
  ['publications', 'Publications'],
  ['papers', 'Publications'],
  ['research', 'Research'],
  ['leadership', 'Leadership'],
  ['extracurricular', 'Extracurricular Activities'],
  ['extracurricular activities', 'Extracurricular Activities'],
  ['activities', 'Activities'],
  ['courses', 'Relevant Coursework'],
  ['coursework', 'Relevant Coursework'],
  ['relevant coursework', 'Relevant Coursework'],
  ['interests', 'Interests'],
  ['references', 'References'],
  ['conferences', 'Conferences'],
  ['talks', 'Talks & Presentations'],
  ['patents', 'Patents'],
  ['training', 'Training'],
]);

const MONTH_PATTERN =
  '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const DATE_TOKEN = `(?:${MONTH_PATTERN}\\s+\\d{4}|\\d{1,2}\\/\\d{4}|\\d{4}|(?:Spring|Summer|Fall|Autumn|Winter)\\s+\\d{4})`;

export const ParserPatterns = {
  DATE_RANGE: new RegExp(
    `(${DATE_TOKEN})\\s*(?:–|—|-|to|through)\\s*(Present|Current|Now|${DATE_TOKEN})`,
    'i'
  ),
  SINGLE_DATE: new RegExp(`\\b(${DATE_TOKEN})\\b`, 'i'),
  BULLET_PREFIX: /^(?:[•◦▪▸►●‣■□–—*-]|\d+[.)])\s+/,
  EMAIL: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
  PHONE: /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/,
  LINKEDIN: /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?/i,
  GITHUB: /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+\/?/i,
  URL: /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.(?:dev|io|com|org|net|app|me|co|ai|tech|xyz|edu)(?:\/[^\s|,;)]*)?/i,
  DEGREE:
    /\b(?:B\.?S\.?|B\.?A\.?|B\.?E\.?|B\.?Tech|M\.?S\.?|M\.?A\.?|M\.?E\.?|M\.?Tech|MBA|Ph\.?D\.?|Bachelor|Master|Associate|Diploma|Bootcamp|BSc|MSc)\b/i,
  GPA: /\bGPA[:\s]*(\d\.\d{1,2}(?:\s*\/\s*\d(?:\.\d)?)?)/i,
  NON_LOCATION_KEYWORDS:
    /\b(?:university|college|institute|school|academy|polytechnic|bootcamp|corp|inc|llc|labs|ltd)\b/i,
} as const;

export interface MergedToken {
  isBullet: boolean;
  text: string;
  isBlank: boolean;
}

export interface ParsedDateRange {
  startDate: string;
  endDate: string;
  current: boolean;
  remainder: string;
}

/**
 * Stateless text helper utilities shared across all resume parser classes.
 */
export class TextParsingUtils {
  public static normalizeHeading(line: string): string {
    return line
      .trim()
      .replace(/^[•◦▪▸►●|—–\-*_#\s]+/, '')
      .replace(/[:|—–\-*_#\s]+$/, '')
      .replace(/\s+/g, ' ')
      .toLowerCase();
  }

  public static matchSectionHeading(
    line: string
  ): { kind: 'builtin'; id: BuiltInSectionId } | { kind: 'custom'; title: string } | null {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length > 42) return null;
    if (ParserPatterns.BULLET_PREFIX.test(trimmed)) return null;
    if (/[.?!]$/.test(trimmed)) return null;
    if (ParserPatterns.EMAIL.test(trimmed) || trimmed.includes('http')) return null;
    if (trimmed.split(/\s+/).length > 5) return null;

    const norm = this.normalizeHeading(trimmed);
    for (const [id, aliases] of Object.entries(BUILT_IN_HEADINGS) as [
      BuiltInSectionId,
      string[],
    ][]) {
      if (aliases.includes(norm)) {
        return { kind: 'builtin', id };
      }
    }

    const knownCustom = KNOWN_CUSTOM_HEADINGS.get(norm);
    if (knownCustom) {
      return { kind: 'custom', title: knownCustom };
    }

    return null;
  }

  public static isBulletLine(line: string): boolean {
    return ParserPatterns.BULLET_PREFIX.test(line.trim());
  }

  public static stripBullet(line: string): string {
    return line.trim().replace(ParserPatterns.BULLET_PREFIX, '').trim();
  }

  public static extractDateRange(line: string): ParsedDateRange | null {
    const match = line.match(ParserPatterns.DATE_RANGE);
    if (!match) return null;
    const startDate = match[1].trim();
    const rawEnd = match[2].trim();
    const current = /^(present|current|now)$/i.test(rawEnd);
    const remainder = line
      .replace(match[0], ' ')
      .replace(/^[\s|·•—–,-]+|[\s|·•—–,-]+$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return {
      startDate,
      endDate: current ? 'Present' : rawEnd,
      current,
      remainder,
    };
  }

  public static splitSegments(line: string): string[] {
    if (/[|·•\t]/.test(line)) {
      return line
        .split(/\s*(?:\||·|•|\t)\s*/)
        .map((part) => part.trim())
        .filter(Boolean);
    }
    return line
      .split(/\s*(?:\s+—\s+|\s+–\s+)\s*/)
      .map((part) => part.trim())
      .filter(Boolean);
  }

  public static looksLikeLocation(text: string): boolean {
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > 40) return false;
    if (/^remote$/i.test(trimmed)) return true;
    if (ParserPatterns.EMAIL.test(trimmed) || ParserPatterns.PHONE.test(trimmed)) return false;
    if (ParserPatterns.NON_LOCATION_KEYWORDS.test(trimmed)) return false;
    return /\b[A-Z][a-zA-Z\s.'-]+,\s*(?:[A-Z]{2}|[A-Z][a-zA-Z\s]+)\b/.test(trimmed);
  }

  public static mergeWrappedBullets(lines: string[]): MergedToken[] {
    const result: MergedToken[] = [];

    for (const raw of lines) {
      const trimmed = raw.trim();
      if (!trimmed) {
        result.push({ isBullet: false, text: '', isBlank: true });
        continue;
      }

      if (this.isBulletLine(trimmed)) {
        result.push({ isBullet: true, text: this.stripBullet(trimmed), isBlank: false });
        continue;
      }

      const prev = result[result.length - 1];
      if (
        prev &&
        prev.isBullet &&
        !ParserPatterns.DATE_RANGE.test(trimmed) &&
        (/^[a-z]/.test(trimmed) || (!/[.?!]$/.test(prev.text) && trimmed.length > 35))
      ) {
        prev.text = `${prev.text} ${trimmed}`.replace(/\s{2,}/g, ' ').trim();
        continue;
      }

      result.push({ isBullet: false, text: trimmed, isBlank: false });
    }

    return result;
  }
}
