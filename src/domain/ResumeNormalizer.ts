import { ALL_SECTIONS, BUILT_IN_SECTION_SET } from './constants';
import type { CustomSection, ResumeData, SectionId } from './types';

/**
 * Validates and normalizes untrusted JSON/localStorage payloads into a safe ResumeData structure.
 */
export class ResumeNormalizer {
  private static readonly HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

  public static createId(prefix: string): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
    }
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  public static isBuiltInSection(id: SectionId): id is (typeof ALL_SECTIONS)[number] {
    return BUILT_IN_SECTION_SET.has(id);
  }

  public static normalize(input: unknown): ResumeData | null {
    if (!this.isRecord(input) || !this.isRecord(input.personalInfo)) {
      return null;
    }

    const p = input.personalInfo;

    const experience = Array.isArray(input.experience)
      ? input.experience.filter(this.isRecord).map((item) => ({
          id: this.asString(item.id) || this.createId('exp'),
          company: this.asString(item.company),
          role: this.asString(item.role),
          location: this.asString(item.location),
          startDate: this.asString(item.startDate),
          endDate: this.asString(item.endDate),
          current: Boolean(item.current),
          bullets: this.asStringArray(item.bullets),
        }))
      : [];

    const projects = Array.isArray(input.projects)
      ? input.projects.filter(this.isRecord).map((item) => ({
          id: this.asString(item.id) || this.createId('proj'),
          name: this.asString(item.name),
          techStack: this.asString(item.techStack),
          link: this.asString(item.link),
          bullets: this.asStringArray(item.bullets),
        }))
      : [];

    const education = Array.isArray(input.education)
      ? input.education.filter(this.isRecord).map((item) => ({
          id: this.asString(item.id) || this.createId('edu'),
          institution: this.asString(item.institution),
          degree: this.asString(item.degree),
          location: this.asString(item.location),
          startDate: this.asString(item.startDate),
          endDate: this.asString(item.endDate),
          gpa: this.asString(item.gpa),
        }))
      : [];

    const skills = Array.isArray(input.skills)
      ? input.skills.filter(this.isRecord).map((item) => ({
          id: this.asString(item.id) || this.createId('skill'),
          category: this.asString(item.category),
          items: this.asStringArray(item.items),
        }))
      : [];

    const customSections: CustomSection[] = Array.isArray(input.customSections)
      ? input.customSections.filter(this.isRecord).map((section) => ({
          id: this.asString(section.id) || this.createId('custom'),
          title: this.asString(section.title) || 'Custom Section',
          entries: Array.isArray(section.entries)
            ? section.entries.filter(this.isRecord).map((entry) => ({
                id: this.asString(entry.id) || this.createId('entry'),
                title: this.asString(entry.title),
                subtitle: this.asString(entry.subtitle),
                date: this.asString(entry.date),
                bullets: this.asStringArray(entry.bullets),
              }))
            : [],
        }))
      : [];

    const customIdSet = new Set(customSections.map((s) => s.id));
    const isValidSectionId = (id: string): id is SectionId =>
      this.isBuiltInSection(id) || customIdSet.has(id);

    const rawSettings = this.isRecord(input.settings) ? input.settings : {};
    const template = rawSettings.template === 'modern' ? 'modern' : 'classic';
    const fontSize =
      rawSettings.fontSize === 'sm' || rawSettings.fontSize === 'lg'
        ? rawSettings.fontSize
        : 'md';
    const accentColor =
      typeof rawSettings.accentColor === 'string' &&
      this.HEX_COLOR_REGEX.test(rawSettings.accentColor)
        ? rawSettings.accentColor
        : '#1e293b';

    const hasExplicitOrder = Array.isArray(rawSettings.sectionOrder);
    const rawOrder = hasExplicitOrder
      ? (rawSettings.sectionOrder as unknown[]).filter(
          (id): id is SectionId => typeof id === 'string' && isValidSectionId(id)
        )
      : [...ALL_SECTIONS];

    const dedupedOrder: SectionId[] = [];
    for (const id of rawOrder) {
      if (!dedupedOrder.includes(id)) dedupedOrder.push(id);
    }
    if (!hasExplicitOrder) {
      for (const id of ALL_SECTIONS) {
        if (!dedupedOrder.includes(id)) dedupedOrder.push(id);
      }
    }
    for (const section of customSections) {
      if (!dedupedOrder.includes(section.id)) dedupedOrder.push(section.id);
    }

    const hiddenSections = Array.isArray(rawSettings.hiddenSections)
      ? Array.from(
          new Set(
            rawSettings.hiddenSections.filter(
              (id): id is SectionId => typeof id === 'string' && dedupedOrder.includes(id)
            )
          )
        )
      : [];

    return {
      personalInfo: {
        fullName: this.asString(p.fullName),
        jobTitle: this.asString(p.jobTitle),
        email: this.asString(p.email),
        phone: this.asString(p.phone),
        location: this.asString(p.location),
        website: this.asString(p.website),
        linkedin: this.asString(p.linkedin),
        github: this.asString(p.github),
        summary: this.asString(p.summary),
      },
      experience,
      projects,
      education,
      skills,
      customSections,
      settings: {
        template,
        accentColor,
        fontSize,
        sectionOrder: dedupedOrder,
        hiddenSections,
      },
    };
  }

  private static isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private static asString(value: unknown, fallback = ''): string {
    return typeof value === 'string' ? value : fallback;
  }

  private static asStringArray(value: unknown): string[] {
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is string => typeof item === 'string');
  }
}
