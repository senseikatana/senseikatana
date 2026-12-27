<script setup lang="ts">
/** Bloque de contacto, compartido entre la portada y la página /contact. */
const { t } = useI18n()
</script>

<template>
  <section id="contact" aria-labelledby="contact-title" class="section border-t border-line">
    <div class="page-shell">
      <div class="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 xl:gap-24">
        <div class="min-w-0">
          <p class="kicker">
            <span class="kicker-mark">//</span>{{ t('sections.contact.kicker') }}
          </p>
          <h2 id="contact-title" class="display display-lg reveal mt-5 max-w-xl">
            {{ t('sections.contact.title') }}
          </h2>
          <p class="lead mt-6 max-w-xl">
            {{ t('sections.contact.body') }}
          </p>

          <p class="chip chip-craft mt-6 !h-auto !py-2">
            <span aria-hidden="true" class="mr-2 size-2 rounded-full bg-signal" />
            {{ t('sections.contact.availability') }} — {{ t('sections.contact.projects') }}
          </p>

          <h3 class="meta mt-10 !text-[0.72rem] !text-ink">
            {{ t('sections.contact.channelsTitle') }}
          </h3>
          <div class="mt-4">
            <ContactChannels />
          </div>

          <p class="meta mt-5 flex items-center gap-2 !text-[0.68rem]">
            <AppIcon name="clock" size="size-3.5" />
            {{ t('sections.contact.responseTime') }}
          </p>

          <dl class="mt-8 grid gap-3 border-t border-line pt-6 text-[0.9rem] sm:grid-cols-1">
            <div class="flex gap-4">
              <dt class="meta w-28 shrink-0 !text-[0.68rem]">
                {{ t('sections.contact.basedIn') }}
              </dt>
              <dd class="text-ink-2">{{ t('sections.contact.basedInValue') }}</dd>
            </div>
            <div class="flex gap-4">
              <dt class="meta w-28 shrink-0 !text-[0.68rem]">
                {{ t('sections.contact.languages') }}
              </dt>
              <dd class="text-ink-2">{{ t('sections.contact.languagesValue') }}</dd>
            </div>
            <div class="flex gap-4">
              <dt class="meta w-28 shrink-0 !text-[0.68rem]">
                {{ t('sections.contact.availability') }}
              </dt>
              <dd class="text-ink-2">{{ t('sections.contact.projects') }}</dd>
            </div>
          </dl>
        </div>

        <div
          class="reveal min-w-0 rounded-[var(--radius)] border border-line bg-paper-2/45 p-5 sm:p-8 lg:p-10"
        >
          <ContactForm />
        </div>
      </div>
    </div>
  </section>
</template>
