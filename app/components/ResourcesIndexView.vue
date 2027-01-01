<script setup lang="ts">
/**
 * Vista compartida de la página. La usan las rutas del inglés y las de
 * sus versiones traducidas: el idioma lo marca el prefijo de la URL.
 */
import type { ResourceProduct } from '~/data/content/types'

const route = useRoute()
const { t, locale, localePath, dictionary } = useI18n()

const resourceProducts = computed(
  () => dictionary.value.resourceCatalog.products as ResourceProduct[],
)

useSeo({
  title: computed(() => t('pages.resources.index.seoTitle')),
  description: computed(() => t('pages.resources.index.seoDescription')),
  path: route.path,
})
</script>

<template>
  <div class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <div data-page-hero class="max-w-2xl pb-10 sm:pb-14">
        <p class="kicker">
          <span class="kicker-mark">//</span>{{ t('pages.resources.index.kicker') }}
        </p>
        <h1 data-testid="affiliate-title" class="display display-lg reveal mt-5">
          {{ t('pages.resources.index.title') }}
        </h1>
        <p class="lead mt-6">
          {{ t('pages.resources.index.intro') }}
        </p>
      </div>
    </div>

    <div class="page-shell pt-10 pb-20 sm:pt-12">
      <p
        data-testid="affiliate-disclosure"
        class="mt-6 max-w-3xl rounded-[calc(var(--radius)*0.55)] border border-line bg-paper-2/50 px-5 py-4 text-[0.9rem] leading-relaxed text-mute"
      >
        <span class="meta !text-[0.68rem] !text-ink">{{
          t('pages.resources.disclosureLabel')
        }}</span><br>{{ t('pages.resources.disclosure') }}
      </p>

      <section
        data-testid="affiliate-products"
        aria-labelledby="affiliate-products-title"
        class="mt-12 max-w-3xl border-t border-line pt-10"
      >
        <h2 id="affiliate-products-title" class="display display-sm">
          {{ t('pages.resources.index.recommendedTitle') }}
        </h2>
        <ul v-if="resourceProducts.length" class="mt-6 grid gap-4 sm:grid-cols-2">
          <li
            v-for="product in resourceProducts"
            :key="product.id"
            class="group reveal flex h-full flex-col rounded-[var(--radius)] border border-line bg-paper-2/45 p-6 transition-colors hover:border-line-strong hover:bg-paper-2"
          >
            <p class="meta !text-[0.68rem] !text-signal">
              {{ product.category }}
            </p>
            <h3 class="display display-sm mt-3 transition-colors group-hover:text-signal">
              {{ product.title }}
            </h3>
            <p class="mt-3 text-[0.92rem] leading-relaxed text-mute">
              {{ product.summary }}
            </p>
            <p v-if="product.price" class="meta mt-3 !text-[0.7rem] !text-ink">
              {{ product.price }}
            </p>
            <a
              v-if="product.url"
              :href="product.url"
              target="_blank"
              rel="noopener noreferrer"
              :data-testid="`affiliate-product-${product.id}-open`"
              :aria-label="t('common.ariaOpenProduct', { title: product.title })"
              class="link mt-4 inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink transition-colors hover:text-signal"
            >
              {{
                product.affiliate
                  ? t('pages.resources.products.hotmartLink')
                  : t('pages.resources.products.open')
              }}
              <AppIcon name="arrow-up-right" size="size-3.5" />
            </a>
          </li>
        </ul>
        <p
          v-else
          data-testid="affiliate-products-empty"
          class="mt-5 max-w-xl text-[0.94rem] leading-relaxed text-mute"
        >
          {{ t('pages.resources.index.recommendedEmpty') }}
        </p>
        <NuxtLink
          :to="localePath(locale, '/resources/products')"
          class="link mt-6 inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-ink transition-colors hover:text-signal"
        >
          {{ t('pages.resources.index.allProducts') }}
          <AppIcon name="arrow-right" size="size-3.5" />
        </NuxtLink>
      </section>

      <section
        aria-labelledby="affiliate-overview-title"
        class="mt-12 max-w-3xl border-t border-line pt-10"
      >
        <h2 id="affiliate-overview-title" class="display display-sm">
          {{ t('pages.resources.index.moreTitle') }}
        </h2>
        <ul class="mt-6 grid gap-4 sm:grid-cols-2">
          <li
            class="group reveal flex h-full flex-col rounded-[var(--radius)] border border-line bg-paper-2/45 p-6 transition-colors hover:border-line-strong hover:bg-paper-2"
          >
            <p class="meta !text-[0.68rem] !text-signal">
              {{
                resourceProducts.length
                  ? t('pages.resources.metaListed', {
                      count: String(resourceProducts.length).padStart(2, '0'),
                    })
                  : t('pages.resources.metaTesting')
              }}
            </p>
            <h3 class="display display-sm mt-3 transition-colors group-hover:text-signal">
              {{ t('pages.resources.index.recommendedTitle') }}
            </h3>
            <p class="mt-3 text-[0.92rem] leading-relaxed text-mute">
              {{ t('pages.resources.index.productsDesc') }}
            </p>
            <NuxtLink
              :to="localePath(locale, '/resources/products')"
              data-testid="affiliate-section-products"
              :aria-label="t('pages.resources.index.ariaOpenProducts')"
              class="link mt-4 inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink transition-colors hover:text-signal"
            >
              {{ t('pages.resources.openPage') }}
              <AppIcon name="arrow-up-right" size="size-3.5" />
            </NuxtLink>
          </li>
          <li
            class="group reveal flex h-full flex-col rounded-[var(--radius)] border border-line bg-paper-2/45 p-6 transition-colors hover:border-line-strong hover:bg-paper-2"
          >
            <p class="meta !text-[0.68rem] !text-signal">
              {{ t('pages.resources.index.secondHandKicker') }}
            </p>
            <h3 class="display display-sm mt-3 transition-colors group-hover:text-signal">
              {{ t('pages.resources.index.secondHandTitle') }}
            </h3>
            <p class="mt-3 text-[0.92rem] leading-relaxed text-mute">
              {{ t('pages.resources.index.secondHandDesc') }}
            </p>
            <NuxtLink
              :to="localePath(locale, '/resources/second-hand')"
              data-testid="resources-section-second-hand"
              :aria-label="t('pages.resources.index.ariaOpenSecondHand')"
              class="link mt-4 inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink transition-colors hover:text-signal"
            >
              {{ t('pages.resources.openPage') }}
              <AppIcon name="arrow-up-right" size="size-3.5" />
            </NuxtLink>
          </li>
          <li
            class="group reveal flex h-full flex-col rounded-[var(--radius)] border border-line bg-paper-2/45 p-6 transition-colors hover:border-line-strong hover:bg-paper-2"
          >
            <p class="meta !text-[0.68rem] !text-signal">
              {{ t('pages.resources.index.criteriaKicker') }}
            </p>
            <h3 class="display display-sm mt-3 transition-colors group-hover:text-signal">
              {{ t('pages.resources.index.criteriaTitle') }}
            </h3>
            <p class="mt-3 text-[0.92rem] leading-relaxed text-mute">
              {{ t('pages.resources.index.criteriaDesc') }}
            </p>
            <NuxtLink
              :to="localePath(locale, '/resources/how-i-choose')"
              data-testid="affiliate-section-why"
              :aria-label="t('pages.resources.index.ariaOpenCriteria')"
              class="link mt-4 inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink transition-colors hover:text-signal"
            >
              {{ t('pages.resources.openPage') }}
              <AppIcon name="arrow-up-right" size="size-3.5" />
            </NuxtLink>
          </li>
          <li
            class="group reveal flex h-full flex-col rounded-[var(--radius)] border border-line bg-paper-2/45 p-6 transition-colors hover:border-line-strong hover:bg-paper-2"
          >
            <p class="meta !text-[0.68rem] !text-signal">
              {{ t('pages.resources.index.faqKicker') }}
            </p>
            <h3 class="display display-sm mt-3 transition-colors group-hover:text-signal">
              {{ t('pages.resources.index.faqTitle') }}
            </h3>
            <p class="mt-3 text-[0.92rem] leading-relaxed text-mute">
              {{ t('pages.resources.index.faqDesc') }}
            </p>
            <NuxtLink
              :to="localePath(locale, '/resources/faq')"
              data-testid="affiliate-section-faq"
              :aria-label="t('pages.resources.index.ariaOpenFaq')"
              class="link mt-4 inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink transition-colors hover:text-signal"
            >
              {{ t('pages.resources.openPage') }}
              <AppIcon name="arrow-up-right" size="size-3.5" />
            </NuxtLink>
          </li>
        </ul>
      </section>

      <div class="mt-12 max-w-3xl border-t border-line pt-10">
        <NuxtLink :to="localePath(locale, '/contact')" data-testid="affiliate-cta" class="btn group">
          {{ t('pages.resources.cta') }}
        </NuxtLink>
        <p class="mt-4 max-w-xl text-[0.86rem] leading-relaxed text-mute">
          {{ t('pages.resources.footerMeta') }}
        </p>
      </div>
    </div>
  </div>
</template>
