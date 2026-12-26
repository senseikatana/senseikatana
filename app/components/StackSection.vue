<script setup lang="ts">
/** Herramientas agrupadas por dónde hacen su trabajo. */
const { t, dictionary } = useI18n()

const groups = computed(() => dictionary.value.stackGroups)
</script>

<template>
  <section id="stack" aria-labelledby="stack-title" class="section border-t border-line">
    <div class="page-shell">
      <div
        class="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-line pb-7"
      >
        <div>
          <p class="kicker"><span class="kicker-mark">//</span>{{ t('sections.stack.kicker') }}</p>
          <h2 id="stack-title" class="display display-lg reveal mt-5 max-w-3xl">
            {{ t('sections.stack.title') }}
          </h2>
        </div>
        <p class="meta max-w-xs sm:text-right">{{ t('sections.stack.meta') }}</p>
      </div>

      <ul class="mt-2">
        <li
          v-for="(group, index) in groups"
          :key="group.id"
          :data-testid="`stack-group-${group.id}`"
          class="reveal grid gap-3 border-b border-line py-7 sm:grid-cols-[10rem_1fr] sm:gap-10 lg:grid-cols-[14rem_1fr]"
          :style="{ '--i': index % 4 }"
        >
          <div>
            <h3
              :id="`stack-category-${group.id}`"
              class="meta !text-[0.8rem] !text-ink"
            >
              <span aria-hidden="true" class="mr-2 text-signal">#</span>{{ group.label }}
            </h3>
            <p class="meta mt-2 !text-[0.66rem]">
              {{ t('common.toolsCount', { count: String(group.tools.length).padStart(2, '0') }) }}
            </p>
          </div>
          <div>
            <p class="max-w-2xl text-[1rem] leading-relaxed text-mute">
              {{ group.note }}
            </p>
            <ul :aria-labelledby="`stack-category-${group.id}`" class="mt-4 flex flex-wrap gap-1.5">
              <li v-for="tool in group.tools" :key="tool" class="chip chip-code">{{ tool }}</li>
            </ul>
          </div>
        </li>
      </ul>

      <p class="mt-10 max-w-xl text-[0.92rem] leading-relaxed text-mute">
        {{ t('sections.stack.note') }}
      </p>
    </div>
  </section>
</template>
