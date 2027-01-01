<script setup lang="ts">
/**
 * Vista compartida de la página. La usan las rutas del inglés y las de
 * sus versiones traducidas: el idioma lo marca el prefijo de la URL.
 */
import type { Platform, SecondHandItem } from '~/data/content/types'

const route = useRoute()
const { t, locale, localePath, dictionary } = useI18n()

const secondHandItems = computed(
  () => dictionary.value.resourceCatalog.secondHand as SecondHandItem[],
)

useSeo({
  title: computed(() => t('pages.resources.secondHand.seoTitle')),
  description: computed(() => t('pages.resources.secondHand.seoDescription')),
  path: route.path,
})

function platformLabel(platform: Platform): string {
  if (platform === 'direct') return t('pages.resources.secondHand.directSale')
  if (platform === 'other') return t('pages.resources.secondHand.externalListing')
  const labels: Record<Exclude<Platform, 'direct' | 'other'>, string> = {
    hotmart: 'Hotmart',
    wallapop: 'Wallapop',
    vinted: 'Vinted',
  }
  return labels[platform]
}
</script>

<template>
  <div class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <NuxtLink
        :to="localePath(locale, '/resources')"
        data-testid="resources-back"
        class="meta inline-flex items-center gap-2 transition-colors hover:text-signal"
      >
        <AppIcon name="arrow-left" size="size-3.5" />
        {{ t('pages.resources.back') }}
      </NuxtLink>

      <div data-page-hero class="mt-8 max-w-3xl pb-10 sm:pb-14">
        <p class="kicker">
          <span class="kicker-mark">//</span>{{ t('pages.resources.secondHand.kicker') }}
        </p>
        <h1 data-testid="resources-second-hand-title" class="display display-lg reveal mt-5">
          {{ t('pages.resources.secondHand.title') }}
        </h1>
        <p class="lead mt-6">
          {{ t('pages.resources.secondHand.intro') }}
        </p>
      </div>
    </div>

    <div class="page-shell pt-10 pb-20 sm:pt-12">
      <p
        data-testid="resources-second-hand-note"
        class="mt-6 max-w-3xl rounded-[calc(var(--radius)*0.55)] border border-line bg-paper-2/50 px-5 py-4 text-[0.9rem] leading-relaxed text-mute"
      >
        <span class="meta !text-[0.68rem] !text-ink">{{
          t('pages.resources.secondHand.noteLabel')
        }}</span><br>{{ t('pages.resources.secondHand.note') }}
      </p>

      <section
        id="resources-second-hand"
        data-testid="resources-second-hand"
        aria-labelledby="resources-second-hand-title"
        class="mt-12 max-w-3xl border-t border-line pt-10"
      >
        <h2 id="resources-second-hand-list-title" class="display display-sm">
          {{ t('pages.resources.secondHand.availableTitle') }}
        </h2>

        <ul v-if="secondHandItems.length" class="mt-6 grid gap-4 sm:grid-cols-2">
          <li
            v-for="item in secondHandItems"
            :key="item.slug"
            :data-testid="`resources-second-hand-item-${item.slug}`"
            class="group reveal flex h-full flex-col rounded-[var(--radius)] border border-line bg-paper-2/45 p-6 transition-colors hover:border-line-strong hover:bg-paper-2"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="meta !text-[0.68rem] !text-signal">
                  {{ platformLabel(item.platform) }}
                  <span v-if="item.sold" class="text-mute"
                    >· {{ t('pages.resources.secondHand.sold') }}</span
                  >
                </p>
                <h3 class="display display-sm mt-2">
                  {{ item.title }}
                </h3>
              </div>
              <p class="font-mono text-[0.78rem] text-ink">{{ item.price }}</p>
            </div>
            <p class="mt-3 text-[0.92rem] leading-relaxed text-mute">
              {{ item.note }}
            </p>
            <p class="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-mute">
              {{ item.condition }}
            </p>
            <a
              v-if="item.url"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              :data-testid="`resources-second-hand-item-${item.slug}-open`"
              :aria-label="t('common.ariaOpenListing', { title: item.title })"
              class="link mt-4 inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink transition-colors hover:text-signal"
            >
              {{ t('pages.resources.secondHand.seeListing') }}
              <AppIcon name="arrow-up-right" size="size-3.5" />
            </a>
          </li>
        </ul>

        <p
          v-else
          data-testid="resources-second-hand-empty"
          class="mt-5 max-w-xl text-[0.94rem] leading-relaxed text-mute"
        >
          {{ t('pages.resources.secondHand.empty') }}
        </p>
      </section>

      <div class="mt-12 max-w-3xl border-t border-line pt-10">
        <NuxtLink :to="localePath(locale, '/contact')" data-testid="resources-second-hand-cta" class="btn group">
          {{ t('pages.resources.secondHand.cta') }}
        </NuxtLink>
        <p class="mt-4 max-w-xl text-[0.86rem] leading-relaxed text-mute">
          {{ t('pages.resources.secondHand.footerMeta') }}
        </p>
      </div>
    </div>
  </div>
</template>
