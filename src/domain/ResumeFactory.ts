import { ALL_SECTIONS } from './constants';
import type { ResumeData } from './types';

/**
 * Factory creating clean empty or realistic sample ResumeData instances.
 */
export class ResumeFactory {
  public static createEmpty(): ResumeData {
    return {
      personalInfo: {
        fullName: '',
        jobTitle: '',
        email: '',
        phone: '',
        location: '',
        website: '',
        linkedin: '',
        github: '',
        summary: '',
      },
      experience: [],
      projects: [],
      education: [],
      skills: [],
      customSections: [],
      settings: {
        template: 'classic',
        accentColor: '#1e293b',
        fontSize: 'md',
        sectionOrder: [...ALL_SECTIONS],
        hiddenSections: [],
      },
    };
  }

  public static createSample(): ResumeData {
    return {
      personalInfo: {
        fullName: 'Maya Patel',
        jobTitle: 'Senior Full-Stack Software Engineer',
        email: 'maya.patel@example.com',
        phone: '+1 (415) 555-0194',
        location: 'San Francisco, CA',
        website: 'mayapatel.dev',
        linkedin: 'linkedin.com/in/mayapatel-dev',
        github: 'github.com/mayapatel',
        summary:
          'Product-minded full-stack engineer with 6+ years of experience building reliable web platforms, accessible design systems, and low-latency APIs. Focused on measurable performance improvements, pragmatic architecture, and shipping high-craft user experiences.',
      },
      experience: [
        {
          id: 'exp-1',
          company: 'Northstar Analytics',
          role: 'Senior Software Engineer',
          location: 'San Francisco, CA',
          startDate: 'Mar 2023',
          endDate: 'Present',
          current: true,
          bullets: [
            'Architected a real-time query workspace in React, TypeScript, and WebSockets serving 45,000+ monthly active users with sub-150ms interaction latency.',
            'Reduced initial bundle size by 41% and improved Largest Contentful Paint from 3.4s to 1.6s through route-level code splitting and server-driven caching.',
            'Mentored 4 engineers across frontend and API teams, establishing automated visual regression checks and concise RFC design reviews.',
          ],
        },
        {
          id: 'exp-2',
          company: 'Harbor Health Technologies',
          role: 'Software Engineer',
          location: 'Seattle, WA',
          startDate: 'Jun 2020',
          endDate: 'Feb 2023',
          current: false,
          bullets: [
            'Built HIPAA-compliant patient intake and scheduling workflows in Node.js, PostgreSQL, and React, cutting average clinic check-in time by 32%.',
            'Designed a reusable WCAG 2.1 AA component library adopted across 5 internal products, lowering UI defect rates by 28%.',
            'Automated CI/CD pipelines and containerized staging previews using Docker and GitHub Actions, shrinking release cycles from bi-weekly to daily.',
          ],
        },
      ],
      projects: [
        {
          id: 'proj-1',
          name: 'QueryLens SQL Explorer',
          techStack: 'TypeScript, React, DuckDB-WASM, Tailwind CSS',
          link: 'github.com/mayapatel/querylens',
          bullets: [
            'Created a zero-backend browser tool allowing analysts to inspect 500MB+ CSV and Parquet files locally with zero server uploads.',
            'Grew to 1,800+ GitHub stars and 6,000+ monthly sessions after launching on Hacker News.',
          ],
        },
        {
          id: 'proj-2',
          name: 'A11yDiff CLI',
          techStack: 'Node.js, Playwright, Axe-core',
          link: 'github.com/mayapatel/a11ydiff',
          bullets: [
            'Developed a lightweight CLI that compares accessibility audit snapshots across pull requests and posts concise remediation summaries.',
            'Adopted by 30+ open-source documentation sites to prevent contrast and keyboard navigation regressions.',
          ],
        },
      ],
      education: [
        {
          id: 'edu-1',
          institution: 'University of Washington',
          degree: 'B.S. in Computer Science',
          location: 'Seattle, WA',
          startDate: 'Sep 2016',
          endDate: 'Jun 2020',
          gpa: '3.82 / 4.0',
        },
      ],
      skills: [
        {
          id: 'skill-1',
          category: 'Languages',
          items: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'HTML/CSS'],
        },
        {
          id: 'skill-2',
          category: 'Frontend',
          items: ['React', 'Next.js', 'Tailwind CSS', 'Zustand', 'Accessibility (WCAG)'],
        },
        {
          id: 'skill-3',
          category: 'Backend & Data',
          items: ['Node.js', 'Express', 'PostgreSQL', 'Redis', 'REST & GraphQL'],
        },
        {
          id: 'skill-4',
          category: 'Infrastructure & Tools',
          items: ['Docker', 'AWS', 'GitHub Actions', 'Playwright', 'Git'],
        },
      ],
      customSections: [],
      settings: {
        template: 'modern',
        accentColor: '#3730a3',
        fontSize: 'md',
        sectionOrder: [...ALL_SECTIONS],
        hiddenSections: [],
      },
    };
  }
}
