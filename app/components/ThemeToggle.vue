<script setup lang="ts">
/**
 * Botón de tema (claro/oscuro). Vive en la barra flotante de controles, abajo
 * a la derecha, para que el tema siga al alcance en cualquier página y en
 * móvil.
 */
const { theme, toggleTheme } = useTheme()
const { t } = useI18n()

const label = computed(() =>
  t('ui.themeSwitch', { theme: theme.value === 'dark' ? t('ui.light') : t('ui.dark') }),
)
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :title="label"
    data-testid="theme-toggle"
    class="group grid size-11 shrink-0 place-items-center rounded-full border border-line-strong bg-paper/85 text-ink-2 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors hover:border-signal hover:text-signal"
    @click="toggleTheme"
  >
    <AppIcon
      v-if="theme === 'dark'"
      name="sun"
      size="size-[1.15rem]"
      class="transition-transform duration-500 group-hover:rotate-45"
    />
    <AppIcon
      v-else
      name="moon"
      size="size-[1.15rem]"
      class="transition-transform duration-500 group-hover:-rotate-12"
    />
  </button>
</template>
