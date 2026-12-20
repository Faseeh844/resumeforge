import {
  ResumeNormalizer,
  type BuiltInSectionId,
  type CustomSection,
  type EducationItem,
  type ExperienceItem,
  type ProjectItem,
  type ResumeData,
  type ResumeSettings,
  type SectionId,
  type SkillGroup,
} from '../domain';
import { TextParsingUtils } from './ParserPatterns';
import { PersonalInfoParser } from './PersonalInfoParser';
import {
  CustomSectionParser,
  EducationSectionParser,
  ExperienceSectionParser,
  ProjectsSectionParser,
  SkillsSectionParser,
} from './SectionParsers';

interface RawSectionBlock {
  key: { kind: 'builtin'; id: BuiltInSectionId } | { kind: 'custom'; title: string };
  lines: string[];
}

/**
 * Orchestrates PersonalInfoParser and all concrete section parsers to transform
 * raw extracted resume text into structured ResumeData.
 */
export class ResumeTextParser {
  private readonly personalInfoParser = new PersonalInfoParser();
  private readonly experienceParser = new ExperienceSectionParser();
  private readonly projectsParser = new ProjectsSectionParser();
  private readonly educationParser = new EducationSectionParser();
  private readonly skillsParser = new SkillsSectionParser();
  private readonly customSectionParser = new CustomSectionParser();

  public parse(rawText: string, existingSettings?: Partial<ResumeSettings>): ResumeData {
    const lines = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    const { headerLines, blocks } = this.splitIntoSections(lines);

    const personalInfo = this.personalInfoParser.parse(headerLines);
    let experience: ExperienceItem[] = [];
    let projects: ProjectItem[] = [];
    let education: EducationItem[] = [];
    let skills: SkillGroup[] = [];
    const customSections: CustomSection[] = [];
    const sectionOrder: SectionId[] = [];

    if (personalInfo.summary.trim()) {
      sectionOrder.push('summary');
    }

    for (const block of blocks) {
      if (!block.lines.some((line) => line.trim().length > 0)) continue;

      if (block.key.kind === 'builtin') {
        const id = block.key.id;
        switch (id) {
          case 'summary': {
            const text = block.lines
              .map((l) => l.trim())
              .filter(Boolean)
              .join(' ');
            personalInfo.summary = personalInfo.summary
              ? `${personalInfo.summary} ${text}`.trim()
              : text;
            break;
          }
          case 'experience':
            experience = [...experience, ...this.experienceParser.parse(block.lines)];
            break;
          case 'projects':
            projects = [...projects, ...this.projectsParser.parse(block.lines)];
            break;
          case 'education':
            education = [...education, ...this.educationParser.parse(block.lines)];
            break;
          case 'skills':
            skills = [...skills, ...this.skillsParser.parse(block.lines)];
            break;
        }
        if (!sectionOrder.includes(id)) {
          sectionOrder.push(id);
        }
      } else {
        const customId = ResumeNormalizer.createId('custom');
        customSections.push({
          id: customId,
          title: block.key.title,
          entries: this.customSectionParser.parse(block.lines),
        });
        sectionOrder.push(customId);
      }
    }

    if (sectionOrder.length === 0) {
      const fallbackText = lines
        .map((l) => l.trim())
        .filter(Boolean)
        .join(' ');
      if (fallbackText && !personalInfo.summary) {
        personalInfo.summary = fallbackText.slice(0, 800);
      }
      sectionOrder.push('summary', 'experience', 'projects', 'education', 'skills');
    }

    return {
      personalInfo,
      experience,
      projects,
      education,
      skills,
      customSections,
      settings: {
        template: existingSettings?.template ?? 'modern',
        accentColor: existingSettings?.accentColor ?? '#3730a3',
        fontSize: existingSettings?.fontSize ?? 'md',
        sectionOrder,
        hiddenSections: [],
      },
    };
  }

  private splitIntoSections(lines: string[]): { headerLines: string[]; blocks: RawSectionBlock[] } {
    const headerLines: string[] = [];
    const blocks: RawSectionBlock[] = [];
    let activeBlock: RawSectionBlock | null = null;

    for (const line of lines) {
      const heading = TextParsingUtils.matchSectionHeading(line);
      if (heading) {
        activeBlock = { key: heading, lines: [] };
        blocks.push(activeBlock);
        continue;
      }

      if (activeBlock) {
        activeBlock.lines.push(line);
      } else {
        headerLines.push(line);
      }
    }

    return { headerLines, blocks };
  }
}
