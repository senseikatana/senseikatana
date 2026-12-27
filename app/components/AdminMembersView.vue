<script setup lang="ts">
/**
 * Miembros: organización activa, gente dentro y altas pendientes.
 */
interface Organization {
  id: string
  name: string
  slug: string
}

interface Member {
  id: string
  role: string
  user: { id: string; name?: string | null; email: string }
}

const { t } = useI18n()
const requestFetch = useRequestFetch()

const orgName = ref('')
const orgSlug = ref('')
const inviteEmail = ref('')
const notice = ref('')
const error = ref('')
const pending = ref(false)

const { data: organizations, refresh: refreshOrganizations } = await useAsyncData('members-organizations', async () => {
  try {
    return await requestFetch<Organization[]>('/api/auth/organization/list')
  } catch {
    return [] as Organization[]
  }
})

/**
 * Organización con la que se está trabajando. El proveedor admite el
 * `organizationId` explícito en `list-members` e `invite-member`, así que la
 * página no depende de la organización activa de la sesión (que puede no
 * existir).
 */
const activeOrganizationId = ref<string | null>(null)

async function resolveActiveOrganization(list: Organization[]): Promise<void> {
  if (activeOrganizationId.value) return
  try {
    const session = await requestFetch<{ session?: { activeOrganizationId?: string | null } }>(
      '/api/auth/get-session',
    )
    const fromSession = session?.session?.activeOrganizationId ?? null
    activeOrganizationId.value =
      fromSession ?? (list.length ? (list[0]!.id as string) : null)
  } catch {
    activeOrganizationId.value = list.length ? (list[0]!.id as string) : null
  }
}

await resolveActiveOrganization(organizations.value ?? [])

const { data: members, refresh: refreshMembers } = await useAsyncData(
  'members-list',
  async () => {
    try {
      const organizationId = activeOrganizationId.value
      if (!organizationId) return [] as Member[]
      const response = await requestFetch<{ members: Member[] }>(
        `/api/auth/organization/list-members?organizationId=${encodeURIComponent(organizationId)}`,
      )
      return response?.members ?? []
    } catch {
      return [] as Member[]
    }
  },
  { watch: [activeOrganizationId] },
)

useSeo({
  title: computed(() => `${t('pages.admin.members.title')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.admin.members.lead')),
  path: '/admin/members',
  noIndex: true,
})

async function onCreateOrganization() {
  notice.value = ''
  error.value = ''
  pending.value = true
  try {
    const created = await requestFetch<Organization>('/api/auth/organization/create', {
      method: 'POST',
      body: { name: orgName.value, slug: orgSlug.value || undefined },
    })
    orgName.value = ''
    orgSlug.value = ''
    if (created?.id) activeOrganizationId.value = created.id
    notice.value = t('pages.admin.members.created')
    await refreshOrganizations()
    await refreshMembers()
  } catch {
    error.value = t('pages.admin.members.createError')
  } finally {
    pending.value = false
  }
}

async function onActivate(organization: Organization) {
  notice.value = ''
  error.value = ''
  activeOrganizationId.value = organization.id
  try {
    // Se deja activa en el servidor: otras sesiones comparten el contexto.
    await requestFetch('/api/auth/organization/set-active', {
      method: 'POST',
      body: { organizationId: organization.id },
    })
  } catch {
    // La vista ya funciona con el `organizationId` explícito.
  }
  await refreshMembers()
}

async function onInvite() {
  notice.value = ''
  error.value = ''
  if (!activeOrganizationId.value) {
    error.value = t('pages.admin.members.noOrganizations')
    return
  }
  pending.value = true
  try {
    await requestFetch('/api/auth/organization/invite-member', {
      method: 'POST',
      body: {
        email: inviteEmail.value,
        role: 'member',
        organizationId: activeOrganizationId.value,
      },
    })
    inviteEmail.value = ''
    notice.value = t('pages.admin.members.invited')
  } catch {
    error.value = t('pages.admin.members.inviteError')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div>
    <p class="meta text-signal">{{ t('pages.admin.kicker') }}</p>
    <h1 class="display mt-3 text-3xl sm:text-4xl">{{ t('pages.admin.members.title') }}</h1>
    <p class="mt-3 max-w-2xl text-ink-2">{{ t('pages.admin.members.lead') }}</p>

    <div class="mt-10 grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <!-- Organizaciones -->
      <section class="panel-card">
        <h2 class="panel-card__title">
          <AppIcon name="blocks" size="size-4" />
          {{ t('pages.admin.members.organizations') }}
        </h2>

        <ul v-if="organizations?.length" class="mt-4 flex flex-col gap-1">
          <li v-for="organization in organizations" :key="organization.id">
            <button type="button" class="panel-link w-full text-left" @click="onActivate(organization)">
              <span class="min-w-0 truncate">{{ organization.name }}</span>
              <span
                v-if="organization.id === activeOrganizationId"
                class="ml-auto shrink-0 text-signal"
              >
                {{ t('pages.admin.members.active') }}
              </span>
              <span v-else class="ml-auto shrink-0 text-ink-2">/{{ organization.slug }}</span>
            </button>
          </li>
        </ul>
        <p v-else class="mt-4 text-sm text-ink-2">{{ t('pages.admin.members.noOrganizations') }}</p>

        <form class="mt-6 flex flex-col gap-3 border-t border-[var(--line)] pt-5" @submit.prevent="onCreateOrganization">
          <span class="meta">{{ t('pages.admin.members.newOrganization') }}</span>
          <input v-model="orgName" class="field" type="text" :placeholder="t('pages.admin.members.namePlaceholder')" required>
          <input v-model="orgSlug" class="field" type="text" :placeholder="t('pages.admin.members.slugPlaceholder')">
          <button class="btn btn-ghost justify-center" type="submit" :disabled="pending">
            <AppIcon name="user-plus" size="size-4" />
            <span>{{ t('pages.admin.members.create') }}</span>
          </button>
        </form>
      </section>

      <!-- Miembros -->
      <section class="panel-card">
        <h2 class="panel-card__title">
          <AppIcon name="users" size="size-4" />
          {{ t('pages.admin.members.people') }}
        </h2>

        <ul v-if="members?.length" class="mt-4 flex flex-col gap-2">
          <li
            v-for="member in members"
            :key="member.id"
            class="flex items-center justify-between gap-4 rounded-[calc(var(--radius)*0.5)] border border-[var(--line)] px-3 py-2 text-sm"
          >
            <span class="min-w-0">
              <span class="block truncate font-medium">{{ member.user.name || member.user.email }}</span>
              <span class="block truncate text-ink-2">{{ member.user.email }}</span>
            </span>
            <span class="meta shrink-0 text-ink-2">{{ member.role }}</span>
          </li>
        </ul>
        <p v-else class="mt-4 text-sm text-ink-2">{{ t('pages.admin.members.noMembers') }}</p>

        <form class="mt-6 flex flex-col gap-3 border-t border-[var(--line)] pt-5" @submit.prevent="onInvite">
          <span class="meta">{{ t('pages.admin.members.invite') }}</span>
          <input v-model="inviteEmail" class="field" type="email" :placeholder="t('pages.auth.emailPlaceholder')" required>
          <button class="btn btn-ghost justify-center" type="submit" :disabled="pending">
            <AppIcon name="send" size="size-4" />
            <span>{{ t('pages.admin.members.sendInvite') }}</span>
          </button>
        </form>
      </section>
    </div>

    <p v-if="notice" class="panel-note mt-5" role="status">{{ notice }}</p>
    <p v-if="error" class="panel-error mt-5" role="alert">{{ error }}</p>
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
