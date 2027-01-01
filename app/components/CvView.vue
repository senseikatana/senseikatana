<script setup lang="ts">
/**
 * Vista compartida de la página. La usan las rutas del inglés y las de
 * sus versiones traducidas: el idioma lo marca el prefijo de la URL.
 */
/**
 * Página del CV. El PDF nunca se publica en claro: se guarda cifrado con
 * AES-GCM en `/cv-data/cv.enc` (fuera de `/cv` para no chocar con la ruta de
 * la página) y se descifra en el navegador con la clave que llega en el
 * fragmento de la URL (`#<clave>`) o desde la configuración.
 */
const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()

useSeo({
  title: computed(() => t('pages.cv.seoTitle')),
  description: computed(() => t('pages.cv.seoDescription')),
  path: route.path,
  noIndex: true,
})

const statusKey = ref('pages.cv.statusChecking')
const status = computed(() => t(statusKey.value))
const error = ref(false)
const ready = ref(false)
const frame = ref<HTMLIFrameElement | null>(null)
const openLink = ref<HTMLAnchorElement | null>(null)
const downloadLink = ref<HTMLAnchorElement | null>(null)

function keyToBytes(value: string): Uint8Array {
  // Acepta claves en hexadecimal (32/48/64 caracteres) o base64url; ambas son
  // representaciones habituales de una clave AES de 128, 192 o 256 bits.
  if (/^(?:[0-9a-fA-F]{2}){16,32}$/.test(value)) {
    const bytes = new Uint8Array(value.length / 2)
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Number.parseInt(value.slice(i * 2, i * 2 + 2), 16)
    }
    return bytes
  }
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(new ArrayBuffer(binary.length))
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function showError(messageKey: string) {
  statusKey.value = messageKey
  error.value = true
}

async function unlockCv() {
  const embeddedKey = (config.public.cvKey as string) ?? ''
  const hashKey = decodeURIComponent(window.location.hash.replace(/^#/, ''))
  const keyValue = embeddedKey || hashKey

  if (!keyValue) {
    showError('pages.cv.unavailableNoKey')
    return
  }

  if (!window.crypto?.subtle) {
    showError('pages.cv.unavailableOldBrowser')
    return
  }

  try {
    const keyBytes = keyToBytes(keyValue)
    if (![16, 24, 32].includes(keyBytes.length)) throw new Error('invalid key')

    const response = await fetch('/cv-data/cv.enc', { cache: 'no-store', credentials: 'omit' })
    if (!response.ok) throw new Error('file unavailable')

    const packed = new Uint8Array(await response.arrayBuffer())
    if (packed.length < 29) throw new Error('corrupt file')

    const iv = packed.slice(0, 12) as Uint8Array<ArrayBuffer>
    const ciphertext = packed.slice(12) as Uint8Array<ArrayBuffer>
    const key = await crypto.subtle.importKey(
      'raw',
      keyBytes as Uint8Array<ArrayBuffer>,
      { name: 'AES-GCM' },
      false,
      ['decrypt'],
    )
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
    const header = new TextDecoder('latin1').decode(
      new Uint8Array(plain, 0, 5) as Uint8Array<ArrayBuffer>,
    )
    if (header !== '%PDF-') throw new Error('not a pdf')

    const blob = new Blob([plain], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)

    if (frame.value) frame.value.src = `${url}#toolbar=1&view=FitH`
    if (openLink.value) openLink.value.href = url
    if (downloadLink.value) downloadLink.value.href = url
    statusKey.value = 'pages.cv.statusLoaded'
    ready.value = true
  } catch {
    showError('pages.cv.unavailableDecrypt')
  }
}

onMounted(() => {
  void unlockCv()
})
</script>

<template>
  <div class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <div class="mx-auto max-w-3xl">
        <div data-page-hero class="pb-10 sm:pb-14">
          <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.cv.kicker') }}</p>
          <p class="meta mt-5 !text-[0.7rem] !text-signal">(SK:) · Sergio Jurado</p>
          <h1 class="display display-lg reveal mt-4">Sergio Jurado · CV</h1>

          <p
            id="cv-status"
            data-testid="cv-status"
            role="status"
            aria-live="polite"
            class="lead mt-6"
          >
            {{ status }}
          </p>
        </div>
      </div>
    </div>

    <div class="page-shell pt-10 pb-20 sm:pt-12">
      <div class="mx-auto max-w-3xl">
        <div
          v-if="error"
          id="cv-error"
          class="rounded-[var(--radius)] border border-line bg-paper-2/50 p-6"
        >
          <p class="meta !text-[0.68rem] !text-signal">
            {{ t('pages.cv.unavailableLabel') }}
          </p>
          <p class="mt-3 text-[0.95rem] leading-relaxed text-mute">
            {{ t('pages.cv.unavailableTitle') }}
            <a href="mailto:workjourney759@protonmail.com" class="link font-semibold text-ink"
              >workjourney759@protonmail.com</a
            >.
          </p>
        </div>

        <div v-if="ready" id="cv-ready" data-testid="cv-ready" class="mt-6">
          <div class="flex flex-wrap items-center gap-3">
            <a
              id="cv-open"
              ref="openLink"
              data-testid="cv-open"
              target="_blank"
              rel="noopener noreferrer"
              class="btn"
            >
              {{ t('pages.cv.openPdf') }}
              <span class="btn-dot" aria-hidden="true">
                <AppIcon name="arrow-up-right" size="size-4" />
              </span>
            </a>
            <a
              id="cv-download"
              ref="downloadLink"
              data-testid="cv-download"
              download="Sergio-Jurado-CV.pdf"
              class="btn btn-ghost"
            >
              {{ t('pages.cv.downloadCv') }}
            </a>
          </div>

          <p
            class="mt-4 rounded-[calc(var(--radius)*0.55)] border border-line bg-paper-2/45 px-4 py-3 text-[0.86rem] leading-relaxed text-mute"
          >
            {{ t('pages.cv.note') }}
          </p>

          <iframe
            id="cv-frame"
            ref="frame"
            title="Sergio Jurado — CV"
            class="mt-6 h-[72vh] min-h-[28rem] w-full rounded-[var(--radius)] border border-line bg-paper-2"
          />
        </div>
      </div>
    </div>
  </div>
</template>
