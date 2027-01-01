<script setup lang="ts">
/**
 * Reinicio de contraseña.
 *
 * El enlace que llega por correo apunta a esta ruta con el token en la query
 * (`?token=…`). El token se canjea contra el proveedor y se abre sesión con
 * la nueva contraseña.
 */
const { t, locale, localePath } = useI18n()
const route = useRoute()

const password = ref('')
const confirmation = ref('')
const pending = ref(false)
const done = ref(false)
const error = ref('')

const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))

useSeo({
  title: computed(() => `${t('pages.auth.resetTitle')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.auth.resetSubtitle')),
  path: '/auth/reset-password',
  noIndex: true,
})

async function onSubmit() {
  error.value = ''

  if (password.value !== confirmation.value) {
    error.value = t('pages.auth.errors.mismatch')
    return
  }

  pending.value = true
  try {
    await $fetch('/api/auth/reset-password', {
      method: 'POST',
      body: { token: token.value, newPassword: password.value },
    })
    done.value = true
  } catch {
    error.value = t('pages.auth.errors.invalidToken')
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
        <h1 class="display text-3xl sm:text-4xl">{{ t('pages.auth.resetTitle') }}</h1>
        <p class="mt-3 text-ink-2">{{ t('pages.auth.resetSubtitle') }}</p>

        <div v-if="done" class="mt-8">
          <p class="auth-note">{{ t('pages.auth.resetDone') }}</p>
          <NuxtLink class="btn mt-6 justify-center" :to="localePath(locale, '/auth/signin')">
            <span>{{ t('pages.auth.backToLogin') }}</span>
            <span class="btn-dot" aria-hidden="true">
              <AppIcon name="arrow-right" size="size-4" />
            </span>
          </NuxtLink>
        </div>

        <form v-else class="mt-8 flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
          <p v-if="!token" class="auth-error" role="alert">
            {{ t('pages.auth.errors.invalidToken') }}
          </p>

          <label class="flex flex-col gap-2">
            <span class="meta">{{ t('pages.auth.newPassword') }}</span>
            <input
              v-model="password"
              class="field"
              type="password"
              name="password"
              autocomplete="new-password"
              :placeholder="t('pages.auth.passwordPlaceholder')"
              required
            >
          </label>

          <label class="flex flex-col gap-2">
            <span class="meta">{{ t('pages.auth.confirmPassword') }}</span>
            <input
              v-model="confirmation"
              class="field"
              type="password"
              name="confirmation"
              autocomplete="new-password"
              :placeholder="t('pages.auth.passwordPlaceholder')"
              required
            >
          </label>

          <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

          <button class="btn justify-center" type="submit" :disabled="pending || !token">
            <span>{{ pending ? t('pages.auth.working') : t('pages.auth.submitReset') }}</span>
            <span class="btn-dot" aria-hidden="true">
              <AppIcon name="arrow-right" size="size-4" />
            </span>
          </button>
        </form>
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
