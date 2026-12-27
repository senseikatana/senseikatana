<script setup lang="ts">
/**
 * Página de error de Nuxt (404 y errores del servidor).
 *
 * Sigue el sistema visual del sitio: cabecera fija, kicker, título display,
 * CTA al inicio y pie. Los textos viven en `error.*` del diccionario i18n.
 */
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const { t, locale, localePath } = useI18n()

const isNotFound = computed(() => props.error.statusCode === 404)

const title = computed(() =>
  isNotFound.value ? t('error.notFoundTitle') : t('error.genericTitle'),
)
const body = computed(() =>
  isNotFound.value ? t('error.notFoundBody') : t('error.genericBody'),
)
const code = computed(() => props.error.statusCode || 500)

useSeo({
  title: computed(() =>
    isNotFound.value ? t('error.notFoundSeo') : t('error.genericTitle'),
  ),
  description: body,
  path: '/',
  noIndex: true,
})

function goHome() {
  clearError({ redirect: localePath(locale.value, '/') })
}
</script>

<template>
  <div class="min-h-dvh">
    <SiteHeader />

    <main class="page-shell flex min-h-[70dvh] flex-col items-start justify-center pt-6 pb-20 sm:pt-10">
      <p class="kicker">
        <span class="kicker-mark">//</span>{{ isNotFound ? '404' : String(code) }}
      </p>
      <h1 class="display display-xl reveal mt-5 max-w-4xl">
        {{ title }}<span class="text-signal">.</span>
      </h1>
      <p class="lead mt-6 max-w-2xl">{{ body }}</p>
      <button type="button" class="btn group mt-10" data-testid="error-home" @click="goHome">
        {{ t('error.notFoundCta') }}
        <span class="btn-dot" aria-hidden="true">
          <AppIcon name="arrow-right" size="size-4" />
        </span>
      </button>
    </main>

    <SiteFooter />
  </div>
</template>
