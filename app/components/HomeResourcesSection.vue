<script setup lang="ts">
/**
 * Estantería de recursos de la portada: promociona los productos de Hotmart
 * que recomiendo y, mientras la lista esté en pruebas, enseña las tres
 * entradas reales de /resources (recomendados, criterio y preguntas).
 */
import type { ResourceProduct } from '~/data/content/types'

const { t, dictionary, locale, localePath } = useI18n()

const shelf = computed(() => dictionary.value.sections.resources.shelf)
const products = computed(() =>
  (dictionary.value.resourceCatalog.products as ResourceProduct[]).slice(0, 3),
)
const isTesting = computed(() => products.value.length === 0)
</script>

<template>
  <section
    id="resources"
    data-testid="home-resources"
    aria-labelledby="resources-title"
    class="section border-t border-line bg-paper-2/35"
  >
    <div class="page-shell">
      <div class="grid gap-12 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] lg:gap-16">
        <div class="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <p class="kicker">
            <span class="kicker-mark">//</span>{{ t('sections.resources.kicker') }}
          </p>
          <h2 id="resources-title" class="display display-lg reveal mt-5 max-w-xl">
            {{ t('sections.resources.title') }}
          </h2>
          <p class="lead mt-6 max-w-xl">{{ t('sections.resources.intro') }}</p>

          <div class="mt-8 flex flex-wrap items-center gap-4">
            <span class="resource-stamp" aria-hidden="true">
              <span class="meta !text-[0.58rem] !text-ink">{{
                t('sections.resources.stamp')
              }}</span>
              <span class="display display-sm">Hotmart</span>
            </span>
            <p class="meta max-w-[22rem] !text-[0.68rem]">
              {{ t('sections.resources.disclosure') }}
            </p>
          </div>

          <div class="mt-9 flex flex-wrap items-center gap-3">
            <NuxtLink
              :to="localePath(locale, '/resources')"
              class="btn group"
              data-testid="home-resources-all"
            >
              <span class="roll">
                <span :data-text="t('sections.resources.cta')">{{
                  t('sections.resources.cta')
                }}</span>
              </span>
              <span class="btn-dot" aria-hidden="true">
                <AppIcon name="arrow-up-right" size="size-4" />
              </span>
            </NuxtLink>
            <NuxtLink :to="localePath(locale, '/resources/how-i-choose')" class="btn btn-ghost group">
              {{ t('sections.resources.criteriaCta') }}
              <AppIcon
                name="arrow-right"
                size="size-4"
                class="transition-transform duration-500 group-hover:translate-x-1"
              />
            </NuxtLink>
          </div>
        </div>

        <div class="min-w-0">
          <!-- Lista real: cuando haya productos, se muestran como fichas. -->
          <ul v-if="products.length" class="grid gap-5 sm:grid-cols-2">
            <li
              v-for="(product, index) in products"
              :key="product.id"
              class="resource-ticket reveal"
              :style="{ '--i': index % 3 }"
            >
              <article class="resource-ticket-inner">
                <span aria-hidden="true" class="resource-ticket-index">
                  {{ String(index + 1).padStart(2, '0') }}
                </span>
                <div class="relative z-[1] flex items-center justify-between gap-3">
                  <span class="meta !text-[0.66rem] !text-signal">{{ product.category }}</span>
                  <span v-if="product.affiliate" class="resource-ticket-tag">
                    {{ t('sections.resources.affiliateTag') }}
                  </span>
                </div>
                <h3 class="display display-sm relative z-[1] mt-5">{{ product.title }}</h3>
                <p class="relative z-[1] mt-3 text-[0.93rem] leading-relaxed text-mute">
                  {{ product.summary }}
                </p>
                <div class="relative z-[1] mt-auto flex items-center justify-between gap-3 pt-6">
                  <span v-if="product.price" class="meta !text-[0.72rem] !text-ink">
                    {{ product.price }}
                  </span>
                  <a
                    v-if="product.url"
                    :href="product.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    :aria-label="t('common.ariaOpenProduct', { title: product.title })"
                    class="meta inline-flex items-center gap-1.5 !text-[0.68rem] !text-ink transition-colors hover:text-signal"
                  >
                    {{ t('pages.resources.products.hotmartLink') }}
                    <AppIcon name="arrow-up-right" size="size-3.5" />
                  </a>
                </div>
              </article>
            </li>
          </ul>

          <!-- Estado "en pruebas": tres entradas editoriales a /resources. -->
          <ul v-else class="grid gap-5 sm:grid-cols-2">
            <li
              v-for="(item, index) in shelf"
              :key="item.id"
              class="resource-ticket reveal"
              :class="index === 0 ? 'sm:col-span-2' : ''"
              :style="{ '--i': index % 3 }"
            >
              <NuxtLink
                :to="item.to"
                :data-testid="`home-resource-${item.id}`"
                class="resource-ticket-inner group"
              >
                <span aria-hidden="true" class="resource-ticket-index">
                  {{ String(index + 1).padStart(2, '0') }}
                </span>
                <div class="relative z-[1] flex flex-wrap items-center justify-between gap-3">
                  <span class="meta !text-[0.66rem] !text-signal">{{ item.label }}</span>
                  <span class="resource-ticket-tag">
                    <span aria-hidden="true" class="size-1.5 rounded-full bg-signal" />
                    {{
                      isTesting
                        ? t('sections.resources.testingTag')
                        : t('sections.resources.openTag')
                    }}
                  </span>
                </div>
                <h3 class="display display-sm relative z-[1] mt-6 max-w-[24ch]">
                  {{ item.title }}
                </h3>
                <p
                  class="relative z-[1] mt-3 max-w-[46ch] text-[0.94rem] leading-relaxed text-mute"
                >
                  {{ item.body }}
                </p>
                <span
                  class="meta relative z-[1] mt-auto inline-flex items-center gap-2 pt-7 !text-[0.68rem] !text-ink transition-colors group-hover:text-signal"
                >
                  <span class="link-under">{{ item.cta }}</span>
                  <AppIcon
                    name="arrow-up-right"
                    size="size-4"
                    class="transition-transform duration-500 group-hover:rotate-45"
                  />
                </span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
