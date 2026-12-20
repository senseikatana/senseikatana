import {
  Accessibility,
  Blocks,
  Code2,
  Compass,
  Gauge,
  LineChart,
  Monitor,
  PanelsTopLeft,
  PenLine,
  PlugZap,
  type LucideIcon,
} from 'lucide-react';
import { defaultLang, useTranslations, type Translation } from '@/features/core/i18n';

/**
 * Content now lives in src/data/{en,es,ca}.json (single source of truth).
 * This module keeps the icon map and the non-translatable types, and exposes
 * a locale-aware accessor plus backward-compatible English defaults so the
 * existing `import { profile } from '@/features/site/lib/portfolio-data'` call sites keep
 * working until they are migrated to `useTranslations`.
 */

export interface Stat {
  value: string;
  suffix?: string;
  label: string;
}

export interface Fact {
  label: string;
  value: string;
}

export interface TimelineEntry {
  role: string;
  org: string;
  years: string;
  description: string;
}

export interface EducationEntry {
  program: string;
  school: string;
  year: string;
}

export interface Service {
  slug: string;
  title: string;
  description: string;
  icon: string;
}

export interface PortfolioData {
  profile: Translation['profile'];
  techChips: string[];
  craftChips: string[];
  stats: Stat[];
  manifesto: string[];
  facts: Fact[];
  timeline: TimelineEntry[];
  education: EducationEntry[];
}

/** Icons a service in src/content/services can name in its `icon` field. */
export const SERVICE_ICONS: Record<string, LucideIcon> = {
  compass: Compass,
  code: Code2,
  blocks: Blocks,
  accessibility: Accessibility,
  'line-chart': LineChart,
  'pen-line': PenLine,
  monitor: Monitor,
  'panels-top-left': PanelsTopLeft,
  'plug-zap': PlugZap,
  gauge: Gauge,
};

export function serviceIcon(name: string): LucideIcon {
  return SERVICE_ICONS[name] ?? Compass;
}

/** Locale-aware portfolio content, resolved from the JSON translation tables. */
export function getPortfolioData(locale: string | undefined = defaultLang): PortfolioData {
  const t = useTranslations(locale);
  return {
    profile: t.profile,
    techChips: t.techChips,
    craftChips: t.craftChips,
    stats: t.stats,
    manifesto: t.manifesto,
    facts: t.facts,
    timeline: t.timeline,
    education: t.education,
  };
}

// Backward-compatible English defaults (the JSON stays the single source of truth).
const en = getPortfolioData('en');

export const profile = en.profile;
export const techChips = en.techChips;
export const craftChips = en.craftChips;
export const stats = en.stats;
export const manifesto = en.manifesto;
export const facts = en.facts;
export const timeline = en.timeline;
export const education = en.education;
