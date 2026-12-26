<script setup lang="ts">
/**
 * Canales de contacto directos: Telegram, WhatsApp Business, correo,
 * LinkedIn y GitHub. Cada tarjeta explica para qué sirve ese canal, para
 * que el visitante elija sin adivinar.
 */
import { contactChannels } from '~/data/contact'

const { t } = useI18n()
</script>

<template>
  <ul data-testid="contact-channels" class="grid gap-3 sm:grid-cols-2">
    <li v-for="channel in contactChannels" :key="channel.id">
      <a
        :href="channel.href"
        :target="channel.external ? '_blank' : undefined"
        :rel="channel.external ? 'noopener noreferrer' : undefined"
        :data-testid="channel.testId"
        :aria-label="`${t(channel.labelKey)} — ${channel.value}`"
        class="group flex h-full flex-col gap-1.5 rounded-[calc(var(--radius)*0.65)] border border-line bg-paper-2/45 p-4 transition-colors hover:border-line-strong hover:bg-paper-2"
      >
        <span class="flex items-center gap-2">
          <GitHubIcon v-if="channel.id === 'github'" size="size-4" class="text-signal" />
          <LinkedInIcon v-else-if="channel.id === 'linkedin'" size="size-4" class="text-signal" />
          <AppIcon v-else :name="channel.icon" size="size-4" class="text-signal" />
          <span class="font-display text-[0.95rem] font-bold tracking-tight text-ink">
            {{ t(channel.labelKey) }}
          </span>
          <AppIcon
            name="arrow-up-right"
            size="size-3.5"
            class="ml-auto text-mute transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal"
          />
        </span>
        <span class="font-mono text-[0.72rem] break-all text-ink-2">{{ channel.value }}</span>
        <span class="text-[0.82rem] leading-relaxed text-mute">{{ t(channel.hintKey) }}</span>
      </a>
    </li>
  </ul>
</template>
