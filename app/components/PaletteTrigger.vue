<script setup lang="ts">
/**
 * Botón que abre la paleta de comandos (⌘K o «/»). Compartido por la
 * cabecera y la barra flotante de controles.
 */
const { t } = useI18n()

/** Estado compartido con la paleta de comandos (⌘K). */
const paletteOpen = useState('command-palette-open', () => false)
</script>

<template>
  <button
    type="button"
    data-testid="palette-trigger"
    :aria-label="t('ui.paletteTitle')"
    :title="t('ui.paletteTitle')"
    class="hidden h-10 shrink-0 items-center gap-2 rounded-full border border-[color-mix(in_oklab,currentColor_22%,transparent)] px-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-current transition-colors hover:border-signal hover:text-signal lg:inline-flex"
    @click="paletteOpen = true"
  >
    <AppIcon name="search" size="size-3.5" />
    <span class="hidden xl:inline">{{ t('ui.palette') }}</span>
    <kbd
      class="hidden rounded-full border border-[color-mix(in_oklab,currentColor_22%,transparent)] px-1.5 py-0.5 text-[0.55rem] tracking-[0.1em] xl:inline"
      >⌘K</kbd
    >
  </button>
</template>
