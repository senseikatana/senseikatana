<script setup lang="ts">
/**
 * Gestor de archivos del panel: sube imágenes y PDFs a Neon Object Storage,
 * lista los archivos registrados en Neon y permite copiar su URL pública o
 * borrarlos (objeto del bucket + registro).
 */
import { detectMedia, formatBytes, MAX_UPLOAD_BYTES } from '~/utils/media'

interface SiteFileInfo {
  key: string
  bucket: string
  url: string
  mime: string
  size: number
  originalName: string
  uploadedAt: string
  uploadedBy: string | null
}

const { t, locale } = useI18n()
const requestFetch = useRequestFetch()

const { data: filesResponse, error: loadError } = await useAsyncData('admin-files', () =>
  requestFetch<{ files: SiteFileInfo[] }>('/api/admin/files'),
)

const files = ref<SiteFileInfo[]>(filesResponse.value?.files ?? [])
const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const uploading = ref(false)
const deletingKey = ref('')
const copiedKey = ref('')
const notice = ref('')
const error = ref('')

const hasFiles = computed(() => files.value.length > 0)
const loadErrorText = computed(() => (loadError.value ? t('pages.admin.files.loadError') : ''))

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

function onPickFile(event: Event) {
  const target = event.target as HTMLInputElement
  selectedFile.value = target.files?.[0] ?? null
  error.value = ''
  notice.value = ''
}

async function onUpload() {
  error.value = ''
  notice.value = ''

  const file = selectedFile.value
  if (!file) {
    error.value = t('pages.admin.files.missingFile')
    return
  }
  if (!detectMedia(file.name, file.type)) {
    error.value = t('pages.admin.files.badType')
    return
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    error.value = t('pages.admin.files.tooLarge')
    return
  }

  uploading.value = true
  try {
    const form = new FormData()
    form.append('file', file)
    const uploaded = await $fetch<SiteFileInfo>('/api/admin/files', {
      method: 'POST',
      body: form,
    })
    files.value = [uploaded, ...files.value]
    selectedFile.value = null
    if (fileInput.value) fileInput.value.value = ''
    notice.value = t('pages.admin.files.uploaded')
  } catch (errorValue) {
    error.value = messageFrom(errorValue, t('pages.admin.files.uploadError'))
  } finally {
    uploading.value = false
  }
}

async function copyUrl(file: SiteFileInfo) {
  error.value = ''
  try {
    await navigator.clipboard.writeText(file.url)
  } catch {
    // Fallback para navegadores sin portapapeles asíncrono.
    const input = document.createElement('textarea')
    input.value = file.url
    input.style.position = 'fixed'
    input.style.opacity = '0'
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    input.remove()
  }
  copiedKey.value = file.key
  window.setTimeout(() => {
    if (copiedKey.value === file.key) copiedKey.value = ''
  }, 2000)
}

async function onDelete(file: SiteFileInfo) {
  if (!window.confirm(t('pages.admin.files.deleteConfirm', { name: file.originalName }))) {
    return
  }

  error.value = ''
  notice.value = ''
  deletingKey.value = file.key
  try {
    await $fetch('/api/admin/files', {
      method: 'DELETE',
      query: { key: file.key },
    })
    files.value = files.value.filter((item) => item.key !== file.key)
    notice.value = t('pages.admin.files.deleted')
  } catch (errorValue) {
    error.value = messageFrom(errorValue, t('pages.admin.files.deleteError'))
  } finally {
    deletingKey.value = ''
  }
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString(locale.value, { dateStyle: 'medium', timeStyle: 'short' })
}

useSeo({
  title: computed(() => `${t('pages.admin.files.title')} — ${t('pages.admin.kicker')}`),
  description: computed(() => t('pages.admin.files.lead')),
  path: '/admin/files',
  noIndex: true,
})
</script>

<template>
  <div>
    <p class="meta text-signal">{{ t('pages.admin.kicker') }}</p>
    <h1 class="display mt-3 text-3xl sm:text-4xl">{{ t('pages.admin.files.title') }}</h1>
    <p class="mt-3 max-w-2xl text-ink-2">{{ t('pages.admin.files.lead') }}</p>

    <!-- Subida -->
    <section class="panel-card mt-8">
      <h2 class="panel-card__title">
        <AppIcon name="upload" size="size-4" />
        {{ t('pages.admin.files.upload') }}
      </h2>
      <p class="mt-2 text-sm text-ink-2">{{ t('pages.admin.files.uploadHint') }}</p>

      <form class="mt-5 flex flex-wrap items-end gap-3" @submit.prevent="onUpload">
        <label class="min-w-0 flex-1">
          <span class="meta block">{{ t('pages.admin.files.chooseFile') }}</span>
          <input
            ref="fileInput"
            class="field mt-2 w-full"
            type="file"
            name="file"
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif,application/pdf"
            :disabled="uploading"
            data-testid="files-input"
            @change="onPickFile"
          />
        </label>
        <button
          type="submit"
          class="btn justify-center"
          :disabled="uploading || !selectedFile"
          data-testid="files-upload"
        >
          <AppIcon name="upload" size="size-4" />
          <span>{{
            uploading ? t('pages.admin.files.uploading') : t('pages.admin.files.upload')
          }}</span>
        </button>
      </form>
      <p class="mt-2 text-xs text-ink-2">
        {{ selectedFile ? selectedFile.name : t('pages.admin.files.noFile') }}
        <template v-if="selectedFile"> · {{ formatBytes(selectedFile.size) }}</template>
      </p>
    </section>

    <p v-if="notice" class="panel-note mt-4" role="status">{{ notice }}</p>
    <p v-if="error || loadErrorText" class="panel-error mt-4" role="alert">
      {{ error || loadErrorText }}
    </p>

    <!-- Listado -->
    <section class="panel-card mt-6">
      <h2 class="panel-card__title">
        <AppIcon name="image" size="size-4" />
        {{ t('pages.admin.files.listTitle') }}
      </h2>

      <ul v-if="hasFiles" class="mt-5 flex flex-col gap-3">
        <li
          v-for="file in files"
          :key="file.key"
          class="file-row"
          :data-testid="`file-row-${file.key}`"
        >
          <div class="file-thumb">
            <img
              v-if="file.mime.startsWith('image/')"
              :src="file.url"
              :alt="file.originalName"
              loading="lazy"
              decoding="async"
            />
            <AppIcon v-else name="file-text" size="size-5" />
          </div>

          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium">{{ file.originalName }}</p>
            <p class="mt-0.5 truncate font-mono text-[0.68rem] text-ink-2">{{ file.key }}</p>
            <p class="mt-1 text-xs text-ink-2">
              {{ file.mime }} · {{ formatBytes(file.size) }} ·
              {{
                t('pages.admin.files.uploadedAt', {
                  date: formatDate(file.uploadedAt),
                })
              }}
            </p>
            <p class="mt-1 truncate font-mono text-[0.66rem] text-ink-2">{{ file.url }}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" class="btn btn-ghost" @click="copyUrl(file)">
              <AppIcon name="copy" size="size-4" />
              <span>{{
                copiedKey === file.key
                  ? t('pages.admin.files.copied')
                  : t('pages.admin.files.copyUrl')
              }}</span>
            </button>
            <a :href="file.url" target="_blank" rel="noopener" class="btn btn-ghost">
              <span>{{ t('pages.admin.files.open') }}</span>
              <AppIcon name="arrow-up-right" size="size-4" />
            </a>
            <button
              type="button"
              class="btn btn-ghost file-delete"
              :disabled="deletingKey === file.key"
              @click="onDelete(file)"
            >
              <AppIcon name="trash" size="size-4" />
              <span>{{
                deletingKey === file.key
                  ? t('pages.admin.files.deleting')
                  : t('pages.admin.files.delete')
              }}</span>
            </button>
          </div>
        </li>
      </ul>

      <p v-else class="mt-4 text-sm text-ink-2">{{ t('pages.admin.files.empty') }}</p>
    </section>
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

.file-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  border: 1px solid var(--line);
  border-radius: calc(var(--radius) * 0.6);
  padding: 0.75rem 0.9rem;
}

.file-thumb {
  display: flex;
  width: 3.5rem;
  height: 3.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: calc(var(--radius) * 0.45);
  background: var(--paper-2);
  color: var(--ink-2);
}

.file-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.file-delete {
  color: var(--signal);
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
