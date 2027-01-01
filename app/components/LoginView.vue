<script setup lang="ts">
/**
 * Acceso al panel de control.
 *
 * El formulario llama a `/api/auth/sign-in/email`, que el servidor reenvía al
 * proveedor de autenticación. Si la cuenta tiene sesión, se vuelve a la
 * ruta pedida en `?redirect=` (o al panel).
 */
const { t, locale, localePath } = useI18n()
const { signIn, pending } = useAuth()
const route = useRoute()

const email = ref('')
const password = ref('')
const error = ref('')

useSeo({
  title: computed(() => `${t('pages.auth.loginTitle')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.auth.loginSubtitle')),
  path: '/auth/signin',
  noIndex: true,
})

async function onSubmit() {
  error.value = ''

  try {
    await signIn(email.value, password.value)
  } catch {
    error.value = t('pages.auth.errors.invalid')
    return
  }

  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : null
  await navigateTo(redirect ?? localePath(locale.value, '/admin'))
}
</script>

<template>
  <div>
    <!-- Misma cabecera que el sitio público: el panel no es una isla. -->
    <SiteHeader />

    <div class="auth-wrap">
      <section class="auth-card">
        <h1 class="display text-3xl sm:text-4xl">{{ t('pages.auth.loginTitle') }}</h1>
        <p class="mt-3 text-ink-2">{{ t('pages.auth.loginSubtitle') }}</p>

        <form class="mt-8 flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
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

          <label class="flex flex-col gap-2">
            <span class="meta">{{ t('pages.auth.password') }}</span>
            <input
              v-model="password"
              class="field"
              type="password"
              name="password"
              autocomplete="current-password"
              :placeholder="t('pages.auth.passwordPlaceholder')"
              required
            >
          </label>

          <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

          <button class="btn justify-center" type="submit" :disabled="pending">
            <span>{{ pending ? t('pages.auth.working') : t('pages.auth.submitLogin') }}</span>
            <span class="btn-dot" aria-hidden="true">
              <AppIcon name="arrow-right" size="size-4" />
            </span>
          </button>
        </form>

        <div class="mt-8 flex flex-col gap-2 border-t border-[var(--line)] pt-6 text-sm">
          <NuxtLink
            class="link-underline w-fit text-ink-2 hover:text-ink"
            :to="localePath(locale, '/auth/forgot-password')"
          >
            {{ t('pages.auth.forgot') }}
          </NuxtLink>
          <p class="text-ink-2">
            {{ t('pages.auth.noAccount') }}
            <NuxtLink class="link-underline text-ink" :to="localePath(locale, '/auth/signup')">
              {{ t('pages.auth.registerLink') }}
            </NuxtLink>
          </p>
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

.auth-error {
  border: 1px solid color-mix(in oklab, var(--signal) 45%, transparent);
  border-radius: calc(var(--radius) * 0.5);
  background: color-mix(in oklab, var(--signal) 8%, transparent);
  color: var(--ink);
  font-size: 0.9rem;
  padding: 0.7rem 0.9rem;
}
</style>
