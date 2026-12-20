import type { ResumeFontSize } from '../../domain';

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
    name: 20,
    title: 10.8,
    sectionTitle: 9.8,
    itemTitle: 9.8,
    body: 9,
    small: 8.3,
    lineHeight: 1.4,
    pagePaddingV: 34,
    pagePaddingH: 40,
    sectionGap: 13,
    itemGap: 8,
    bulletGap: 2.5,
    headerGap: 15,
  },
  md: {
    name: 23,
    title: 11.5,
    sectionTitle: 10.6,
    itemTitle: 10.4,
    body: 9.8,
    small: 9,
    lineHeight: 1.44,
    pagePaddingV: 40,
    pagePaddingH: 44,
    sectionGap: 15,
    itemGap: 9.5,
    bulletGap: 3,
    headerGap: 17,
  },
  lg: {
    name: 26,
    title: 12.5,
    sectionTitle: 11.4,
    itemTitle: 11.2,
    body: 10.6,
    small: 9.6,
    lineHeight: 1.48,
    pagePaddingV: 44,
    pagePaddingH: 48,
    sectionGap: 17,
    itemGap: 11,
    bulletGap: 3.5,
    headerGap: 19,
  },
};

export const MODERN_SCALE: Record<ResumeFontSize, FontScale> = {
  sm: {
    name: 19.5,
    title: 10.2,
    sectionTitle: 9,
    itemTitle: 9.6,
    body: 8.8,
    small: 8.1,
    lineHeight: 1.4,
    pagePaddingV: 32,
    pagePaddingH: 38,
    sectionGap: 13,
    itemGap: 8,
    bulletGap: 2.6,
    headerGap: 15,
  },
  md: {
    name: 22.5,
    title: 11,
    sectionTitle: 9.6,
    itemTitle: 10.2,
    body: 9.4,
    small: 8.6,
    lineHeight: 1.45,
    pagePaddingV: 38,
    pagePaddingH: 42,
    sectionGap: 15,
    itemGap: 9.5,
    bulletGap: 3.2,
    headerGap: 17,
  },
  lg: {
    name: 25,
    title: 12,
    sectionTitle: 10.4,
    itemTitle: 11,
    body: 10.2,
    small: 9.3,
    lineHeight: 1.48,
    pagePaddingV: 42,
    pagePaddingH: 46,
    sectionGap: 17,
    itemGap: 11,
    bulletGap: 3.8,
    headerGap: 19,
  },
};
