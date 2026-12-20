import { SECTION_META } from './constants';
import { ResumeNormalizer } from './ResumeNormalizer';
import type {
  BuiltInSectionId,
  CustomSection,
  CustomSectionEntry,
  EducationItem,
  ExperienceItem,
  ParsedResumeSummary,
  PersonalInfo,
  ProjectItem,
  ResumeData,
  ResumeSettings,
  SectionId,
  SkillGroup,
} from './types';

/**
 * Immutable domain aggregate encapsulating all Resume CRUD operations,
 * section management, visibility rules, ordering, and metadata queries.
 */
export class ResumeDocumentModel {
  private readonly data: ResumeData;

  public constructor(data: ResumeData) {
    this.data = data;
  }

  public toJSON(): ResumeData {
    return this.data;
  }

  public static reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= list.length ||
      toIndex >= list.length ||
      fromIndex === toIndex
    ) {
      return list;
    }
    const next = [...list];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    return next;
  }

  public static cleanBullets(bullets: string[]): string[] {
    return bullets.map((b) => b.trim()).filter((b) => b.length > 0);
  }

  public static formatDateRange(startDate: string, endDate: string, current?: boolean): string {
    const start = startDate.trim();
    const end = current ? 'Present' : endDate.trim();
    if (start && end) return `${start} – ${end}`;
    return start || end;
  }

  public getSectionLabel(id: SectionId): string {
    if (ResumeNormalizer.isBuiltInSection(id)) {
      return SECTION_META[id].label;
    }
    return this.data.customSections.find((s) => s.id === id)?.title.trim() || 'Untitled Section';
  }

  public getSectionDescription(id: SectionId): string {
    if (ResumeNormalizer.isBuiltInSection(id)) {
      return SECTION_META[id].description;
    }
    const section = this.data.customSections.find((s) => s.id === id);
    const count = section?.entries.length ?? 0;
    return count > 0
      ? `${count} ${count === 1 ? 'entry' : 'entries'} · Custom section`
      : 'Custom section';
  }

  public getOrderedUnHiddenSections(): SectionId[] {
    const hidden = new Set(this.data.settings.hiddenSections);
    return this.data.settings.sectionOrder.filter((id) => !hidden.has(id));
  }

  public getVisiblePrintableSections(): SectionId[] {
    return this.getOrderedUnHiddenSections().filter((sectionId) => {
      switch (sectionId) {
        case 'summary':
          return this.data.personalInfo.summary.trim().length > 0;
        case 'experience':
          return this.data.experience.some(
            (e) =>
              e.company.trim() ||
              e.role.trim() ||
              ResumeDocumentModel.cleanBullets(e.bullets).length > 0
          );
        case 'projects':
          return this.data.projects.some(
            (p) =>
              p.name.trim() ||
              p.techStack.trim() ||
              ResumeDocumentModel.cleanBullets(p.bullets).length > 0
          );
        case 'education':
          return this.data.education.some((e) => e.institution.trim() || e.degree.trim());
        case 'skills':
          return this.data.skills.some((s) => s.category.trim() || s.items.length > 0);
        default: {
          const custom = this.data.customSections.find((s) => s.id === sectionId);
          if (!custom) return false;
          return custom.entries.some(
            (entry) =>
              entry.title.trim() ||
              entry.subtitle.trim() ||
              entry.date.trim() ||
              ResumeDocumentModel.cleanBullets(entry.bullets).length > 0
          );
        }
      }
    });
  }

  public summarize(): ParsedResumeSummary {
    const sectionBadges: { label: string; count?: number }[] = [];

    for (const id of this.data.settings.sectionOrder) {
      if (id === 'summary' && this.data.personalInfo.summary.trim()) {
        sectionBadges.push({ label: 'Summary' });
      } else if (id === 'experience') {
        sectionBadges.push({ label: 'Experience', count: this.data.experience.length });
      } else if (id === 'projects') {
        sectionBadges.push({ label: 'Projects', count: this.data.projects.length });
      } else if (id === 'education') {
        sectionBadges.push({ label: 'Education', count: this.data.education.length });
      } else if (id === 'skills') {
        sectionBadges.push({ label: 'Skills', count: this.data.skills.length });
      } else {
        const custom = this.data.customSections.find((s) => s.id === id);
        if (custom) {
          sectionBadges.push({ label: custom.title, count: custom.entries.length });
        }
      }
    }

    return {
      name: this.data.personalInfo.fullName || 'Untitled Resume',
      sectionBadges,
    };
  }

  // ---- Immutable mutation methods ----

  public updatePersonalInfo(patch: Partial<PersonalInfo>): ResumeData {
    return {
      ...this.data,
      personalInfo: { ...this.data.personalInfo, ...patch },
    };
  }

  public addExperience(): { id: string; data: ResumeData } {
    const id = ResumeNormalizer.createId('exp');
    const item: ExperienceItem = {
      id,
      company: '',
      role: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      bullets: [''],
    };
    return { id, data: { ...this.data, experience: [...this.data.experience, item] } };
  }

  public updateExperience(id: string, patch: Partial<Omit<ExperienceItem, 'id'>>): ResumeData {
    return {
      ...this.data,
      experience: this.data.experience.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    };
  }

  public removeExperience(id: string): ResumeData {
    return {
      ...this.data,
      experience: this.data.experience.filter((item) => item.id !== id),
    };
  }

  public moveExperience(fromIndex: number, toIndex: number): ResumeData {
    return {
      ...this.data,
      experience: ResumeDocumentModel.reorderList(this.data.experience, fromIndex, toIndex),
    };
  }

  public addProject(): { id: string; data: ResumeData } {
    const id = ResumeNormalizer.createId('proj');
    const item: ProjectItem = {
      id,
      name: '',
      techStack: '',
      link: '',
      bullets: [''],
    };
    return { id, data: { ...this.data, projects: [...this.data.projects, item] } };
  }

  public updateProject(id: string, patch: Partial<Omit<ProjectItem, 'id'>>): ResumeData {
    return {
      ...this.data,
      projects: this.data.projects.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    };
  }

  public removeProject(id: string): ResumeData {
    return {
      ...this.data,
      projects: this.data.projects.filter((item) => item.id !== id),
    };
  }

  public moveProject(fromIndex: number, toIndex: number): ResumeData {
    return {
      ...this.data,
      projects: ResumeDocumentModel.reorderList(this.data.projects, fromIndex, toIndex),
    };
  }

  public addEducation(): { id: string; data: ResumeData } {
    const id = ResumeNormalizer.createId('edu');
    const item: EducationItem = {
      id,
      institution: '',
      degree: '',
      location: '',
      startDate: '',
      endDate: '',
      gpa: '',
    };
    return { id, data: { ...this.data, education: [...this.data.education, item] } };
  }

  public updateEducation(id: string, patch: Partial<Omit<EducationItem, 'id'>>): ResumeData {
    return {
      ...this.data,
      education: this.data.education.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    };
  }

  public removeEducation(id: string): ResumeData {
    return {
      ...this.data,
      education: this.data.education.filter((item) => item.id !== id),
    };
  }

  public moveEducation(fromIndex: number, toIndex: number): ResumeData {
    return {
      ...this.data,
      education: ResumeDocumentModel.reorderList(this.data.education, fromIndex, toIndex),
    };
  }

  public addSkillGroup(): { id: string; data: ResumeData } {
    const id = ResumeNormalizer.createId('skill');
    const item: SkillGroup = { id, category: '', items: [] };
    return { id, data: { ...this.data, skills: [...this.data.skills, item] } };
  }

  public updateSkillGroup(id: string, patch: Partial<Omit<SkillGroup, 'id'>>): ResumeData {
    return {
      ...this.data,
      skills: this.data.skills.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    };
  }

  public removeSkillGroup(id: string): ResumeData {
    return {
      ...this.data,
      skills: this.data.skills.filter((item) => item.id !== id),
    };
  }

  public moveSkillGroup(fromIndex: number, toIndex: number): ResumeData {
    return {
      ...this.data,
      skills: ResumeDocumentModel.reorderList(this.data.skills, fromIndex, toIndex),
    };
  }

  public addBuiltInSection(id: BuiltInSectionId): ResumeData {
    const alreadyPresent = this.data.settings.sectionOrder.includes(id);
    return {
      ...this.data,
      settings: {
        ...this.data.settings,
        sectionOrder: alreadyPresent
          ? this.data.settings.sectionOrder
          : [...this.data.settings.sectionOrder, id],
        hiddenSections: this.data.settings.hiddenSections.filter((s) => s !== id),
      },
    };
  }

  public addCustomSection(title: string): { id: string; data: ResumeData } {
    const id = ResumeNormalizer.createId('custom');
    const entryId = ResumeNormalizer.createId('entry');
    const section: CustomSection = {
      id,
      title: title.trim() || 'Custom Section',
      entries: [{ id: entryId, title: '', subtitle: '', date: '', bullets: [''] }],
    };
    return {
      id,
      data: {
        ...this.data,
        customSections: [...this.data.customSections, section],
        settings: {
          ...this.data.settings,
          sectionOrder: [...this.data.settings.sectionOrder, id],
        },
      },
    };
  }

  public updateCustomSectionTitle(sectionId: string, title: string): ResumeData {
    return {
      ...this.data,
      customSections: this.data.customSections.map((section) =>
        section.id === sectionId ? { ...section, title } : section
      ),
    };
  }

  public addCustomEntry(sectionId: string): { id: string; data: ResumeData } {
    const entryId = ResumeNormalizer.createId('entry');
    const entry: CustomSectionEntry = {
      id: entryId,
      title: '',
      subtitle: '',
      date: '',
      bullets: [''],
    };
    return {
      id: entryId,
      data: {
        ...this.data,
        customSections: this.data.customSections.map((section) =>
          section.id === sectionId
            ? { ...section, entries: [...section.entries, entry] }
            : section
        ),
      },
    };
  }

  public updateCustomEntry(
    sectionId: string,
    entryId: string,
    patch: Partial<Omit<CustomSectionEntry, 'id'>>
  ): ResumeData {
    return {
      ...this.data,
      customSections: this.data.customSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              entries: section.entries.map((entry) =>
                entry.id === entryId ? { ...entry, ...patch } : entry
              ),
            }
          : section
      ),
    };
  }

  public removeCustomEntry(sectionId: string, entryId: string): ResumeData {
    return {
      ...this.data,
      customSections: this.data.customSections.map((section) =>
        section.id === sectionId
          ? { ...section, entries: section.entries.filter((e) => e.id !== entryId) }
          : section
      ),
    };
  }

  public moveCustomEntry(sectionId: string, fromIndex: number, toIndex: number): ResumeData {
    return {
      ...this.data,
      customSections: this.data.customSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              entries: ResumeDocumentModel.reorderList(section.entries, fromIndex, toIndex),
            }
          : section
      ),
    };
  }

  public removeSection(id: SectionId): ResumeData {
    return {
      ...this.data,
      customSections: ResumeNormalizer.isBuiltInSection(id)
        ? this.data.customSections
        : this.data.customSections.filter((s) => s.id !== id),
      settings: {
        ...this.data.settings,
        sectionOrder: this.data.settings.sectionOrder.filter((s) => s !== id),
        hiddenSections: this.data.settings.hiddenSections.filter((s) => s !== id),
      },
    };
  }

  public updateSettings(patch: Partial<ResumeSettings>): ResumeData {
    return {
      ...this.data,
      settings: { ...this.data.settings, ...patch },
    };
  }

  public reorderSections(nextOrder: SectionId[]): ResumeData {
    return {
      ...this.data,
      settings: { ...this.data.settings, sectionOrder: nextOrder },
    };
  }

  public toggleSectionVisibility(id: SectionId): ResumeData {
    const isHidden = this.data.settings.hiddenSections.includes(id);
    return {
      ...this.data,
      settings: {
        ...this.data.settings,
        hiddenSections: isHidden
          ? this.data.settings.hiddenSections.filter((s) => s !== id)
          : [...this.data.settings.hiddenSections, id],
      },
    };
  }
}
