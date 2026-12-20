export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  techStack: string;
  link: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface CustomSectionEntry {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  bullets: string[];
}

export interface CustomSection {
  id: string;
  title: string;
  entries: CustomSectionEntry[];
}

export type ResumeTemplate = 'classic' | 'modern';
export type ResumeFontSize = 'sm' | 'md' | 'lg';
export type BuiltInSectionId = 'summary' | 'experience' | 'projects' | 'education' | 'skills';
export type SectionId = BuiltInSectionId | (string & {});

export interface ResumeSettings {
  template: ResumeTemplate;
  accentColor: string;
  fontSize: ResumeFontSize;
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  customSections: CustomSection[];
  settings: ResumeSettings;
}

export interface ParsedResumeSummary {
  name: string;
  sectionBadges: { label: string; count?: number }[];
}

export interface SectionMetadata {
  label: string;
  shortLabel: string;
  description: string;
}

export interface AccentColorPreset {
  name: string;
  value: string;
}

export interface CustomSectionPreset {
  title: string;
  description: string;
}
