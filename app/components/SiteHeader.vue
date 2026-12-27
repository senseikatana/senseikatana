<script setup lang="ts">
/**
 * Navegación del sitio al estilo Lucenta: barra fija que cambia de tono al
 * cruzar secciones oscuras, se oculta al bajar y reaparece al subir.
 *
 * Conserva los enlaces principales con desplegables, el acceso a la paleta
 * (⌘K), el CTA de contacto y el menú móvil a pantalla completa con los
 * mismos `data-testid` que el sitio anterior.
 */
import { isAppRoute as isPanelRoute } from '~/utils/panelRoutes'

const route = useRoute()

const { theme } = useTheme()
const { locale, t, localePath } = useI18n()
const { profile } = useSiteData()
const { sections } = useNavigation()
const { public: publicConfig } = useRuntimeConfig()

const menuOpen = ref(false)
const hidden = ref(false)
const tone = ref<'light' | 'dark'>('light')
const scrolled = ref(false)
const headerEl = ref<HTMLElement | null>(null)
const toggleBtn = ref<HTMLButtonElement | null>(null)

let lastY = 0
let ticking = false

const homePath = computed(() => localePath(locale.value, '/'))

// En la zona protegida (devs, login, registro y panel) la cabecera no muestra
// la navegación del sitio público: es un subdominio aparte y solo enlaza al
// panel. El logotipo sigue llevando al home y se conservan el buscador, el
// idioma, el theme y los accesos Sign in / Sign up.
const inPanel = computed(() => isPanelRoute(route.path))
const showNav = computed(() => !inPanel.value)

// Acceso directo al panel de developers (subdominio SSR): la web pública es
// estática y no puede autenticar, así que los enlaces son absolutos hacia
// `panelOrigin` con la ruta traducida del login/registro.
const signInHref = computed(() => `${publicConfig.panelOrigin}${localePath(locale.value, '/login')}`)
const signUpHref = computed(() => `${publicConfig.panelOrigin}${localePath(locale.value, '/register')}`)

const isCurrent = (to: string) => route.path === to || route.path.startsWith(`${to}/`)

const closeMenu = () => {
  menuOpen.value = false
}

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
  if (menuOpen.value) hidden.value = false
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    toggleBtn.value?.focus()
  }
}

const updateHeader = () => {
  const y = window.scrollY

  // Cristal: al dejar de estar en el primer pantallazo, la cabecera se
  // vuelve translúcida y deja ver el contenido difuminado detrás.
  scrolled.value = y > 24

  // Tono: mira qué hay justo debajo de la cabecera.
  const headerHeight = headerEl.value?.getBoundingClientRect().height ?? 72
  const sampleY = Math.min(headerHeight + 2, window.innerHeight - 1)
  const stack = document.elementsFromPoint(window.innerWidth / 2, sampleY)
  let isDark = document.documentElement.classList.contains('dark')

  if (!isDark) {
    for (const el of stack) {
      if (!(el instanceof Element)) continue
      if (headerEl.value?.contains(el)) continue
      if (el.closest('[data-header-tone="dark"], .on-ink')) {
        isDark = true
        break
      }
      if (el.closest('[data-header-tone="light"]')) break
    }
  }
  tone.value = isDark ? 'dark' : 'light'

  // Ocultar al bajar, mostrar al subir.
  if (menuOpen.value) {
    hidden.value = false
  } else if (y > 140 && y > lastY + 4) {
    hidden.value = true
  } else if (y < lastY - 4 || y < 80) {
    hidden.value = false
  }

  lastY = y
}

const onScroll = () => {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    updateHeader()
    ticking = false
  })
}

watch(menuOpen, (open) => {
  if (import.meta.client) document.body.style.overflow = open ? 'hidden' : ''
})

watch(
  () => route.path,
  async () => {
    closeMenu()
    await nextTick()
    updateHeader()
  },
)

onMounted(() => {
  lastY = window.scrollY
  updateHeader()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', updateHeader)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', updateHeader)
  document.removeEventListener('keydown', onKeydown)
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <header
    ref="headerEl"
    class="site-header"
    :data-tone="tone"
    :data-hidden="hidden ? '' : undefined"
    :data-scrolled="scrolled ? '' : undefined"
    :data-menu-open="menuOpen ? '' : undefined"
    data-header
  >
    <div class="shell header-inner flex items-center justify-between gap-3">
      <NuxtLink
        :to="homePath"
        data-testid="nav-logo"
        :aria-label="`${profile.name} — ${profile.brand}, home`"
        class="logo header-link"
      >
        <SiteMark />
        <span class="logo-word">{{ profile.brand.toLowerCase() }}</span>
      </NuxtLink>

      <nav v-if="showNav" :aria-label="t('ui.navPrimary')" class="hidden lg:block">
        <ul class="flex items-center gap-7 whitespace-nowrap">
          <li v-for="section in sections" :key="section.id" class="group relative">
            <NuxtLink
              :to="section.to"
              :data-testid="section.testId"
              :aria-current="isCurrent(section.to) ? 'page' : undefined"
              :aria-haspopup="section.menu === 'dropdown' ? 'true' : undefined"
              class="nav-link header-link items-center gap-1 text-[0.95rem] font-medium"
            >
              <span class="roll"
                ><span :data-text="section.label">{{ section.label }}</span></span
              >
              <AppIcon
                v-if="section.menu === 'dropdown'"
                name="chevron-down"
                size="size-3"
                class="transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
              />
            </NuxtLink>

            <!-- Desplegable: lista vertical con las subpáginas de la sección. -->
            <div
              v-if="section.menu === 'dropdown' && section.children.length"
              class="invisible pointer-events-none absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition duration-200 group-hover:visible group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:opacity-100"
            >
              <ul
                class="header-menu-panel w-60 overflow-hidden rounded-[calc(var(--radius)*0.6)] border p-1.5 shadow-[0_28px_60px_-30px_rgba(0,0,0,0.45)]"
              >
                <li v-for="child in section.children" :key="child.id">
                  <NuxtLink
                    :to="child.to"
                    :data-testid="child.testId"
                    :aria-current="isCurrent(child.to) ? 'page' : undefined"
                    class="flex items-center justify-between gap-3 rounded-[calc(var(--radius)*0.45)] px-3 py-2.5 text-[0.86rem] transition-colors hover:bg-[color-mix(in_oklab,var(--fg)_8%,transparent)]"
                  >
                    <span>{{ child.label }}</span>
                    <span v-if="child.meta" class="meta !text-[0.62rem]">{{ child.meta }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </li>
        </ul>
      </nav>

      <div class="flex shrink-0 items-center gap-2">
        <PaletteTrigger />

        <a :href="signInHref" class="header-cta header-cta--ghost hidden sm:inline-flex">
          <span class="roll"
            ><span :data-text="t('ui.signIn')">{{ t('ui.signIn') }}</span></span
          >
          <span class="header-cta-dot" aria-hidden="true">
            <AppIcon name="log-in" size="size-3.5" />
          </span>
        </a>

        <a :href="signUpHref" class="header-cta hidden sm:inline-flex">
          <span class="roll"
            ><span :data-text="t('ui.signUp')">{{ t('ui.signUp') }}</span></span
          >
          <span class="header-cta-dot" aria-hidden="true">
            <AppIcon name="user-plus" size="size-3.5" />
          </span>
        </a>

        <button
          ref="toggleBtn"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          :aria-label="menuOpen ? t('ui.closeMenu') : t('ui.openMenu')"
          data-testid="nav-menu-toggle"
          class="header-menu header-link lg:hidden"
          @click="toggleMenu"
        >
          <span class="sr-only">{{ menuOpen ? t('ui.closeMenu') : t('ui.openMenu') }}</span>
          <span aria-hidden="true" class="menu-lines">
            <span
              :class="menuOpen ? 'translate-y-[0.56rem] rotate-45' : ''"
              class="transition-transform duration-300"
            />
            <span :class="menuOpen ? 'opacity-0' : ''" class="transition-opacity duration-200" />
            <span
              :class="menuOpen ? '-translate-y-[0.56rem] -rotate-45 !w-full' : ''"
              class="transition-transform duration-300"
            />
          </span>
        </button>
      </div>

      <span class="sr-only" role="status" aria-live="polite">{{
        theme === 'dark' ? t('ui.themeDark') : t('ui.themeLight')
      }}</span>
    </div>

    <Teleport to="body">
      <div
        v-if="menuOpen"
        id="mobile-menu"
        class="menu-panel lg:hidden"
        role="dialog"
        aria-modal="true"
        :aria-label="t('ui.navMobile')"
      >
        <div class="shell flex min-h-full flex-col justify-between gap-10 py-8">
          <nav v-if="showNav" :aria-label="t('ui.navMobile')">
            <ul>
              <li
                v-for="(section, index) in sections"
                :key="section.id"
                class="menu-item"
                :style="{ '--i': index }"
              >
                <NuxtLink
                  :to="section.to"
                  :data-testid="`mobile-nav-link-${section.testId.replace('nav-link-', '')}`"
                  :aria-current="isCurrent(section.to) ? 'page' : undefined"
                  class="menu-link display"
                  @click="closeMenu"
                >
                  <span class="meta shrink-0 !text-[0.7rem]">{{
                    String(index + 1).padStart(2, '0')
                  }}</span>
                  <span>{{ section.label }}</span>
                </NuxtLink>
                <ul
                  v-if="section.menu === 'dropdown' && section.children.length"
                  class="mb-5 ml-12 flex flex-col gap-1"
                >
                  <li v-for="child in section.children" :key="child.id">
                    <NuxtLink
                      :to="child.to"
                      :data-testid="`mobile-nav-link-${child.testId}`"
                      class="menu-sub-link text-[0.92rem]"
                      @click="closeMenu"
                    >
                      <span>{{ child.label }}</span>
                      <span v-if="child.meta" class="meta !text-[0.6rem]">{{ child.meta }}</span>
                    </NuxtLink>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>

          <div class="flex flex-wrap items-center gap-4 border-t border-line pt-6">
            <a :href="signInHref" class="btn btn-ghost" @click="closeMenu">
              {{ t('ui.signIn') }}
              <AppIcon name="log-in" size="size-4" />
            </a>
            <a :href="signUpHref" class="btn" @click="closeMenu">
              {{ t('ui.signUp') }}
              <span class="btn-dot" aria-hidden="true">
                <AppIcon name="user-plus" size="size-4" />
              </span>
            </a>
            <span class="meta">{{ profile.availability }}</span>
          </div>
        </div>
      </div>
    </Teleport>

    <CommandPalette />
  </header>
</template>
