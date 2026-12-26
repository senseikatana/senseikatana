<script setup lang="ts">
/**
 * Selector de idioma: botón con el código actual y menú con los idiomas
 * disponibles. En la variante `inline` se muestran los tres códigos en línea;
 * en la variante `compact` solo el icono. `placement` decide si el menú se
 * abre hacia abajo o hacia arriba (en la barra flotante, hacia arriba, para
 * que no se salga de la pantalla).
 */
import { NuxtLink } from '#components'
import type { LocaleCode } from '~/i18n/dictionaries'

const props = withDefaults(
  defineProps<{
    variant?: 'dropdown' | 'inline' | 'compact'
    placement?: 'down' | 'up'
  }>(),
  {
    variant: 'dropdown',
    placement: 'down',
  },
)

const { locale, locales, localeLabels, isLocalized, switchLocalePath, switchLocale, t } = useI18n()

const open = ref(false)
const root = ref<HTMLElement | null>(null)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

function onPointerDown(event: PointerEvent) {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('pointerdown', onPointerDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('pointerdown', onPointerDown)
})

const items = computed(() =>
  locales.map((code) => ({
    code,
    label: localeLabels[code],
    href: switchLocalePath(code),
    active: code === locale.value,
  })),
)

/**
 * En páginas sin traducir el cambio de idioma se aplica en la propia página:
 * se guarda la preferencia y no se navega, así no se pierde el scroll.
 */
function onSelect(event: MouseEvent, code: LocaleCode) {
  open.value = false
  if (isLocalized.value) return
  event.preventDefault()
  void switchLocale(code)
}
</script>

<template>
  <div v-if="props.variant === 'inline'" class="flex flex-wrap items-center gap-2">
    <span class="meta !text-[0.64rem]">
      {{ t('ui.language') }}
    </span>
    <ul class="flex items-center gap-1.5">
      <li v-for="item in items" :key="item.code">
        <component
          :is="isLocalized ? NuxtLink : 'button'"
          :to="isLocalized ? item.href : undefined"
          :type="isLocalized ? undefined : 'button'"
          :hreflang="item.code"
          :lang="item.code"
          :aria-current="item.active ? 'true' : undefined"
          :data-testid="`language-option-${item.code}`"
          class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors"
          :class="
            item.active
              ? 'border-signal bg-signal/10 text-ink'
              : 'border-line-strong text-mute hover:border-ink hover:text-ink'
          "
          @click="onSelect($event, item.code)"
        >
          {{ item.code }}
          <AppIcon v-if="item.active" name="check" size="size-3" />
        </component>
      </li>
    </ul>
  </div>

  <div v-else ref="root" class="relative">
    <button
      type="button"
      :aria-expanded="open"
      aria-haspopup="menu"
      :aria-label="t('ui.language')"
      :title="t('ui.language')"
      data-testid="language-switcher"
      class="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-line-strong bg-paper/85 px-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-2 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors hover:border-signal hover:text-signal"
      :class="props.variant === 'compact' ? 'size-11 justify-center px-0' : ''"
      @click="open = !open"
    >
      <AppIcon name="globe" size="size-4" />
      <span v-if="props.variant !== 'compact'">{{ locale }}</span>
      <AppIcon
        v-if="props.variant !== 'compact'"
        name="chevron-down"
        size="size-3"
        class="transition-transform duration-300"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <div
      v-if="open"
      role="menu"
      class="absolute right-0 z-50 min-w-52 overflow-hidden rounded-[calc(var(--radius)*0.6)] border border-line-strong bg-paper p-1.5 text-ink shadow-[0_28px_60px_-30px_rgba(0,0,0,0.55)]"
      :class="props.placement === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'"
    >
      <ul>
        <li v-for="item in items" :key="item.code" role="none">
          <component
            :is="isLocalized ? NuxtLink : 'button'"
            :to="isLocalized ? item.href : undefined"
            :type="isLocalized ? undefined : 'button'"
            role="menuitem"
            :hreflang="item.code"
            :lang="item.code"
            :aria-current="item.active ? 'true' : undefined"
            :data-testid="`language-option-${item.code}`"
            class="flex w-full items-center gap-2 rounded-[calc(var(--radius)*0.4)] px-3 py-2 text-left text-[0.78rem] font-medium text-ink transition-colors hover:bg-paper-2 hover:text-signal"
            @click="onSelect($event, item.code)"
          >
            <span class="font-mono text-[0.64rem] uppercase text-signal">{{ item.code }}</span>
            <span>{{ item.label }}</span>
            <AppIcon v-if="item.active" name="check" size="size-3.5" class="ml-auto text-signal" />
          </component>
        </li>
      </ul>
    </div>
  </div>
</template>
