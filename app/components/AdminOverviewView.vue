<script setup lang="ts">
/**
 * Resumen del panel: sesión activa, organización y accesos rápidos.
 */
const { t } = useI18n()
const { user } = useAuth()

const requestFetch = useRequestFetch()

const { data: sessions } = await useAsyncData('admin-sessions', async () => {
  try {
    return await requestFetch<unknown[]>('/api/auth/list-sessions')
  } catch {
    return [] as unknown[]
  }
})

const { data: organizations } = await useAsyncData('admin-organizations', async () => {
  try {
    return await requestFetch<{ id: string; name: string; slug: string }[]>('/api/auth/organization/list')
  } catch {
    return [] as { id: string; name: string; slug: string }[]
  }
})

const quickLinks = computed(() => [
  { label: t('pages.admin.quick.content'), to: '/admin/content', icon: 'file-json' },
  { label: t('pages.admin.quick.files'), to: '/admin/files', icon: 'folder' },
  { label: t('pages.admin.quick.security'), to: '/admin/security', icon: 'shield' },
  { label: t('pages.admin.quick.members'), to: '/admin/members', icon: 'users' },
  { label: t('pages.admin.quick.notifications'), to: '/admin/notifications', icon: 'bell' },
])

useSeo({
  title: computed(() => `${t('pages.admin.overview.title')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.admin.overview.lead')),
  path: '/admin',
  noIndex: true,
})
</script>

<template>
  <div>
    <p class="meta text-signal">{{ t('pages.admin.kicker') }}</p>
    <h1 class="display mt-3 text-3xl sm:text-4xl">{{ t('pages.admin.overview.title') }}</h1>
    <p class="mt-3 max-w-2xl text-ink-2">{{ t('pages.admin.overview.lead') }}</p>

    <div class="mt-10 grid gap-5 lg:grid-cols-3">
      <!-- Sesión -->
      <section class="panel-card">
        <h2 class="panel-card__title">
          <AppIcon name="user" size="size-4" />
          {{ t('pages.admin.overview.session') }}
        </h2>
        <dl class="mt-4 flex flex-col gap-3 text-sm">
          <div class="flex items-baseline justify-between gap-4">
            <dt class="text-ink-2">{{ t('pages.admin.overview.email') }}</dt>
            <dd class="truncate font-medium">{{ user?.email ?? '—' }}</dd>
          </div>
          <div class="flex items-baseline justify-between gap-4">
            <dt class="text-ink-2">{{ t('pages.admin.overview.verified') }}</dt>
            <dd class="font-medium">
              {{ user?.emailVerified ? t('pages.admin.overview.yes') : t('pages.admin.overview.no') }}
            </dd>
          </div>
          <div class="flex items-baseline justify-between gap-4">
            <dt class="text-ink-2">{{ t('pages.admin.overview.sessions') }}</dt>
            <dd class="font-medium">{{ sessions?.length ?? 0 }}</dd>
          </div>
        </dl>
      </section>

      <!-- Organización -->
      <section class="panel-card">
        <h2 class="panel-card__title">
          <AppIcon name="users" size="size-4" />
          {{ t('pages.admin.overview.organization') }}
        </h2>
        <ul v-if="organizations?.length" class="mt-4 flex flex-col gap-2 text-sm">
          <li v-for="organization in organizations" :key="organization.id" class="flex items-baseline justify-between gap-4">
            <span class="font-medium">{{ organization.name }}</span>
            <span class="text-ink-2">/{{ organization.slug }}</span>
          </li>
        </ul>
        <p v-else class="mt-4 text-sm text-ink-2">{{ t('pages.admin.overview.noOrganization') }}</p>
      </section>

      <!-- Accesos rápidos -->
      <section class="panel-card">
        <h2 class="panel-card__title">
          <AppIcon name="arrow-up-right" size="size-4" />
          {{ t('pages.admin.overview.quick') }}
        </h2>
        <ul class="mt-4 flex flex-col gap-1">
          <li v-for="link in quickLinks" :key="link.to">
            <NuxtLink class="panel-link" :to="link.to">
              <AppIcon :name="link.icon" size="size-4" />
              <span>{{ link.label }}</span>
              <AppIcon name="arrow-right" size="size-4" class="ml-auto" />
            </NuxtLink>
          </li>
        </ul>
      </section>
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

.panel-link {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.7rem;
  border-radius: calc(var(--radius) * 0.5);
  font-size: 0.9rem;
  color: var(--ink-2);
  transition:
    background-color 0.3s,
    color 0.3s;
}

.panel-link:hover {
  background: var(--paper-2);
  color: var(--ink);
}
</style>
