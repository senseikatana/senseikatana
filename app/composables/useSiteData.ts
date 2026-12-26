/**
 * Datos de perfil del sitio (heredados del repositorio original) agrupados
 * para que las páginas los consuman con una sola fuente de verdad.
 *
 * Los valores salen del diccionario del idioma activo, así que las páginas
 * traducidas muestran la misma información en español o catalán.
 */
export interface SiteStat {
  value: string
  label: string
}

export interface SiteFact {
  label: string
  value: string
}

export interface TimelineEntry {
  role: string
  org: string
  years: string
  description: string
}

export interface EducationEntry {
  program: string
  school: string
  year: string
}

export function useSiteData() {
  const { dictionary } = useI18n()

  return {
    profile: computed(() => dictionary.value.profile),
    techChips: computed(() => dictionary.value.techChips),
    craftChips: computed(() => dictionary.value.craftChips),
    stats: computed(() => dictionary.value.stats as SiteStat[]),
    manifesto: computed(() => dictionary.value.manifesto),
    facts: computed(() => dictionary.value.facts as SiteFact[]),
    timeline: computed(() => dictionary.value.timeline as TimelineEntry[]),
    education: computed(() => dictionary.value.education as EducationEntry[]),
    seo: computed(() => dictionary.value.seo),
    ui: computed(() => dictionary.value.ui),
  }
}

/** Slug estable para los `data-testid` de la línea de tiempo. */
export function timelineTestId(entry: TimelineEntry): string {
  const slug = `${entry.org} ${entry.role}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `timeline-entry-${slug}`
}
