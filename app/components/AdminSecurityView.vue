<script setup lang="ts">
/**
 * Seguridad: cambio de contraseña, verificación del correo y sesiones
 * abiertas (se pueden revocar una a una).
 */
const { t } = useI18n()
const { user, changePassword, sendVerificationEmail } = useAuth()

const requestFetch = useRequestFetch()

const currentPassword = ref('')
const newPassword = ref('')
const confirmation = ref('')
const pending = ref(false)
const notice = ref('')
const error = ref('')

interface SessionInfo {
  id: string
  token: string
  createdAt: string
  expiresAt: string
  userAgent?: string | null
  ipAddress?: string | null
}

const { data: sessions, refresh: refreshSessions } = await useAsyncData(
  'security-sessions',
  async () => {
    try {
      return await requestFetch<SessionInfo[]>('/api/auth/list-sessions')
    } catch {
      return [] as SessionInfo[]
    }
  },
)

useSeo({
  title: computed(() => `${t('pages.admin.security.title')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.admin.security.lead')),
  path: '/admin/security',
  noIndex: true,
})

async function onChangePassword() {
  notice.value = ''
  error.value = ''

  if (newPassword.value !== confirmation.value) {
    error.value = t('pages.auth.errors.mismatch')
    return
  }

  pending.value = true
  try {
    await changePassword(currentPassword.value, newPassword.value)
    currentPassword.value = ''
    newPassword.value = ''
    confirmation.value = ''
    notice.value = t('pages.admin.security.passwordChanged')
    await refreshSessions()
  } catch {
    error.value = t('pages.admin.security.wrongPassword')
  } finally {
    pending.value = false
  }
}

async function onVerifyEmail() {
  notice.value = ''
  error.value = ''
  const { public: publicConfig } = useRuntimeConfig()
  try {
    await sendVerificationEmail(
      user.value?.email ?? '',
      `${publicConfig.siteOrigin}/auth/verify-email`,
    )
    notice.value = t('pages.admin.security.verificationSent')
  } catch {
    error.value = t('pages.auth.errors.generic')
  }
}

/** Revoca una sesión concreta: el proveedor espera el token, no el id. */
async function onRevoke(sessionToken: string) {
  error.value = ''
  try {
    await requestFetch('/api/auth/revoke-session', {
      method: 'POST',
      body: { token: sessionToken },
    })
    await refreshSessions()
  } catch {
    error.value = t('pages.auth.errors.generic')
  }
}

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'
</script>

<template>
  <div>
    <p class="meta text-signal">{{ t('pages.admin.kicker') }}</p>
    <h1 class="display mt-3 text-3xl sm:text-4xl">{{ t('pages.admin.security.title') }}</h1>
    <p class="mt-3 max-w-2xl text-ink-2">{{ t('pages.admin.security.lead') }}</p>

    <div class="mt-10 grid gap-5 lg:grid-cols-2">
      <!-- Contraseña -->
      <section class="panel-card">
        <h2 class="panel-card__title">
          <AppIcon name="key" size="size-4" />
          {{ t('pages.admin.security.password') }}
        </h2>

        <form class="mt-5 flex flex-col gap-4" novalidate @submit.prevent="onChangePassword">
          <label class="flex flex-col gap-2">
            <span class="meta">{{ t('pages.admin.security.currentPassword') }}</span>
            <input
              v-model="currentPassword"
              class="field"
              type="password"
              autocomplete="current-password"
              required
            >
          </label>

          <label class="flex flex-col gap-2">
            <span class="meta">{{ t('pages.auth.newPassword') }}</span>
            <input
              v-model="newPassword"
              class="field"
              type="password"
              autocomplete="new-password"
              required
            >
          </label>

          <label class="flex flex-col gap-2">
            <span class="meta">{{ t('pages.auth.confirmPassword') }}</span>
            <input
              v-model="confirmation"
              class="field"
              type="password"
              autocomplete="new-password"
              required
            >
          </label>

          <p v-if="notice" class="panel-note" role="status">{{ notice }}</p>
          <p v-if="error" class="panel-error" role="alert">{{ error }}</p>

          <button class="btn justify-center" type="submit" :disabled="pending">
            <span>{{
              pending ? t('pages.auth.working') : t('pages.admin.security.updatePassword')
            }}</span>
            <span class="btn-dot" aria-hidden="true">
              <AppIcon name="arrow-right" size="size-4" />
            </span>
          </button>
        </form>
      </section>

      <div class="flex flex-col gap-5">
        <!-- Verificación de correo -->
        <section class="panel-card">
          <h2 class="panel-card__title">
            <AppIcon name="mail" size="size-4" />
            {{ t('pages.admin.security.email') }}
          </h2>
          <p class="mt-3 text-sm text-ink-2">{{ t('pages.admin.security.emailLead') }}</p>
          <p class="mt-3 text-sm">
            <span class="font-medium">{{ user?.email }}</span>
            <span class="text-ink-2"> · </span>
            <span class="text-ink-2">
              {{
                user?.emailVerified ? t('pages.admin.overview.yes') : t('pages.admin.overview.no')
              }}
            </span>
          </p>
          <button
            v-if="!user?.emailVerified"
            type="button"
            class="btn btn-ghost mt-4"
            @click="onVerifyEmail"
          >
            <AppIcon name="send" size="size-4" />
            <span>{{ t('pages.admin.security.sendVerification') }}</span>
          </button>
        </section>

        <!-- Sesiones -->
        <section class="panel-card">
          <h2 class="panel-card__title">
            <AppIcon name="monitor" size="size-4" />
            {{ t('pages.admin.security.sessions') }}
          </h2>
          <ul v-if="sessions?.length" class="mt-4 flex flex-col gap-2">
            <li
              v-for="session in sessions"
              :key="session.id"
              class="flex items-center justify-between gap-4 rounded-[calc(var(--radius)*0.5)] border border-[var(--line)] px-3 py-2 text-sm"
            >
              <span class="min-w-0">
                <span class="block truncate">{{
                  session.userAgent || t('pages.admin.security.unknownDevice')
                }}</span>
                <span class="text-ink-2">
                  {{ formatDate(session.createdAt) }}
                  <template v-if="session.ipAddress"> · {{ session.ipAddress }}</template>
                </span>
              </span>
              <button type="button" class="btn btn-ghost shrink-0" @click="onRevoke(session.token)">
                <span>{{ t('pages.admin.security.revoke') }}</span>
              </button>
            </li>
          </ul>
          <p v-else class="mt-4 text-sm text-ink-2">{{ t('pages.admin.security.noSessions') }}</p>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel-card {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  padding: 1.5rem;
}

.panel-card__title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-2);
}

.panel-note {
  border: 1px solid var(--line);
  border-radius: calc(var(--radius) * 0.5);
  background: var(--paper-2);
  font-size: 0.9rem;
  padding: 0.7rem 0.9rem;
}

.panel-error {
  border: 1px solid color-mix(in oklab, var(--signal) 45%, transparent);
  border-radius: calc(var(--radius) * 0.5);
  background: color-mix(in oklab, var(--signal) 8%, transparent);
  font-size: 0.9rem;
  padding: 0.7rem 0.9rem;
}
</style>
