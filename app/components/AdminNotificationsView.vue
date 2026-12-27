<script setup lang="ts">
/**
 * Notificaciones: preferencias de avisos del panel.
 *
 * Las preferencias se guardan en el navegador (no hay backend de preferencias),
 * así que el panel es útil desde el primer momento sin más servicios.
 */
const { t } = useI18n()

interface Preference {
  key: string
  title: string
  description: string
  enabled: boolean
}

const STORAGE_KEY = 'senseikatana:notifications'

const preferences = ref<Preference[]>([
  {
    key: 'deploys',
    title: t('pages.admin.notifications.items.deploys.title'),
    description: t('pages.admin.notifications.items.deploys.description'),
    enabled: true,
  },
  {
    key: 'incidents',
    title: t('pages.admin.notifications.items.incidents.title'),
    description: t('pages.admin.notifications.items.incidents.description'),
    enabled: true,
  },
  {
    key: 'newsletter',
    title: t('pages.admin.notifications.items.newsletter.title'),
    description: t('pages.admin.notifications.items.newsletter.description'),
    enabled: false,
  },
])

onMounted(() => {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return
  try {
    const parsed = JSON.parse(stored) as Record<string, boolean>
    preferences.value = preferences.value.map((preference) => ({
      ...preference,
      enabled: parsed[preference.key] ?? preference.enabled,
    }))
  } catch {
    // Preferencias corruptas: se empiezan con los valores por defecto.
  }
})

function toggle(key: string) {
  const preference = preferences.value.find((item) => item.key === key)
  if (!preference) return
  preference.enabled = !preference.enabled
  const state = Object.fromEntries(preferences.value.map((item) => [item.key, item.enabled]))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

useSeo({
  title: computed(() => `${t('pages.admin.notifications.title')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.admin.notifications.lead')),
  path: '/admin/notifications',
  noIndex: true,
})
</script>

<template>
  <div>
    <p class="meta text-signal">{{ t('pages.admin.kicker') }}</p>
    <h1 class="display mt-3 text-3xl sm:text-4xl">{{ t('pages.admin.notifications.title') }}</h1>
    <p class="mt-3 max-w-2xl text-ink-2">{{ t('pages.admin.notifications.lead') }}</p>

    <ul class="mt-10 flex flex-col gap-3">
      <li
        v-for="preference in preferences"
        :key="preference.key"
        class="panel-card flex items-start justify-between gap-6"
      >
        <div class="min-w-0">
          <p class="font-medium">{{ preference.title }}</p>
          <p class="mt-1 text-sm text-ink-2">{{ preference.description }}</p>
        </div>
        <button
          type="button"
          class="panel-switch"
          :class="{ 'is-on': preference.enabled }"
          role="switch"
          :aria-checked="preference.enabled"
          :aria-label="preference.title"
          @click="toggle(preference.key)"
        >
          <span class="panel-switch__knob" />
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.panel-card {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  padding: 1.25rem 1.5rem;
}

.panel-switch {
  position: relative;
  width: 2.75rem;
  height: 1.5rem;
  flex-shrink: 0;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: var(--paper-2);
  transition:
    background-color 0.3s,
    border-color 0.3s;
}

.panel-switch.is-on {
  background: var(--signal);
  border-color: var(--signal);
}

.panel-switch__knob {
  position: absolute;
  top: 50%;
  left: 0.2rem;
  width: 1rem;
  height: 1rem;
  border-radius: 999px;
  background: var(--paper);
  transform: translateY(-50%);
  transition: transform 0.3s var(--ease-out-expo);
}

.panel-switch.is-on .panel-switch__knob {
  transform: translate(1.25rem, -50%);
}
</style>
