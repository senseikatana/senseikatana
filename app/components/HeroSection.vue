<script setup lang="ts">
/**
 * Hero de la portada: presentación sobre la ilustración de fondo. Las cifras
 * viven en el manifiesto, donde se animan al entrar en pantalla.
 *
 * El lead son dos piezas: una frase fija que hace de CTA ("Traeme el cuello
 * de botella") y, debajo, la promesa concreta de cada servicio del sitio,
 * escrita palabra a palabra con un caret que parpadea. Las promesas salen del
 * propio contenido (`heroLine` en cada servicio), así que el hero y la
 * sección de servicios nunca se contradicen.
 */
const { profile } = useSiteData()
const { t, locale, localePath } = useI18n()

const props = defineProps<{
  /** Servicios de la portada: de aquí sale la cola rotativa del hero. */
  services: Array<{ heroLine?: string }>
}>()

/** Frase fija del lead: el CTA que abre el hero. */
const lead = computed(() => t('ui.heroLead'))

/** Colas rotativas: la promesa de cada servicio, tal cual la define el contenido. */
const tails = computed(() =>
  props.services
    .map((service) => service.heroLine?.trim())
    .filter((line): line is string => Boolean(line)),
)
</script>

<template>
  <section
    id="top"
    data-page-hero
    data-header-tone="light"
    aria-labelledby="hero-title"
    class="relative isolate flex min-h-[clamp(32rem,78svh,52rem)] items-center overflow-hidden bg-paper"
  >
    <div aria-hidden="true" class="hero-cover" />

    <div class="shell relative pt-[clamp(2rem,5vw,4.5rem)] pb-[clamp(3.5rem,7vw,6rem)]">
      <div class="rise grid gap-y-10 sm:mt-0">
        <div class="rise min-w-0">
          <h1 id="hero-title" class="display hero-title">
            <span class="block">
              {{ t('ui.hello') }} {{ profile.name }}<span class="text-signal">.</span>
            </span>
          </h1>

          <p class="hero-lead mt-6 max-w-[46ch]">
            <span class="hero-lead-cta">{{ lead }}</span>
            <RotatingTail :tails="tails" />
          </p>

          <div class="mt-8 flex flex-wrap items-center gap-3">
            <NuxtLink
              :to="localePath(locale, '/contact')"
              data-testid="hero-cta-contact"
              class="btn group"
            >
              {{ t('ui.heroCta') }}
              <span class="btn-dot" aria-hidden="true">
                <AppIcon name="arrow-up-right" size="size-4" />
              </span>
            </NuxtLink>
            <NuxtLink
              :to="localePath(locale, '/works')"
              data-testid="hero-cta-works"
              class="btn btn-ghost group"
            >
              {{ t('ui.heroCtaWorks') }}
              <AppIcon
                name="arrow-right"
                size="size-4"
                class="transition-transform duration-500 group-hover:translate-x-1"
              />
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
