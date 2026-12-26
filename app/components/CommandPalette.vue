<script setup lang="ts">
/**
 * Paleta de comandos: busca cualquier ruta del sitio (proyectos, servicios,
 * artículos, recursos) y ejecuta acciones rápidas. Se abre con ⌘K / Ctrl+K
 * o con la tecla `/`, al estilo de un editor.
 */
import { NuxtLink } from '#components'
import type { PaletteAction } from '~/composables/useNavigation'

const { t, locale, localeLabels, isLocalized, switchLocalePath, switchLocale } = useI18n()
const { searchIndex } = useNavigation()

const open = useState('command-palette-open', () => false)
const query = ref('')
const activeIndex = ref(0)
const input = ref<HTMLInputElement | null>(null)

const results = computed(() => {
  const term = query.value.trim().toLowerCase()
  const entries = searchIndex.value
  if (!term) return entries.slice(0, 12)
  return entries.filter((entry) => entry.label.toLowerCase().includes(term)).slice(0, 12)
})

const localeEntries = computed<PaletteAction[]>(() =>
  (['en', 'es', 'ca'] as const).map((code) => ({
    id: `locale-${code}`,
    label: localeLabels[code],
    group: t('ui.paletteLanguage'),
    hint: code === locale.value ? t('ui.paletteCurrent') : undefined,
    // En páginas traducidas navega a su ruta; en el resto cambia en el sitio.
    ...(isLocalized.value
      ? { to: switchLocalePath(code) }
      : {
          run: () => {
            void switchLocale(code)
          },
        }),
  })),
)

function selectEntry(event: MouseEvent, entry: PaletteAction) {
  if (!entry.run) {
    closePalette()
    return
  }
  event.preventDefault()
  entry.run()
  closePalette()
}

const allEntries = computed(() => {
  const term = query.value.trim().toLowerCase()
  const locales = localeEntries.value.filter(
    (entry) => !term || entry.label.toLowerCase().includes(term),
  )
  return [...results.value, ...locales]
})

function openPalette() {
  open.value = true
  query.value = ''
  activeIndex.value = 0
}

function closePalette() {
  open.value = false
}

function isTypingTarget(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (!target) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

function onKeydown(event: KeyboardEvent) {
  const isPaletteShortcut =
    (event.metaKey && event.key.toLowerCase() === 'k') ||
    (event.ctrlKey && event.key.toLowerCase() === 'k')

  if (isPaletteShortcut) {
    event.preventDefault()
    if (open.value) closePalette()
    else openPalette()
    return
  }

  if (event.key === '/' && !isTypingTarget(event) && !open.value) {
    event.preventDefault()
    openPalette()
    return
  }

  if (!open.value) return

  if (event.key === 'Escape') {
    event.preventDefault()
    closePalette()
    return
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = Math.min(activeIndex.value + 1, allEntries.value.length - 1)
    return
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = Math.max(activeIndex.value - 1, 0)
    return
  }

  if (event.key === 'Enter') {
    const entry = allEntries.value[activeIndex.value]
    if (!entry) return
    event.preventDefault()
    if (entry.to) {
      closePalette()
      navigateTo(entry.to)
    } else if (entry.run) {
      entry.run()
      closePalette()
    }
  }
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

watch(open, async (isOpen) => {
  if (!isOpen) return
  await nextTick()
  input.value?.focus()
})

watch(query, () => {
  activeIndex.value = 0
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      :aria-label="t('ui.paletteTitle')"
    >
      <button
        type="button"
        class="absolute inset-0 cursor-default bg-ink/45 backdrop-blur-sm"
        :aria-label="t('ui.paletteClose')"
        tabindex="-1"
        @click="closePalette"
      ></button>

      <div
        class="relative w-full max-w-xl overflow-hidden rounded-[var(--radius)] border border-line-strong bg-paper text-ink shadow-[0_40px_100px_-45px_rgba(0,0,0,0.75)]"
      >
        <div class="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <AppIcon name="search" size="size-4" class="shrink-0 text-signal" />
          <input
            ref="input"
            v-model="query"
            type="text"
            :placeholder="t('ui.palettePlaceholder')"
            data-testid="palette-input"
            class="w-full bg-transparent font-sans text-[0.98rem] text-ink outline-hidden placeholder:text-mute"
          />
          <kbd
            class="hidden shrink-0 rounded-full border border-line-strong px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-mute sm:block"
          >
            esc
          </kbd>
        </div>

        <ul v-if="allEntries.length" class="max-h-[52vh] overflow-y-auto py-2">
          <li v-for="(entry, index) in allEntries" :key="entry.id">
            <component
              :is="entry.to ? NuxtLink : 'button'"
              :to="entry.to"
              :type="entry.to ? undefined : 'button'"
              class="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors"
              :class="index === activeIndex ? 'bg-paper-2' : 'hover:bg-paper-2/60'"
              :data-testid="`palette-result-${entry.id}`"
              @click="selectEntry($event, entry)"
              @mouseenter="activeIndex = index"
            >
              <span
                class="w-24 shrink-0 truncate font-mono text-[0.58rem] uppercase tracking-[0.14em] text-mute"
              >
                {{ entry.group }}
              </span>
              <span class="min-w-0 flex-1 truncate text-[0.9rem] text-ink">
                {{ entry.label }}
              </span>
              <span
                v-if="entry.hint"
                class="shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-signal"
              >
                {{ entry.hint }}
              </span>
            </component>
          </li>
        </ul>
        <p v-else class="px-4 py-8 text-center text-[0.9rem] text-mute">
          {{ t('ui.paletteEmpty') }}
        </p>

        <div
          class="flex items-center justify-between gap-4 border-t border-line bg-paper-2/50 px-4 py-2.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-mute"
        >
          <span>{{ t('ui.paletteHint') }}</span>
          <span class="hidden sm:inline">⌘K</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>
