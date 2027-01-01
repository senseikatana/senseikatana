<script setup lang="ts">
/**
 * Recuperación de contraseña: pide el correo y el proveedor envía el enlace
 * de reinicio a esa dirección.
 */
const { t, locale, localePath } = useI18n()
const { requestPasswordReset } = useAuth()
const { public: publicConfig } = useRuntimeConfig()

const email = ref('')
const sent = ref(false)
const pending = ref(false)
const error = ref('')

useSeo({
  title: computed(() => `${t('pages.auth.forgotTitle')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.auth.forgotSubtitle')),
  path: '/auth/forgot-password',
  noIndex: true,
})

async function onSubmit() {
  error.value = ''
  pending.value = true

  try {
    await requestPasswordReset(
      email.value,
      `${publicConfig.siteOrigin}${localePath(locale.value, '/auth/reset-password')}`,
    )
    sent.value = true
  } catch {
    error.value = t('pages.auth.errors.generic')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div>
    <!-- Misma cabecera que el sitio público: el panel no es una isla. -->
    <SiteHeader />

    <div class="auth-wrap">
      <section class="auth-card">
        <h1 class="display text-3xl sm:text-4xl">{{ t('pages.auth.forgotTitle') }}</h1>
        <p class="mt-3 text-ink-2">{{ t('pages.auth.forgotSubtitle') }}</p>

        <div v-if="sent" class="mt-8">
          <p class="auth-note">{{ t('pages.auth.resetEmailSent', { email }) }}</p>
        </div>

        <form v-else class="mt-8 flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
          <label class="flex flex-col gap-2">
            <span class="meta">{{ t('pages.auth.email') }}</span>
            <input
              v-model="email"
              class="field"
              type="email"
              name="email"
              autocomplete="email"
              :placeholder="t('pages.auth.emailPlaceholder')"
              required
            >
          </label>

          <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

          <button class="btn justify-center" type="submit" :disabled="pending">
            <span>{{ pending ? t('pages.auth.working') : t('pages.auth.submitForgot') }}</span>
            <span class="btn-dot" aria-hidden="true">
              <AppIcon name="arrow-right" size="size-4" />
            </span>
          </button>
        </form>

        <div class="mt-8 border-t border-[var(--line)] pt-6 text-sm">
          <NuxtLink
            class="link-underline w-fit text-ink-2 hover:text-ink"
            :to="localePath(locale, '/auth/signin')"
          >
            {{ t('pages.auth.backToLogin') }}
          </NuxtLink>
        </div>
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
