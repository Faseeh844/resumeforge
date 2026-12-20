import type { PersonalInfo } from '../domain';
import { ParserPatterns, TextParsingUtils } from './ParserPatterns';

/**
 * Extracts PersonalInfo (name, job title, contact channels, links, and optional implicit summary)
 * from the header lines appearing before the first recognized section heading.
 */
export class PersonalInfoParser {
  public parse(headerLines: string[]): PersonalInfo {
    const personalInfo: PersonalInfo = {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
      summary: '',
    };

    const leftoverSummaryLines: string[] = [];
    const joinedHeader = headerLines.join('\n');

    const emailMatch = joinedHeader.match(ParserPatterns.EMAIL);
    if (emailMatch) personalInfo.email = emailMatch[0].trim();

    const linkedinMatch = joinedHeader.match(ParserPatterns.LINKEDIN);
    if (linkedinMatch) {
      personalInfo.linkedin = linkedinMatch[0].replace(/^https?:\/\//i, '').replace(/\/$/, '');
    }

    const githubMatch = joinedHeader.match(ParserPatterns.GITHUB);
    if (githubMatch) {
      personalInfo.github = githubMatch[0].replace(/^https?:\/\//i, '').replace(/\/$/, '');
    }

    for (const line of headerLines) {
      const cleaned = line
        .replace(ParserPatterns.DATE_RANGE, ' ')
        .replace(ParserPatterns.EMAIL, ' ');
      const phoneMatch = cleaned.match(ParserPatterns.PHONE);
      if (phoneMatch) {
        const digits = phoneMatch[0].replace(/\D/g, '');
        if (digits.length >= 7 && digits.length <= 15) {
          personalInfo.phone = phoneMatch[0].trim();
          break;
        }
      }
    }

    for (const line of headerLines) {
      const stripped = line
        .replace(ParserPatterns.EMAIL, ' ')
        .replace(ParserPatterns.LINKEDIN, ' ')
        .replace(ParserPatterns.GITHUB, ' ');
      const urlMatch = stripped.match(ParserPatterns.URL);
      if (urlMatch) {
        const candidate = urlMatch[0].replace(/^https?:\/\//i, '').replace(/\/$/, '');
        if (!/linkedin\.com|github\.com/i.test(candidate)) {
          personalInfo.website = candidate;
          break;
        }
      }
    }

    for (const rawLine of headerLines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      for (const part of TextParsingUtils.splitSegments(trimmed)) {
        const withoutContacts = part
          .replace(ParserPatterns.EMAIL, '')
          .replace(ParserPatterns.LINKEDIN, '')
          .replace(ParserPatterns.GITHUB, '')
          .replace(ParserPatterns.PHONE, '')
          .replace(ParserPatterns.URL, '')
          .trim();
        if (
          !personalInfo.location &&
          withoutContacts &&
          TextParsingUtils.looksLikeLocation(withoutContacts)
        ) {
          personalInfo.location = withoutContacts;
        }
      }

      const isContactLine =
        ParserPatterns.EMAIL.test(trimmed) ||
        ParserPatterns.LINKEDIN.test(trimmed) ||
        ParserPatterns.GITHUB.test(trimmed) ||
        (personalInfo.phone && trimmed.includes(personalInfo.phone)) ||
        (personalInfo.website && trimmed.includes(personalInfo.website)) ||
        (trimmed.includes('|') && trimmed.split('|').length >= 3);

      if (isContactLine || TextParsingUtils.looksLikeLocation(trimmed)) continue;

      const wordCount = trimmed.split(/\s+/).length;
      if (!personalInfo.fullName && wordCount <= 5 && trimmed.length <= 48 && !/[.?!,]/.test(trimmed)) {
        personalInfo.fullName = trimmed;
        continue;
      }

      if (
        personalInfo.fullName &&
        !personalInfo.jobTitle &&
        wordCount <= 8 &&
        trimmed.length <= 68 &&
        !/[.?!]$/.test(trimmed)
      ) {
        personalInfo.jobTitle = trimmed;
        continue;
      }

      if (trimmed.length > 45 || /[.?!]/.test(trimmed)) {
        leftoverSummaryLines.push(trimmed);
      }
    }

    if (leftoverSummaryLines.length > 0) {
      personalInfo.summary = leftoverSummaryLines.join(' ');
    }

    return personalInfo;
  }
}
