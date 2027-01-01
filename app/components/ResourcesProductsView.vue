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
  title: computed(() => t('pages.resources.products.seoTitle')),
  description: computed(() => t('pages.resources.products.seoDescription')),
  path: route.path,
})
</script>

<template>
  <div class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <NuxtLink
        :to="localePath(locale, '/resources')"
        data-testid="affiliate-back"
        class="meta inline-flex items-center gap-2 transition-colors hover:text-signal"
      >
        <AppIcon name="arrow-left" size="size-3.5" />
        {{ t('pages.resources.back') }}
      </NuxtLink>

      <div data-page-hero class="mt-8 max-w-3xl pb-10 sm:pb-14">
        <p class="kicker">
          <span class="kicker-mark">//</span>{{ t('pages.resources.products.kicker') }}
        </p>
        <h1 data-testid="affiliate-title" class="display display-lg reveal mt-5">
          {{ t('pages.resources.products.title') }}
        </h1>
        <p class="lead mt-6">
          {{ t('pages.resources.products.intro') }}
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
        }}</span><br>{{ t('pages.resources.disclosureShort') }}
      </p>

      <section
        id="affiliate-products"
        data-testid="affiliate-products"
        aria-labelledby="affiliate-products-title"
        class="mt-12 max-w-3xl border-t border-line pt-10"
      >
        <h2 id="affiliate-products-title" class="display display-sm">
          {{ t('pages.resources.products.sectionTitle') }}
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
            <p v-if="product.affiliate" class="meta mt-2 !text-[0.64rem]">
              {{ t('pages.resources.products.affiliateNote') }}
            </p>
            <div class="mt-3 flex flex-wrap gap-4">
              <a
                v-if="product.url"
                :href="product.url"
                target="_blank"
                rel="noopener noreferrer"
                :data-testid="`affiliate-product-${product.id}-open`"
                :aria-label="t('common.ariaOpenProduct', { title: product.title })"
                class="link inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink transition-colors hover:text-signal"
              >
                {{ t('pages.resources.products.hotmartLink') }}
                <AppIcon name="arrow-up-right" size="size-3.5" />
              </a>
              <a
                v-if="product.materialsUrl"
                :href="product.materialsUrl"
                target="_blank"
                rel="noopener noreferrer"
                :data-testid="`affiliate-product-${product.id}-materials`"
                :aria-label="t('common.ariaOpenMaterial', { title: product.title })"
                class="link inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-ink transition-colors hover:text-signal"
              >
                {{ t('pages.resources.products.material') }}
                <AppIcon name="arrow-up-right" size="size-3.5" />
              </a>
            </div>
          </li>
        </ul>
        <p
          v-else
          data-testid="affiliate-products-empty"
          class="mt-5 max-w-xl text-[0.94rem] leading-relaxed text-mute"
        >
          {{ t('pages.resources.products.empty') }}
        </p>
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
