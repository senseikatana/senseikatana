<script setup lang="ts">
/**
 * Editor de contenido del panel: árbol de carpetas y archivos de
 * `app/data/content/<idioma>/` a la izquierda y editor JSON a la derecha.
 *
 * Los archivos se leen de la API admin (que mezcla Neon con el contenido
 * empaquetado) y se guardan en `public.site_documents` de Neon. Al guardar se
 * invalida la caché del servidor, así que el sitio muestra el cambio en la
 * siguiente petición sin reconstruir.
 */
interface ContentFileInfo {
  path: string
  name: string
  folder: string
  locale: string
  page: string
  updatedAt: string | null
  updatedBy: string | null
  source: 'neon' | 'built'
}

interface ContentDocResponse {
  path: string
  content: Record<string, unknown>
  updatedAt: string | null
  updatedBy: string | null
}

const { t, locale, localePath } = useI18n()
const route = useRoute()
const router = useRouter()
const requestFetch = useRequestFetch()

const { data: filesResponse, refresh: refreshFiles } = await useAsyncData(
  'admin-content-files',
  () => requestFetch<{ files: ContentFileInfo[] }>('/api/admin/content'),
)

const files = computed<ContentFileInfo[]>(() => filesResponse.value?.files ?? [])
const localeOrder = ['en', 'es', 'ca'] as const

const groups = computed(() =>
  localeOrder.map((code) => ({
    locale: code,
    folder: `app/data/content/${code}`,
    files: files.value.filter((file) => file.locale === code),
  })),
)

function initialPath(): string {
  const requested = typeof route.query.path === 'string' ? route.query.path : ''
  if (requested && files.value.some((file) => file.path === requested)) return requested
  return (
    files.value.find((file) => file.path === 'content/en/site.json')?.path ??
    files.value[0]?.path ??
    ''
  )
}

const selectedPath = ref(initialPath())
const raw = ref('')
const savedRaw = ref('')
const updatedAt = ref<string | null>(null)
const updatedBy = ref<string | null>(null)
const loading = ref(false)
const saving = ref(false)
const notice = ref('')
const error = ref('')

function applyDocument(document: ContentDocResponse) {
  const formatted = JSON.stringify(document.content, null, 2)
  raw.value = formatted
  savedRaw.value = formatted
  updatedAt.value = document.updatedAt
  updatedBy.value = document.updatedBy
}

if (selectedPath.value) {
  const { data: initial } = await useAsyncData('admin-content-initial', () =>
    requestFetch<ContentDocResponse>('/api/admin/content', {
      query: { path: selectedPath.value },
    }),
  )
  if (initial.value) applyDocument(initial.value)
}

const selectedFile = computed(
  () => files.value.find((file) => file.path === selectedPath.value) ?? null,
)
const dirty = computed(() => raw.value !== savedRaw.value)
const lineCount = computed(() => (raw.value ? raw.value.split('\n').length : 0))

function messageFrom(errorValue: unknown, fallback: string): string {
  const candidate = errorValue as {
    data?: { message?: string; statusMessage?: string }
    statusMessage?: string
  }
  return (
    candidate?.data?.message ||
    candidate?.data?.statusMessage ||
    candidate?.statusMessage ||
    fallback
  )
}

function formatDate(value: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString(locale.value, { dateStyle: 'medium', timeStyle: 'short' })
}

function viewHref(file: ContentFileInfo): string {
  const prefix =
    file.page === 'home' || file.page === 'site'
      ? '/'
      : file.page === 'admin'
        ? '/admin'
        : file.page === 'auth'
          ? '/auth/signin'
          : `/${file.page}`
  return localePath(file.locale as 'en' | 'es' | 'ca', prefix)
}

async function loadFile(path: string) {
  if (!path || path === selectedPath.value) return
  if (dirty.value && !window.confirm(t('pages.admin.content.discardConfirm'))) return

  loading.value = true
  notice.value = ''
  error.value = ''

  try {
    const document = await $fetch<ContentDocResponse>('/api/admin/content', {
      query: { path },
    })
    // Solo se cambia el archivo seleccionado si la lectura fue bien: si
    // falla, el editor sigue mostrando el archivo anterior.
    selectedPath.value = path
    applyDocument(document)
    await router.replace({ query: { ...route.query, path } })
  } catch (errorValue) {
    error.value = messageFrom(errorValue, t('pages.admin.content.loadError'))
  } finally {
    loading.value = false
  }
}

function onFormat() {
  error.value = ''
  try {
    const parsed = JSON.parse(raw.value)
    raw.value = JSON.stringify(parsed, null, 2)
  } catch {
    error.value = t('pages.admin.content.invalidJson')
  }
}

function onReset() {
  raw.value = savedRaw.value
  error.value = ''
  notice.value = ''
}

async function onSave() {
  error.value = ''
  notice.value = ''

  let parsed: unknown
  try {
    parsed = JSON.parse(raw.value)
  } catch {
    error.value = t('pages.admin.content.invalidJson')
    return
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    error.value = t('pages.admin.content.mustBeObject')
    return
  }

  saving.value = true
  try {
    const saved = await $fetch<ContentDocResponse>('/api/admin/content', {
      method: 'PUT',
      body: { path: selectedPath.value, content: parsed },
    })
    applyDocument(saved)
    notice.value = t('pages.admin.content.saved')
    await refreshFiles()
  } catch (errorValue) {
    error.value = messageFrom(errorValue, t('pages.admin.content.saveError'))
  } finally {
    saving.value = false
  }
}

useSeo({
  title: computed(() => `${t('pages.admin.content.title')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.admin.content.lead')),
  path: '/admin/content',
  noIndex: true,
})
</script>

<template>
  <div>
    <p class="meta text-signal">{{ t('pages.admin.kicker') }}</p>
    <h1 class="display mt-3 text-3xl sm:text-4xl">{{ t('pages.admin.content.title') }}</h1>
    <p class="mt-3 max-w-2xl text-ink-2">{{ t('pages.admin.content.lead') }}</p>

    <!-- La sección developers también se edita aquí (developers.json) y tiene
         enlace directo a la página pública. -->
    <section class="panel-card mt-8 flex flex-wrap items-center justify-between gap-4">
      <div class="min-w-0">
        <h2 class="panel-card__title">
          <AppIcon name="blocks" size="size-4" />
          {{ t('pages.admin.content.developersTitle') }}
        </h2>
        <p class="mt-2 text-sm text-ink-2">{{ t('pages.admin.content.developersHint') }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <NuxtLink :to="localePath(locale, '/developers')" class="btn btn-ghost" target="_blank">
          <span>{{ t('pages.admin.content.openDevelopers') }}</span>
          <AppIcon name="arrow-up-right" size="size-4" />
        </NuxtLink>
      </div>
    </section>

    <div class="content-layout mt-8">
      <!-- Árbol de carpetas y archivos -->
      <aside class="panel-card content-tree" :aria-label="t('pages.admin.content.sidebarAria')">
        <p v-if="!files.length" class="text-sm text-ink-2">
          {{ t('pages.admin.content.empty') }}
        </p>
        <section v-for="group in groups" :key="group.locale" class="mb-6 last:mb-0">
          <div class="tree-folder">
            <AppIcon name="folder" size="size-4" />
            <span class="truncate">{{ group.folder }}</span>
            <span class="tree-count">{{
              t('pages.admin.content.filesCount', { count: String(group.files.length) })
            }}</span>
          </div>
          <ul class="mt-1 flex flex-col gap-0.5">
            <li v-for="file in group.files" :key="file.path">
              <button
                type="button"
                class="tree-file"
                :class="{ 'is-active': file.path === selectedPath }"
                :data-testid="`content-file-${file.path}`"
                @click="loadFile(file.path)"
              >
                <AppIcon
                  :name="file.page === 'developers' ? 'blocks' : 'file-json'"
                  size="size-3.5"
                />
                <span class="truncate">{{ file.name }}</span>
                <span
                  class="tree-dot"
                  :class="file.source === 'neon' ? 'is-neon' : ''"
                  :title="
                    file.source === 'neon'
                      ? t('pages.admin.content.editedNeon')
                      : t('pages.admin.content.builtIn')
                  "
                />
              </button>
            </li>
          </ul>
        </section>
      </aside>

      <!-- Editor -->
      <section class="panel-card min-w-0">
        <div v-if="selectedFile" class="editor-toolbar">
          <div class="min-w-0">
            <p class="meta text-ink-2">{{ t('pages.admin.content.selected') }}</p>
            <p class="mt-1 truncate font-mono text-sm">{{ selectedFile.path }}</p>
            <p class="mt-1 text-xs text-ink-2">
              <template v-if="updatedAt">
                {{
                  t('pages.admin.content.updatedAt', {
                    date: formatDate(updatedAt),
                    email: updatedBy || '—',
                  })
                }}
              </template>
              <template v-else>{{ t('pages.admin.content.neverUpdated') }}</template>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="meta badge" :class="selectedFile.source === 'neon' ? 'badge-neon' : ''">
              {{
                selectedFile.source === 'neon'
                  ? t('pages.admin.content.editedNeon')
                  : t('pages.admin.content.builtIn')
              }}
            </span>
            <a :href="viewHref(selectedFile)" target="_blank" rel="noopener" class="btn btn-ghost">
              <span>{{ t('pages.admin.content.viewPage') }}</span>
              <AppIcon name="arrow-up-right" size="size-4" />
            </a>
          </div>
        </div>

        <template v-if="selectedFile">
          <label class="mt-5 block">
            <span class="sr-only">
              {{ t('pages.admin.content.editorLabel', { path: selectedFile.path }) }}
            </span>
            <textarea
              v-model="raw"
              class="field editor-textarea"
              :aria-label="t('pages.admin.content.editorLabel', { path: selectedFile.path })"
              spellcheck="false"
              autocapitalize="off"
              autocomplete="off"
              :disabled="loading || saving"
              :rows="26"
            />
          </label>

          <div class="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="btn justify-center"
              :disabled="saving || loading || !dirty"
              data-testid="content-save"
              @click="onSave"
            >
              <AppIcon name="save" size="size-4" />
              <span>{{
                saving ? t('pages.admin.content.saving') : t('pages.admin.content.save')
              }}</span>
            </button>
            <button type="button" class="btn btn-ghost" :disabled="saving" @click="onFormat">
              <AppIcon name="pen-line" size="size-4" />
              <span>{{ t('pages.admin.content.format') }}</span>
            </button>
            <button
              type="button"
              class="btn btn-ghost"
              :disabled="saving || !dirty"
              @click="onReset"
            >
              <AppIcon name="arrow-left" size="size-4" />
              <span>{{ t('pages.admin.content.reset') }}</span>
            </button>
            <span class="meta ml-auto !text-[0.66rem] text-ink-2">
              <template v-if="dirty">{{ t('pages.admin.content.unsaved') }} · </template>
              {{ t('pages.admin.content.lines', { count: String(lineCount) }) }}
            </span>
          </div>
        </template>

        <p v-else class="text-sm text-ink-2">{{ t('pages.admin.content.empty') }}</p>

        <p v-if="notice" class="panel-note mt-4" role="status">{{ notice }}</p>
        <p v-if="error" class="panel-error mt-4" role="alert">{{ error }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.panel-card {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  padding: 1.25rem 1.5rem;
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

.content-layout {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: minmax(0, 1fr);
}

@media (min-width: 1024px) {
  .content-layout {
    grid-template-columns: minmax(15rem, 18rem) minmax(0, 1fr);
    align-items: start;
  }

  .content-tree {
    position: sticky;
    top: calc(var(--header-h) + 1.25rem);
    max-height: calc(100svh - var(--header-h) - 2.5rem);
    overflow: auto;
  }
}

.tree-folder {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.4rem;
  font-family: var(--font-mono, monospace);
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  color: var(--ink-2);
}

.tree-count {
  margin-left: auto;
  font-size: 0.6rem;
  opacity: 0.7;
  white-space: nowrap;
}

.tree-file {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.45rem;
  padding: 0.4rem 0.5rem 0.4rem 1.1rem;
  border-radius: calc(var(--radius) * 0.45);
  font-size: 0.86rem;
  color: var(--ink-2);
  text-align: left;
  transition:
    background-color 0.2s,
    color 0.2s;
}

.tree-file:hover {
  background: var(--paper-2);
  color: var(--ink);
}

.tree-file.is-active {
  background: var(--ink);
  color: var(--paper);
}

.tree-dot {
  margin-left: auto;
  width: 0.42rem;
  height: 0.42rem;
  flex-shrink: 0;
  border-radius: 999px;
  background: var(--line-strong);
}

.tree-dot.is-neon {
  background: var(--signal);
}

.editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.55rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  font-size: 0.6rem;
  color: var(--ink-2);
}

.badge-neon {
  border-color: color-mix(in oklab, var(--signal) 45%, transparent);
  color: var(--signal);
}

.editor-textarea {
  width: 100%;
  min-height: 26rem;
  resize: vertical;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.8rem;
  line-height: 1.55;
  tab-size: 2;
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
