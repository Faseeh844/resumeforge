import {
  ResumeNormalizer,
  type CustomSectionEntry,
  type EducationItem,
  type ExperienceItem,
  type ProjectItem,
  type SkillGroup,
} from '../domain';
import { ParserPatterns, TextParsingUtils } from './ParserPatterns';

/**
 * Abstract base class for concrete resume section parsers.
 */
export abstract class BaseSectionParser<T> {
  public abstract parse(lines: string[]): T[];

  protected createId(prefix: string): string {
    return ResumeNormalizer.createId(prefix);
  }
}

export class ExperienceSectionParser extends BaseSectionParser<ExperienceItem> {
  public parse(lines: string[]): ExperienceItem[] {
    const tokens = TextParsingUtils.mergeWrappedBullets(lines);
    const items: ExperienceItem[] = [];
    let current: ExperienceItem | null = null;
    let lastWasBullet = false;

    const flush = () => {
      if (!current) return;
      if (current.bullets.length === 0) current.bullets = [''];
      items.push(current);
      current = null;
    };

    for (const token of tokens) {
      if (token.isBlank) continue;

      if (token.isBullet) {
        if (!current) {
          current = {
            id: this.createId('exp'),
            company: '',
            role: '',
            location: '',
            startDate: '',
            endDate: '',
            current: false,
            bullets: [],
          };
        }
        current.bullets.push(token.text);
        lastWasBullet = true;
        continue;
      }

      const dateInfo = TextParsingUtils.extractDateRange(token.text);
      const segments = TextParsingUtils.splitSegments(dateInfo ? dateInfo.remainder : token.text);
      const startsNew = !current || Boolean(dateInfo) || (lastWasBullet && token.text.length <= 95);

      if (startsNew) {
        flush();
        current = {
          id: this.createId('exp'),
          company: '',
          role: '',
          location: '',
          startDate: dateInfo?.startDate ?? '',
          endDate: dateInfo?.endDate ?? '',
          current: dateInfo?.current ?? false,
          bullets: [],
        };

        if (segments.length >= 3) {
          current.role = segments[0];
          current.company = segments[1];
          current.location = segments[2];
        } else if (segments.length === 2) {
          if (TextParsingUtils.looksLikeLocation(segments[1])) {
            current.role = segments[0];
            current.location = segments[1];
          } else {
            current.role = segments[0];
            current.company = segments[1];
          }
        } else if (segments.length === 1) {
          current.role = segments[0];
        }
      } else if (current) {
        if (!current.company && segments.length > 0) {
          if (segments.length >= 2) {
            current.company = segments[0];
            if (!current.location) current.location = segments[1];
          } else if (TextParsingUtils.looksLikeLocation(segments[0]) && !current.location) {
            current.location = segments[0];
          } else {
            current.company = segments[0];
          }
        } else if (!current.location && segments.length > 0) {
          current.location = segments[0];
        } else {
          current.bullets.push(token.text);
        }
      }

      lastWasBullet = false;
    }

    flush();
    return items;
  }
}

export class ProjectsSectionParser extends BaseSectionParser<ProjectItem> {
  public parse(lines: string[]): ProjectItem[] {
    const tokens = TextParsingUtils.mergeWrappedBullets(lines);
    const items: ProjectItem[] = [];
    let current: ProjectItem | null = null;
    let lastWasBullet = false;

    const flush = () => {
      if (!current) return;
      if (current.bullets.length === 0) current.bullets = [''];
      items.push(current);
      current = null;
    };

    for (const token of tokens) {
      if (token.isBlank) continue;

      if (token.isBullet) {
        if (!current) {
          current = {
            id: this.createId('proj'),
            name: '',
            techStack: '',
            link: '',
            bullets: [],
          };
        }
        current.bullets.push(token.text);
        lastWasBullet = true;
        continue;
      }

      const urlMatch = token.text.match(ParserPatterns.URL);
      const link = urlMatch ? urlMatch[0].replace(/^https?:\/\//i, '').replace(/\/$/, '') : '';
      const withoutUrl = urlMatch ? token.text.replace(urlMatch[0], '').trim() : token.text;
      const segments = TextParsingUtils.splitSegments(
        withoutUrl.replace(/^[\s|·—–-]+|[\s|·—–-]+$/g, '')
      );

      const startsNew = !current || lastWasBullet || Boolean(link && current.name);

      if (startsNew) {
        flush();
        current = {
          id: this.createId('proj'),
          name: segments[0] || link || token.text,
          techStack: segments.slice(1).join(', '),
          link,
          bullets: [],
        };
      } else if (current) {
        if (link && !current.link) current.link = link;
        if (!current.techStack && token.text.length <= 90 && !/[.?!]$/.test(token.text)) {
          current.techStack = withoutUrl.replace(/^[\s|·—–-]+|[\s|·—–-]+$/g, '').trim();
        } else {
          current.bullets.push(token.text);
        }
      }

      lastWasBullet = false;
    }

    flush();
    return items;
  }
}

export class EducationSectionParser extends BaseSectionParser<EducationItem> {
  public parse(lines: string[]): EducationItem[] {
    const nonEmpty = lines.map((l) => l.trim()).filter(Boolean);
    const items: EducationItem[] = [];
    let current: EducationItem | null = null;

    const flush = () => {
      if (!current) return;
      items.push(current);
      current = null;
    };

    for (const line of nonEmpty) {
      const clean = TextParsingUtils.stripBullet(line);
      const dateInfo = TextParsingUtils.extractDateRange(clean);
      const singleDate = !dateInfo ? clean.match(ParserPatterns.SINGLE_DATE) : null;
      const gpaMatch = clean.match(ParserPatterns.GPA);
      const isDegreeLine = ParserPatterns.DEGREE.test(clean);

      const startsNew =
        !current ||
        (current.institution && current.degree && (dateInfo || (!gpaMatch && !isDegreeLine))) ||
        (Boolean(dateInfo) && Boolean(current.startDate || current.endDate));

      if (startsNew) {
        flush();
        current = {
          id: this.createId('edu'),
          institution: '',
          degree: '',
          location: '',
          startDate: dateInfo?.startDate ?? '',
          endDate: dateInfo?.endDate ?? (singleDate ? singleDate[1] : ''),
          gpa: gpaMatch ? gpaMatch[1] : '',
        };
      }

      if (!current) continue;

      if (dateInfo && !current.startDate) {
        current.startDate = dateInfo.startDate;
        current.endDate = dateInfo.endDate;
      } else if (singleDate && !current.endDate) {
        current.endDate = singleDate[1];
      }

      if (gpaMatch && !current.gpa) {
        current.gpa = gpaMatch[1];
      }

      const stripped = (dateInfo ? dateInfo.remainder : clean)
        .replace(ParserPatterns.GPA, '')
        .replace(singleDate && !dateInfo ? singleDate[0] : '', '')
        .replace(/^[\s|·•—–,-]+|[\s|·•—–,-]+$/g, '')
        .trim();

      for (const seg of TextParsingUtils.splitSegments(stripped)) {
        if (ParserPatterns.DEGREE.test(seg) && !current.degree) {
          current.degree = seg;
        } else if (TextParsingUtils.looksLikeLocation(seg) && !current.location) {
          current.location = seg;
        } else if (!current.institution) {
          current.institution = seg;
        } else if (!current.degree) {
          current.degree = seg;
        } else if (!current.location) {
          current.location = seg;
        }
      }
    }

    flush();
    return items;
  }
}

export class SkillsSectionParser extends BaseSectionParser<SkillGroup> {
  public parse(lines: string[]): SkillGroup[] {
    const groups: SkillGroup[] = [];
    const uncategorized: string[] = [];

    for (const raw of lines) {
      const line = TextParsingUtils.stripBullet(raw).trim();
      if (!line) continue;

      const colonIndex = line.indexOf(':');
      if (colonIndex > 0 && colonIndex < 32) {
        const category = line.slice(0, colonIndex).trim();
        const rest = line.slice(colonIndex + 1).trim();
        const items = rest
          .split(/\s*[,;|•·]\s*/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (category || items.length > 0) {
          groups.push({
            id: this.createId('skill'),
            category: category || 'Skills',
            items,
          });
          continue;
        }
      }

      uncategorized.push(
        ...line
          .split(/\s*[,;|•·]\s*/)
          .map((s) => s.trim())
          .filter(Boolean)
      );
    }

    if (uncategorized.length > 0) {
      groups.push({
        id: this.createId('skill'),
        category: groups.length > 0 ? 'Other' : 'Skills',
        items: Array.from(new Set(uncategorized)),
      });
    }

    return groups;
  }
}

export class CustomSectionParser extends BaseSectionParser<CustomSectionEntry> {
  public parse(lines: string[]): CustomSectionEntry[] {
    const tokens = TextParsingUtils.mergeWrappedBullets(lines);
    const entries: CustomSectionEntry[] = [];
    let current: CustomSectionEntry | null = null;
    let lastWasBullet = false;

    const flush = () => {
      if (!current) return;
      if (current.bullets.length === 0) current.bullets = [''];
      entries.push(current);
      current = null;
    };

    for (const token of tokens) {
      if (token.isBlank) continue;

      if (token.isBullet) {
        if (!current) {
          current = {
            id: this.createId('entry'),
            title: '',
            subtitle: '',
            date: '',
            bullets: [],
          };
        }
        current.bullets.push(token.text);
        lastWasBullet = true;
        continue;
      }

      const dateInfo = TextParsingUtils.extractDateRange(token.text);
      const singleDate = !dateInfo ? token.text.match(ParserPatterns.SINGLE_DATE) : null;
      const dateStr = dateInfo
        ? `${dateInfo.startDate} – ${dateInfo.endDate}`
        : singleDate
          ? singleDate[1]
          : '';
      const remainder = dateInfo
        ? dateInfo.remainder
        : singleDate
          ? token.text
              .replace(singleDate[0], '')
              .replace(/^[\s|·•—–,-]+|[\s|·•—–,-]+$/g, '')
              .trim()
          : token.text;

      const hasPipe = /[|·•\t]/.test(token.text);
      const segments = hasPipe
        ? token.text
            .replace(dateInfo ? ParserPatterns.DATE_RANGE : singleDate ? ParserPatterns.SINGLE_DATE : /$^/, '')
            .split(/\s*(?:\||·|•|\t)\s*/)
            .map((s) => s.replace(/^[\s—–,-]+|[\s—–,-]+$/g, '').trim())
            .filter(Boolean)
        : TextParsingUtils.splitSegments(remainder);

      const startsNew =
        !current || lastWasBullet || Boolean(dateStr) || Boolean(current.title && current.subtitle);

      if (startsNew) {
        flush();
        current = {
          id: this.createId('entry'),
          title: segments[0] || remainder,
          subtitle: segments.slice(1).join(' · '),
          date: dateStr,
          bullets: [],
        };
      } else if (current) {
        if (dateStr && !current.date) current.date = dateStr;
        if (!current.subtitle) current.subtitle = segments.join(' · ');
        else current.bullets.push(token.text);
      }

      lastWasBullet = false;
    }

    flush();
    return entries;
  }
}
