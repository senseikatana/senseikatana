<script setup lang="ts">
/**
 * Página de contacto. Además del bloque compartido, muestra un resumen de
 * los canales directos para que quien llega desde un móvil pueda escribir
 * sin completar un formulario.
 */
import { contactChannels } from '~/data/contact'

const { t } = useI18n()

useHead({
  title: computed(() => t('pages.contact.seoTitle')),
  meta: [
    {
      name: 'description',
      content: computed(() => t('pages.contact.seoDescription')),
    },
  ],
  link: [{ rel: 'canonical', href: 'https://senseikatana.com/contact' as const }],
})
</script>

<template>
  <div>
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <header data-page-hero class="page-shell pt-6 pb-10 sm:pt-10 sm:pb-14">
      <div class="max-w-4xl">
        <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.contact.kicker') }}</p>
        <h1 data-testid="contact-title" class="display display-lg reveal mt-5 max-w-3xl">
          {{ t('sections.contact.title') }}
        </h1>
        <p class="lead mt-6 max-w-2xl">
          {{ t('sections.contact.body') }}
        </p>
        <p class="mt-4 max-w-2xl text-[1rem] leading-relaxed text-mute">
          {{ t('sections.contact.channelsIntro') }}
        </p>
      </div>

      <ul
        data-testid="contact-quick-channels"
        class="mt-10 flex flex-wrap gap-2 border-b border-line pb-8"
      >
        <li v-for="channel in contactChannels" :key="channel.id">
          <a
            :href="channel.href"
            :target="channel.external ? '_blank' : undefined"
            :rel="channel.external ? 'noopener noreferrer' : undefined"
            :data-testid="`contact-quick-${channel.id}`"
            class="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-signal hover:text-signal"
          >
            <GitHubIcon v-if="channel.id === 'github'" size="size-3.5" />
            <LinkedInIcon v-else-if="channel.id === 'linkedin'" size="size-3.5" />
            <AppIcon v-else :name="channel.icon" size="size-3.5" />
            {{ t(channel.labelKey) }}
          </a>
        </li>
      </ul>
    </header>

    <ContactSection />
  </div>
</template>
