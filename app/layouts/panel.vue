<script setup lang="ts">
/**
 * Capa del panel de developers: barra lateral con las secciones y una barra
 * superior con la sesión activa.
 *
 * El esqueleto sigue la referencia de los dashboards de Nuxt (barra lateral
 * fija, contenido en tarjetas) pero con el sistema visual Lucenta: papel,
 * tinta, líneas finas y el vermell de señal para lo activo.
 */
const { t, locale, localePath } = useI18n()
const { user, signOut } = useAuth()

interface NavItem {
  key: string
  label: string
  icon: string
  path: string
}

const nav = computed<NavItem[]>(() => [
  {
    key: 'overview',
    label: t('pages.admin.nav.overview'),
    icon: 'layout-dashboard',
    path: localePath(locale.value, '/admin'),
  },
  {
    key: 'content',
    label: t('pages.admin.nav.content'),
    icon: 'file-json',
    path: localePath(locale.value, '/admin/content'),
  },
  {
    key: 'files',
    label: t('pages.admin.nav.files'),
    icon: 'folder',
    path: localePath(locale.value, '/admin/files'),
  },
  {
    key: 'security',
    label: t('pages.admin.nav.security'),
    icon: 'shield',
    path: localePath(locale.value, '/admin/security'),
  },
  {
    key: 'members',
    label: t('pages.admin.nav.members'),
    icon: 'users',
    path: localePath(locale.value, '/admin/members'),
  },
  {
    key: 'notifications',
    label: t('pages.admin.nav.notifications'),
    icon: 'bell',
    path: localePath(locale.value, '/admin/notifications'),
  },
])

const route = useRoute()

const isActive = (item: NavItem) =>
  item.key === 'overview'
    ? route.path === item.path || route.path === item.path.replace(/\/$/, '')
    : route.path.startsWith(item.path)

const signingOut = ref(false)

async function onSignOut() {
  signingOut.value = true
  await signOut()
  await navigateTo(localePath(locale.value, '/auth/signin'))
}
</script>

<template>
  <div class="panel-shell min-h-screen bg-paper text-ink">
    <!-- Misma cabecera que el sitio público: el panel cuelga del sitio, no
         es una aplicación aparte. -->
    <SiteHeader />

    <div
      class="mx-auto flex w-full max-w-7xl gap-0 px-(--gutter) pb-6 pt-[calc(var(--header-h)+1.5rem)] lg:gap-10"
    >
      <!-- Barra lateral -->
      <aside class="panel-sidebar shrink-0 lg:w-64">
        <NuxtLink :to="localePath(locale, '/developers')" class="mb-8 flex items-center gap-3">
          <SiteMark height="h-9" />
          <span class="meta !text-ink">{{ t('pages.admin.kicker') }}</span>
        </NuxtLink>

        <nav :aria-label="t('pages.admin.nav.aria')" class="flex flex-col gap-1">
          <NuxtLink
            v-for="item in nav"
            :key="item.key"
            :to="item.path"
            class="panel-nav-link"
            :class="{ 'is-active': isActive(item) }"
          >
            <AppIcon :name="item.icon" size="size-4" />
            <span>{{ item.label }}</span>
          </NuxtLink>
        </nav>

        <div class="panel-sidebar-foot mt-8">
          <p class="meta text-ink-2">
            {{ t('pages.admin.signedInAs', { email: user?.email ?? '' }) }}
          </p>
          <button
            type="button"
            class="btn btn-ghost mt-3 w-full justify-center"
            :disabled="signingOut"
            @click="onSignOut"
          >
            <AppIcon name="log-out" size="size-4" />
            <span>{{ t('pages.admin.signOut') }}</span>
          </button>
        </div>
      </aside>

      <!-- Contenido -->
      <main id="content" tabindex="-1" class="panel-content min-w-0 flex-1 focus:outline-hidden">
        <slot />
      </main>
    </div>

    <SiteFooter />

    <SiteCursor />
  </div>
</template>

<style scoped>
.panel-shell {
  --panel-border: var(--line);
}

.panel-sidebar {
  padding-top: 0.25rem;
}

.panel-nav-link {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.6rem 0.75rem;
  border-radius: calc(var(--radius) * 0.5);
  font-size: 0.925rem;
  color: var(--ink-2);
  transition:
    background-color 0.3s,
    color 0.3s;
}

.panel-nav-link:hover {
  background: var(--paper-2);
  color: var(--ink);
}

.panel-nav-link.is-active {
  background: var(--ink);
  color: var(--paper);
}

.panel-sidebar-foot {
  border-top: 1px solid var(--panel-border);
  padding-top: 1rem;
}

.panel-content {
  padding-bottom: 4rem;
}

@media (max-width: 1023px) {
  .panel-sidebar {
    margin-bottom: 2rem;
  }
}
</style>
