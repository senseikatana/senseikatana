import { fetchBlogPosts, fetchServices, fetchWorks } from './useLocalizedContent'
import { formatShortDate } from '~/utils/formatPostDate'

/**
 * Estructura de navegación del sitio.
 *
 * El menú tiene un máximo de siete entradas de primer nivel; todo lo demás
 * cuelga de un submenú o del panel de búsqueda rápida (⌘K). Aquí se declara
 * una sola vez y la consumen tanto la cabecera como la paleta de comandos.
 */

export interface NavLink {
  id: string
  label: string
  to: string
  /** Texto corto bajo el título, cuando la entrada lo merece. */
  description?: string
  /** Dato monocromo a la derecha: año, duración, cliente… */
  meta?: string
  testId?: string
  icon?: string
}

export interface NavSection {
  id: string
  label: string
  to: string
  testId: string
  icon?: string
  /**
   * `none`: la sección es un enlace plano a su página.
   * `dropdown`: la sección abre un desplegable con sus subpáginas.
   */
  menu: 'none' | 'dropdown'
  children: NavLink[]
}

export interface PaletteAction {
  id: string
  label: string
  group: string
  to?: string
  hint?: string
  run?: () => void
  /** Codigo de idioma, para pintar su bandera en la paleta. */
  flag?: string
}

export function useNavigation() {
  const { t, locale, localePath } = useI18n()
  const { theme, toggleTheme } = useTheme()

  const { data: works } = useAsyncData(
    `nav-works-${locale.value}`,
    () => fetchWorks(locale.value),
    {
      watch: [locale],
    },
  )
  const { data: services } = useAsyncData(
    `nav-services-${locale.value}`,
    () => fetchServices(locale.value),
    { watch: [locale] },
  )
  const { data: posts } = useAsyncData(
    `nav-posts-${locale.value}`,
    async () => (await fetchBlogPosts(locale.value)).slice(0, 4),
    { watch: [locale] },
  )

  const workLinks = computed<NavLink[]>(() =>
    (works.value ?? []).map((work) => ({
      id: `work-${work.path}`,
      label: work.title,
      to: work.path,
      description: work.summary || undefined,
      meta: [work.year, work.category].filter(Boolean).join(' · '),
      testId: `nav-work-${work.path.split('/').filter(Boolean).pop()}`,
    })),
  )

  const serviceLinks = computed<NavLink[]>(() =>
    (services.value ?? []).map((service) => ({
      id: `service-${service.path}`,
      label: service.title,
      to: service.path,
      description: service.summary || undefined,
      testId: `nav-service-${service.path.split('/').filter(Boolean).pop()}`,
    })),
  )

  const postLinks = computed<NavLink[]>(() =>
    (posts.value ?? []).map((post) => ({
      id: `post-${post.path}`,
      label: post.title,
      to: post.path,
      description: post.description || undefined,
      meta: [formatShortDate(post.date ?? '', locale.value), post.readingTime ?? '']
        .filter(Boolean)
        .join(' · '),
      testId: `nav-post-${post.path.split('/').filter(Boolean).pop()}`,
    })),
  )

  const resourceLinks = computed<NavLink[]>(() => [
    {
      id: 'resource-overview',
      label: t('nav.resourcesOverview'),
      to: localePath(locale.value, '/resources'),
      description: t('ui.resourcesOverviewDesc'),
      testId: 'nav-affiliate-overview',
    },
    {
      id: 'resource-products',
      label: t('nav.resourcesProducts'),
      to: localePath(locale.value, '/resources/products'),
      description: t('ui.resourcesProductsDesc'),
      testId: 'nav-affiliate-recommended-products',
    },
    {
      id: 'resource-second-hand',
      label: t('nav.resourcesSecondHand'),
      to: localePath(locale.value, '/resources/second-hand'),
      description: t('ui.resourcesSecondHandDesc'),
      testId: 'nav-resources-second-hand',
    },
    {
      id: 'resource-how-i-choose',
      label: t('nav.resourcesHowIChoose'),
      to: localePath(locale.value, '/resources/how-i-choose'),
      description: t('ui.resourcesHowIChooseDesc'),
      testId: 'nav-affiliate-how-i-choose',
    },
    {
      id: 'resource-faq',
      label: t('nav.resourcesFaq'),
      to: localePath(locale.value, '/resources/faq'),
      description: t('ui.resourcesFaqDesc'),
      testId: 'nav-affiliate-faq',
    },
  ])

  /** Las siete entradas de primer nivel del menú. */
  const sections = computed<NavSection[]>(() => [
    {
      id: 'work',
      label: t('nav.works'),
      to: localePath(locale.value, '/works'),
      testId: 'nav-link-works',
      icon: 'blocks',
      menu: 'none',
      children: workLinks.value,
    },
    {
      id: 'services',
      label: t('nav.services'),
      to: localePath(locale.value, '/services'),
      testId: 'nav-link-services',
      icon: 'gauge',
      menu: 'none',
      children: serviceLinks.value,
    },
    {
      id: 'journal',
      label: t('nav.journal'),
      to: localePath(locale.value, '/blog'),
      testId: 'nav-link-blog',
      icon: 'notebook-pen',
      menu: 'none',
      children: postLinks.value,
    },
    {
      id: 'resources',
      label: t('nav.resources'),
      to: localePath(locale.value, '/resources'),
      testId: 'nav-link-affiliate',
      icon: 'package',
      menu: 'dropdown',
      children: resourceLinks.value,
    },
    {
      id: 'about',
      label: t('nav.about'),
      to: localePath(locale.value, '/about'),
      testId: 'nav-link-about',
      icon: 'user',
      menu: 'none',
      children: [],
    },
  ])

  /** Acciones sin destino: también aparecen en la paleta de comandos. */
  const actions = computed<PaletteAction[]>(() => [
    {
      id: 'action-theme',
      label: theme.value === 'dark' ? t('ui.light') : t('ui.dark'),
      group: t('ui.paletteActions'),
      hint: t('ui.hintToggleTheme'),
      run: toggleTheme,
    },
    {
      id: 'action-contact',
      label: t('nav.contact'),
      group: t('ui.paletteActions'),
      to: localePath(locale.value, '/contact'),
      hint: t('ui.hintSayHi'),
    },
  ])

  /** Índice plano para la paleta: todo lo que se puede abrir con el teclado. */
  const searchIndex = computed<PaletteAction[]>(() => {
    const entries: PaletteAction[] = []

    for (const section of sections.value) {
      entries.push({
        id: `section-${section.id}`,
        label: section.label,
        group: t('ui.paletteSections'),
        to: section.to,
      })
      for (const child of section.children) {
        entries.push({
          id: child.id,
          label: child.label,
          group: section.label,
          to: child.to,
          hint: child.meta,
        })
      }
    }

    entries.push(...actions.value)
    return entries
  })

  return { sections, actions, searchIndex }
}
