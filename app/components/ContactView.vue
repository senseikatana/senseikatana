<script setup lang="ts">
/**
 * Vista compartida de la página. La usan las rutas del inglés y las de
 * sus versiones traducidas: el idioma lo marca el prefijo de la URL.
 */
/**
 * Página de contacto.
 *
 * Título y texto de presentación arriba, formulario compacto debajo (con
 * foco automático en el primer campo al entrar) y, como secciones extra, los
 * canales directos y los datos de residencia/idiomas/disponibilidad.
 */
const route = useRoute()
const { t } = useI18n()
const { info } = useContact()

const basedInValue = computed(() => info.value.basedInValue)

useSeo({
  title: computed(() => t('pages.contact.seoTitle')),
  description: computed(() => t('pages.contact.seoDescription')),
  path: route.path,
})
</script>

<template>
  <div>
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <header data-page-hero class="page-shell pt-6 pb-10 sm:pt-10 sm:pb-12">
      <div class="max-w-4xl">
        <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.contact.kicker') }}</p>
        <h1 data-testid="contact-title" class="display display-lg reveal mt-5 max-w-3xl">
          {{ t('sections.contact.title') }}
        </h1>
        <p class="lead mt-6 max-w-2xl">{{ t('sections.contact.body') }}</p>
      </div>
    </header>

    <!-- Formulario: compacto y con foco automático en el primer campo. A su
         lado, un panel de apoyo para que no quede hueco vacío. -->
    <section class="page-shell pb-14 sm:pb-20">
      <div class="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        <div
          class="reveal rounded-[var(--radius)] border border-line bg-paper-2/45 p-5 sm:p-8"
        >
          <ContactForm />
        </div>
        <aside class="reveal flex flex-col gap-5 lg:sticky lg:top-28 lg:pt-2">
          <p class="kicker">
            <span class="kicker-mark">//</span>{{ t('sections.contact.channelsTitle') }}
          </p>
          <p class="max-w-md text-[0.95rem] leading-relaxed text-mute">
            {{ t('sections.contact.channelsIntro') }}
          </p>
          <p class="meta flex items-center gap-2 !text-[0.68rem]">
            <AppIcon name="clock" size="size-3.5" />
            {{ t('sections.contact.responseTime') }}
          </p>
        </aside>
      </div>
    </section>

    <!-- Canales directos, como sección extra. -->
    <section class="section border-t border-line">
      <div class="page-shell">
        <div class="border-b border-line pb-7">
          <h2 class="display display-md">{{ t('sections.contact.channelsTitle') }}</h2>
        </div>
        <div class="mt-7">
          <ContactChannels />
        </div>
      </div>
    </section>

    <!-- Datos: residencia, idiomas y disponibilidad. -->
    <section class="section border-t border-line">
      <div class="page-shell">
        <dl class="grid gap-5 sm:grid-cols-3">
          <div class="flex flex-col gap-1.5 border-l border-line pl-4">
            <dt class="meta !text-[0.66rem]">{{ t('sections.contact.basedIn') }}</dt>
            <dd class="text-[0.95rem] text-ink-2">{{ basedInValue }}</dd>
          </div>
          <div class="flex flex-col gap-1.5 border-l border-line pl-4">
            <dt class="meta !text-[0.66rem]">{{ t('sections.contact.languages') }}</dt>
            <dd class="text-[0.95rem] text-ink-2">{{ t('sections.contact.languagesValue') }}</dd>
          </div>
          <div class="flex flex-col gap-1.5 border-l border-line pl-4">
            <dt class="meta !text-[0.66rem]">{{ t('sections.contact.availability') }}</dt>
            <dd class="text-[0.95rem] text-ink-2">{{ t('sections.contact.projects') }}</dd>
          </div>
        </dl>
      </div>
    </section>
  </div>
</template>
