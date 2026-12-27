<script setup lang="ts">
/**
 * Formulario de contacto con varios canales.
 *
 * El visitante elige por dónde quiere escribir: el formulario de correo
 * (que llega al endpoint `/api/contact`) o un mensaje preescrito que se
 * abre en WhatsApp o Telegram. Mantiene el campo honeypot y el contador de
 * caracteres del sitio original.
 */
import { directMessage, mailtoLink, telegramShareLink, whatsappLink } from '~/data/contact'

type Channel = 'email' | 'whatsapp' | 'telegram'

const { t } = useI18n()

const form = reactive({
  name: '',
  email: '',
  message: '',
  website: '',
})

const channel = ref<Channel>('email')
const state = ref<'idle' | 'sending' | 'sent' | 'error' | 'opened'>('idle')
const errorMessage = ref('')

/** Primer campo; recibe el foco al entrar en la página. */
const nameInput = ref<HTMLInputElement | null>(null)

onMounted(() => {
  nameInput.value?.focus({ preventScroll: true })
})

const MIN_MESSAGE = 20

const messageLength = computed(() => form.message.trim().length)

const channels = computed<{ id: Channel; labelKey: string; icon: string }[]>(() => [
  { id: 'email', labelKey: 'sections.contact.form.channelEmail', icon: 'mail' },
  { id: 'whatsapp', labelKey: 'sections.contact.form.channelWhatsapp', icon: 'whatsapp' },
  { id: 'telegram', labelKey: 'sections.contact.form.channelTelegram', icon: 'telegram' },
])

const isEmailChannel = computed(() => channel.value === 'email')

const isValid = computed(() => {
  if (!form.name.trim()) return false
  if (messageLength.value < MIN_MESSAGE) return false
  if (isEmailChannel.value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  }
  return true
})

const statusText = computed(() => {
  if (state.value === 'sent') return t('sections.contact.form.sent')
  if (state.value === 'opened') return t('sections.contact.form.opened')
  if (state.value === 'error') return errorMessage.value
  return t('sections.contact.form.note')
})

const submitLabel = computed(() => {
  if (state.value === 'sending') return t('sections.contact.form.sending')
  if (channel.value === 'whatsapp') return t('sections.contact.form.submitWhatsapp')
  if (channel.value === 'telegram') return t('sections.contact.form.submitTelegram')
  return t('sections.contact.form.submit')
})

async function onSubmit() {
  if (!isValid.value || state.value === 'sending') return
  state.value = 'sending'
  errorMessage.value = ''

  const name = form.name.trim()
  const message = form.message.trim()

  if (channel.value === 'whatsapp') {
    window.open(whatsappLink(directMessage(name, message)), '_blank', 'noopener,noreferrer')
    state.value = 'opened'
    return
  }

  if (channel.value === 'telegram') {
    window.open(telegramShareLink(directMessage(name, message)), '_blank', 'noopener,noreferrer')
    state.value = 'opened'
    return
  }

  try {
    await $fetch('/api/contact', {
      method: 'POST',
      body: { ...form },
    })
    state.value = 'sent'
    form.name = ''
    form.email = ''
    form.message = ''
  } catch (error) {
    state.value = 'error'
    errorMessage.value =
      (error as { data?: { statusMessage?: string } })?.data?.statusMessage ??
      t('sections.contact.form.error')
  }
}
</script>

<template>
  <form
    data-testid="contact-form"
    novalidate
    class="grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
    @submit.prevent="onSubmit"
  >
    <fieldset class="sm:col-span-2 lg:col-span-1 xl:col-span-2">
      <legend class="meta mb-3 !text-[0.68rem]">
        {{ t('sections.contact.form.channelLabel') }}
      </legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="option in channels"
          :key="option.id"
          type="button"
          :data-testid="`contact-form-channel-${option.id}`"
          :aria-pressed="channel === option.id"
          class="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[0.8rem] font-medium transition-colors"
          :class="
            channel === option.id
              ? 'border-signal bg-signal/10 text-ink'
              : 'border-line-strong text-mute hover:border-ink hover:text-ink'
          "
          @click="channel = option.id"
        >
          <AppIcon :name="option.icon" size="size-3.5" />
          {{ t(option.labelKey) }}
        </button>
      </div>
    </fieldset>

    <div>
      <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label for="contact-name" class="meta !text-[0.68rem]">{{
          t('sections.contact.form.name')
        }}</label>
      </div>
      <input
        id="contact-name"
        ref="nameInput"
        v-model="form.name"
        type="text"
        maxlength="120"
        autocomplete="name"
        :placeholder="t('sections.contact.form.namePlaceholder')"
        :aria-invalid="state === 'error'"
        data-testid="contact-form-name"
        class="field"
        name="name"
      />
    </div>

    <div v-if="isEmailChannel">
      <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label for="contact-email" class="meta !text-[0.68rem]">{{
          t('sections.contact.form.email')
        }}</label>
      </div>
      <input
        id="contact-email"
        v-model="form.email"
        type="email"
        maxlength="254"
        autocomplete="email"
        :placeholder="t('sections.contact.form.emailPlaceholder')"
        :aria-invalid="state === 'error'"
        data-testid="contact-form-email"
        class="field"
        name="email"
      />
    </div>

    <div class="sm:col-span-2 lg:col-span-1 xl:col-span-2">
      <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label for="contact-message" class="meta !text-[0.68rem]">{{
          t('sections.contact.form.message')
        }}</label>
        <span class="meta !text-[0.64rem]"
          >{{ messageLength }}/{{ MIN_MESSAGE }} {{ t('common.minLabel') }}</span
        >
      </div>
      <textarea
        id="contact-message"
        v-model="form.message"
        name="message"
        rows="4"
        maxlength="4000"
        :placeholder="t('sections.contact.form.messagePlaceholder')"
        :aria-invalid="state === 'error'"
        data-testid="contact-form-message"
        class="field resize-y"
      />
    </div>

    <div class="hidden" aria-hidden="true">
      <label for="contact-website">{{ t('common.website') }}</label>
      <input
        id="contact-website"
        v-model="form.website"
        type="text"
        tabindex="-1"
        autocomplete="off"
        name="website"
      />
    </div>

    <div
      class="flex flex-wrap items-center justify-between gap-4 sm:col-span-2 lg:col-span-1 xl:col-span-2"
    >
      <p
        data-testid="contact-form-status"
        class="meta max-w-xs leading-relaxed !normal-case !tracking-normal"
      >
        {{ statusText }}
      </p>
      <button
        type="submit"
        :aria-busy="state === 'sending'"
        :disabled="state === 'sending' || !isValid"
        data-testid="contact-form-submit"
        class="btn group disabled:cursor-not-allowed disabled:opacity-60"
      >
        {{ submitLabel }}
        <span class="btn-dot" aria-hidden="true">
          <AppIcon :name="channel === 'email' ? 'send' : 'arrow-up-right'" size="size-4" />
        </span>
      </button>
    </div>

    <p
      v-if="!isEmailChannel"
      class="text-[0.82rem] leading-relaxed text-mute sm:col-span-2 lg:col-span-1 xl:col-span-2"
    >
      {{ t('sections.contact.form.directNote') }}
      <a
        :href="mailtoLink(t('sections.contact.form.mailSubject'), form.message)"
        data-testid="contact-form-mailto-fallback"
        class="link font-semibold text-ink"
      >
        {{ t('sections.contact.form.mailFallback') }}
      </a>
    </p>
  </form>
</template>
