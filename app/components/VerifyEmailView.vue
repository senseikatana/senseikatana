<script setup lang="ts">
/**
 * Verificación del correo.
 *
 * El enlace de verificación llega con el resultado en la query
 * (`?error=…&token=…`). Esta página solo informa: el canje del token lo hace
 * el proveedor antes de redirigir aquí.
 */
const { t, locale, localePath } = useI18n()
const route = useRoute()

const failed = computed(() => Boolean(route.query.error))

useSeo({
  title: computed(() => `${t('pages.auth.verifyTitle')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.auth.verifySubtitle')),
  path: '/auth/verify-email',
  noIndex: true,
})
</script>

<template>
  <div>
    <!-- Misma cabecera que el sitio público: el panel no es una isla. -->
    <SiteHeader />

    <div class="auth-wrap">
      <section class="auth-card">
        <h1 class="display text-3xl sm:text-4xl">{{ t('pages.auth.verifyTitle') }}</h1>
        <p class="mt-3 text-ink-2">{{ t('pages.auth.verifySubtitle') }}</p>

        <p v-if="failed" class="auth-error mt-8" role="alert">
          {{ t('pages.auth.errors.invalidToken') }}
        </p>
        <p v-else class="auth-note mt-8">{{ t('pages.auth.verifyDone') }}</p>

        <NuxtLink class="btn mt-6 justify-center" :to="localePath(locale, '/auth/signin')">
          <span>{{ t('pages.auth.backToLogin') }}</span>
          <span class="btn-dot" aria-hidden="true">
            <AppIcon name="arrow-right" size="size-4" />
          </span>
        </NuxtLink>
      </section>
    </div>
  </div>
</template>

<style scoped>
.auth-wrap {
  min-height: calc(100svh - var(--header-h));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(2rem, 6vw, 5rem) var(--gutter);
}

.auth-card {
  width: 100%;
  max-width: 30rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  padding: clamp(1.5rem, 4vw, 2.5rem);
  box-shadow: 0 1.5rem 3rem -2.5rem rgb(13 13 12 / 0.35);
}

.auth-note {
  border: 1px solid var(--line);
  border-radius: calc(var(--radius) * 0.5);
  background: var(--paper-2);
  font-size: 0.9rem;
  padding: 0.9rem 1rem;
}

.auth-error {
  border: 1px solid color-mix(in oklab, var(--signal) 45%, transparent);
  border-radius: calc(var(--radius) * 0.5);
  background: color-mix(in oklab, var(--signal) 8%, transparent);
  color: var(--ink);
  font-size: 0.9rem;
  padding: 0.7rem 0.9rem;
}
</style>
