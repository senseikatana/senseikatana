<script setup lang="ts">
/**
 * Página de contacto.
 *
 * Título y texto de presentación arriba, formulario compacto debajo (con
 * foco automático en el primer campo al entrar) y, como secciones extra, los
 * canales directos y los datos de residencia/idiomas/disponibilidad.
 */
const { t } = useI18n()

useHead({
  title: computed(() => t('pages.contact.seoTitle')),
  meta: [
    {
      name: 'description',
      content: computed(() => t('pages.contact.seoDescription')),
    },
  ],
  link: [{ rel: 'canonical', href: 'https://senseikatana.com/contact' as const }],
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

    <!-- Formulario: compacto y con foco automático en el primer campo. -->
    <section class="page-shell pb-14 sm:pb-20">
      <div
        class="reveal max-w-3xl self-start rounded-[var(--radius)] border border-line bg-paper-2/45 p-5 sm:p-8"
      >
        <ContactForm />
      </div>
    </section>

    <!-- Canales directos, como sección extra. -->
    <section class="section border-t border-line">
      <div class="page-shell">
        <div
          class="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-line pb-7"
        >
          <h2 class="display display-md">{{ t('sections.contact.channelsTitle') }}</h2>
          <p class="meta max-w-xs !text-[0.68rem] sm:text-right">
            {{ t('sections.contact.channelsIntro') }}
          </p>
        </div>
        <div class="mt-7">
          <ContactChannels />
        </div>
        <p class="meta mt-5 flex items-center gap-2 !text-[0.68rem]">
          <AppIcon name="clock" size="size-3.5" />
          {{ t('sections.contact.responseTime') }}
        </p>
      </div>
    </section>

    <!-- Datos: residencia, idiomas y disponibilidad. -->
    <section class="section border-t border-line">
      <div class="page-shell">
        <dl class="grid gap-5 sm:grid-cols-3">
          <div class="flex flex-col gap-1.5 border-l border-line pl-4">
            <dt class="meta !text-[0.66rem]">{{ t('sections.contact.basedIn') }}</dt>
            <dd class="text-[0.95rem] text-ink-2">{{ t('sections.contact.basedInValue') }}</dd>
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
