<script setup lang="ts">
/**
 * Sección para desarrolladores: qué se puede integrar (API, MCP, webhooks)
 * y acceso al panel donde se gestionan las claves.
 *
 * La vista vive en un componente para que las versiones en español y
 * catalán solo tengan que delegar en ella.
 */
const { t, locale, localePath } = useI18n()
const { public: publicConfig } = useRuntimeConfig()

useSeo({
  title: computed(() => t('pages.developers.seoTitle')),
  description: computed(() => t('pages.developers.seoDescription')),
  path: '/developers',
})

const cards = computed(() => [
  {
    key: 'api',
    icon: 'terminal',
    title: t('pages.developers.cards.api.title'),
    description: t('pages.developers.cards.api.description'),
    points: [
      t('pages.developers.cards.api.point1'),
      t('pages.developers.cards.api.point2'),
      t('pages.developers.cards.api.point3'),
    ],
  },
  {
    key: 'mcp',
    icon: 'plug-zap',
    title: t('pages.developers.cards.mcp.title'),
    description: t('pages.developers.cards.mcp.description'),
    points: [
      t('pages.developers.cards.mcp.point1'),
      t('pages.developers.cards.mcp.point2'),
      t('pages.developers.cards.mcp.point3'),
    ],
  },
  {
    key: 'panel',
    icon: 'layout-dashboard',
    title: t('pages.developers.cards.panel.title'),
    description: t('pages.developers.cards.panel.description'),
    points: [
      t('pages.developers.cards.panel.point1'),
      t('pages.developers.cards.panel.point2'),
      t('pages.developers.cards.panel.point3'),
    ],
  },
])
</script>

<template>
  <div>
    <SiteHeader />

    <section class="shell py-[clamp(3rem,8vw,6rem)]">
      <div class="max-w-3xl">
        <p class="meta text-signal">{{ t('pages.developers.kicker') }}</p>
        <h1 class="display mt-4 text-4xl sm:text-5xl">{{ t('pages.developers.title') }}</h1>
        <p class="mt-5 text-lg text-ink-2">{{ t('pages.developers.lead') }}</p>
      </div>

      <div class="mt-14 grid gap-5 md:grid-cols-3">
        <article v-for="card in cards" :key="card.key" class="dev-card">
          <span class="dev-card__icon" aria-hidden="true">
            <AppIcon :name="card.icon" size="size-5" />
          </span>
          <h2 class="mt-5 text-lg font-semibold">{{ card.title }}</h2>
          <p class="mt-2 text-sm text-ink-2">{{ card.description }}</p>
          <ul class="mt-4 flex flex-col gap-2 text-sm text-ink-2">
            <li v-for="point in card.points" :key="point" class="flex items-start gap-2">
              <span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
              <span>{{ point }}</span>
            </li>
          </ul>
        </article>
      </div>

      <div class="mt-14 flex flex-wrap items-center gap-4 border-t border-[var(--line)] pt-10">
        <NuxtLink class="btn" :to="localePath(locale, '/auth/signin')">
          <span>{{ t('pages.developers.cta.signIn') }}</span>
          <span class="btn-dot" aria-hidden="true">
            <AppIcon name="arrow-right" size="size-4" />
          </span>
        </NuxtLink>
        <NuxtLink class="btn btn-ghost" :to="localePath(locale, '/auth/signup')">
          <AppIcon name="user-plus" size="size-4" />
          <span>{{ t('pages.developers.cta.register') }}</span>
        </NuxtLink>
        <p class="meta text-ink-2">{{ publicConfig.siteOrigin }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.dev-card {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  padding: 1.75rem;
  transition:
    border-color 0.4s,
    transform 0.55s var(--ease-out-expo);
}

.dev-card:hover {
  border-color: var(--line-strong);
  transform: translateY(-0.25rem);
}

.dev-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  color: var(--signal);
}
</style>
