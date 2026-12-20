import type { ResumeFontSize } from '../../domain';

export const US_LETTER_WIDTH_PT = 612;
export const US_LETTER_HEIGHT_PT = 792;

export interface FontScale {
  name: number;
  title: number;
  sectionTitle: number;
  itemTitle: number;
  body: number;
  small: number;
  lineHeight: number;
  pagePaddingV: number;
  pagePaddingH: number;
  sectionGap: number;
  itemGap: number;
  bulletGap: number;
  headerGap: number;
}

export const CLASSIC_SCALE: Record<ResumeFontSize, FontScale> = {
  sm: {
    name: 19,
    title: 10.2,
    sectionTitle: 9.2,
    itemTitle: 9.2,
    body: 8.5,
    small: 7.9,
    lineHeight: 1.32,
    pagePaddingV: 26,
    pagePaddingH: 34,
    sectionGap: 9.5,
    itemGap: 5.5,
    bulletGap: 1.8,
    headerGap: 11,
  },
  md: {
    name: 21,
    title: 10.8,
    sectionTitle: 9.8,
    itemTitle: 9.8,
    body: 9.1,
    small: 8.4,
    lineHeight: 1.35,
    pagePaddingV: 30,
    pagePaddingH: 38,
    sectionGap: 11,
    itemGap: 6.5,
    bulletGap: 2.2,
    headerGap: 12.5,
  },
  lg: {
    name: 24,
    title: 11.8,
    sectionTitle: 10.8,
    itemTitle: 10.6,
    body: 10,
    small: 9.2,
    lineHeight: 1.44,
    pagePaddingV: 38,
    pagePaddingH: 44,
    sectionGap: 14,
    itemGap: 9,
    bulletGap: 3,
    headerGap: 16,
  },
};

export const MODERN_SCALE: Record<ResumeFontSize, FontScale> = {
  sm: {
    name: 18.5,
    title: 9.8,
    sectionTitle: 8.5,
    itemTitle: 9,
    body: 8.2,
    small: 7.6,
    lineHeight: 1.32,
    pagePaddingV: 24,
    pagePaddingH: 32,
    sectionGap: 9.5,
    itemGap: 5.5,
    bulletGap: 1.8,
    headerGap: 11,
  },
  md: {
    name: 20.5,
    title: 10.4,
    sectionTitle: 9.1,
    itemTitle: 9.5,
    body: 8.8,
    small: 8,
    lineHeight: 1.36,
    pagePaddingV: 28,
    pagePaddingH: 36,
    sectionGap: 11,
    itemGap: 6.5,
    bulletGap: 2.2,
    headerGap: 12.5,
  },
  lg: {
    name: 23.5,
    title: 11.5,
    sectionTitle: 10,
    itemTitle: 10.5,
    body: 9.8,
    small: 8.9,
    lineHeight: 1.44,
    pagePaddingV: 36,
    pagePaddingH: 42,
    sectionGap: 14,
    itemGap: 9,
    bulletGap: 3.2,
    headerGap: 16,
  },
};
