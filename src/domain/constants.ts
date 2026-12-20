import type {
  AccentColorPreset,
  BuiltInSectionId,
  CustomSectionPreset,
  SectionMetadata,
} from './types';

export const STORAGE_KEY = 'open-resume-builder:v1';

export const ALL_SECTIONS: BuiltInSectionId[] = [
  'summary',
  'experience',
  'projects',
  'education',
  'skills',
];

export const BUILT_IN_SECTION_SET = new Set<string>(ALL_SECTIONS);

export const SECTION_META: Record<BuiltInSectionId, SectionMetadata> = {
  summary: {
    label: 'Professional Summary',
    shortLabel: 'Summary',
    description: 'Brief 2–3 sentence overview of your strengths and focus.',
  },
  experience: {
    label: 'Work Experience',
    shortLabel: 'Experience',
    description: 'Roles, impact bullets, and measurable achievements.',
  },
  projects: {
    label: 'Projects',
    shortLabel: 'Projects',
    description: 'Notable open-source, side, or shipped projects.',
  },
  education: {
    label: 'Education',
    shortLabel: 'Education',
    description: 'Degrees, institutions, graduation dates, and GPA.',
  },
  skills: {
    label: 'Skills',
    shortLabel: 'Skills',
    description: 'Grouped technical tools, languages, and capabilities.',
  },
};

export const CUSTOM_SECTION_PRESETS: CustomSectionPreset[] = [
  { title: 'Certifications', description: 'Licenses, credentials, and issuing organizations.' },
  { title: 'Awards & Honors', description: 'Scholarships, hackathons, and recognitions.' },
  { title: 'Languages', description: 'Spoken languages and proficiency levels.' },
  { title: 'Volunteer Experience', description: 'Community work, mentoring, or nonprofits.' },
  { title: 'Publications', description: 'Articles, papers, talks, or patents.' },
];

export const ACCENT_COLORS: AccentColorPreset[] = [
  { name: 'Indigo', value: '#3730a3' },
  { name: 'Slate', value: '#1e293b' },
  { name: 'Blue', value: '#1d4ed8' },
  { name: 'Teal', value: '#0f766e' },
  { name: 'Emerald', value: '#047857' },
  { name: 'Burgundy', value: '#9f1239' },
  { name: 'Amber', value: '#b45309' },
];
