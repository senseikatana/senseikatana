<script setup lang="ts">
/** Pie del sitio: CTA gigante, marca, copyright, privacidad, redes y vuelta arriba. */
import {
  BASED_IN_VALUE,
  CONTACT_EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  telegramShareLink,
  whatsappLink,
} from '~/data/contact'

// Año en curso. Se calcula con `Date` nativo para no depender de
// `katanakit-js`, cuyo barrel raíz arrastraba módulos de Node al cliente.
const year = new Date().getFullYear()

const { t, locale, localePath } = useI18n()

/**
 * Páginas legales del pie. Los rótulos salen del diccionario y las rutas se
 * resuelven en el idioma activo, así que el enlace nunca cambia de versión.
 */
const legalLinks = computed(() => [
  { slug: 'notice', label: t('ui.legalNotice'), to: localePath(locale.value, '/legal/notice') },
  {
    slug: 'privacy',
    label: t('ui.legalPrivacy'),
    to: localePath(locale.value, '/legal/privacy'),
  },
  { slug: 'cookies', label: t('ui.legalCookies'), to: localePath(locale.value, '/legal/cookies') },
  { slug: 'terms', label: t('ui.legalTerms'), to: localePath(locale.value, '/legal/terms') },
])
</script>

<template>
  <footer class="site-footer on-ink" data-header-tone="dark">
    <div class="shell">
      <NuxtLink
        :to="localePath(locale, '/contact')"
        data-testid="footer-contact"
        class="footer-cta group flex flex-col gap-8 border-b border-line py-16 sm:py-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:py-24"
      >
        <div class="min-w-0">
          <p class="kicker"><span class="kicker-mark">//</span>{{ t('nav.contact') }}</p>
          <span class="display display-xl mt-5 block max-w-[14ch]">
            {{ t('ui.heroCta') }}<span class="text-signal">.</span>
          </span>
        </div>
        <span class="footer-arrow shrink-0" aria-hidden="true">
          <AppIcon name="arrow-up-right" size="size-[0.45em]" />
        </span>
      </NuxtLink>

      <div
        class="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_auto] lg:gap-16 lg:py-12"
      >
        <div>
          <p class="flex items-center gap-2.5 font-display text-base font-bold tracking-tight">
            <SiteMark height="h-5" />
            Sergio Jurado
          </p>
          <p class="meta mt-3 !text-[0.68rem]">© {{ year }} · {{ t('ui.builtIn') }}</p>
          <a
            :href="`mailto:${CONTACT_EMAIL}`"
            class="footer-link mt-4 inline-block text-[0.95rem] break-all underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
            >{{ CONTACT_EMAIL }}</a
          >
        </div>

        <nav :aria-label="t('ui.elsewhereNav')">
          <p class="meta mb-4">{{ t('ui.elsewhereNav') }}</p>
          <ul class="flex flex-wrap gap-2.5">
            <li>
              <a
                :href="GITHUB_URL"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="footer-social-github"
                aria-label="GitHub"
                class="social-icon"
              >
                <GitHubIcon size="size-4" />
                <span class="sr-only">GitHub</span>
              </a>
            </li>
            <li>
              <a
                :href="LINKEDIN_URL"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="footer-social-linkedin"
                aria-label="LinkedIn"
                class="social-icon"
              >
                <LinkedInIcon size="size-4" />
                <span class="sr-only">LinkedIn</span>
              </a>
            </li>
            <li>
              <a
                :href="`mailto:${CONTACT_EMAIL}`"
                rel="noopener noreferrer"
                data-testid="footer-social-email"
                :aria-label="t('ui.email')"
                class="social-icon"
              >
                <AppIcon name="mail" size="size-4" />
                <span class="sr-only">{{ t('ui.email') }}</span>
              </a>
            </li>
            <li>
              <a
                :href="whatsappLink()"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="footer-social-whatsapp"
                aria-label="WhatsApp"
                class="social-icon"
              >
                <AppIcon name="whatsapp" size="size-4" />
                <span class="sr-only">WhatsApp</span>
              </a>
            </li>
            <li>
              <a
                :href="telegramShareLink()"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="footer-social-telegram"
                aria-label="Telegram"
                class="social-icon"
              >
                <AppIcon name="telegram" size="size-4" />
                <span class="sr-only">Telegram</span>
              </a>
            </li>
          </ul>
        </nav>

        <div class="flex flex-wrap items-start gap-3 sm:items-center lg:flex-col lg:items-end">
          <!-- Páginas legales: aviso legal, privacidad, cookies y términos. -->
          <nav :aria-label="t('ui.legal')" data-testid="footer-legal">
            <ul class="flex flex-wrap items-center gap-x-4 gap-y-1">
              <li v-for="item in legalLinks" :key="item.to">
                <NuxtLink
                  :to="item.to"
                  :data-testid="`footer-legal-${item.slug}`"
                  class="footer-link meta transition-colors hover:text-ink"
                  >{{ item.label }}</NuxtLink
                >
              </li>
            </ul>
          </nav>
          <a
            href="#top"
            data-testid="footer-back-to-top"
            :aria-label="t('ui.backToTop')"
            class="footer-link meta inline-flex items-center gap-2 transition-colors hover:text-ink"
          >
            <span class="icon-btn !size-10">
              <AppIcon name="arrow-up" size="size-4" />
            </span>
            {{ t('ui.backToTop') }}
          </a>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-4 border-t border-line py-6">
        <p class="meta !text-[0.66rem]">SenseiKatana · {{ BASED_IN_VALUE }}</p>
        <p class="meta !text-[0.66rem]">{{ t('ui.builtIn') }}</p>
      </div>
    </div>
  </footer>
</template>
