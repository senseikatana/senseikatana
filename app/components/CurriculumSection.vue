<script setup lang="ts">
/** Currículum: formación y experiencia, en el mismo orden que el sitio original. */
const { timeline, education } = useSiteData()
const { t } = useI18n()
</script>

<template>
  <section id="experience" aria-labelledby="experience-title" class="section border-t border-line">
    <div class="page-shell">
      <div
        class="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-line pb-7"
      >
        <div>
          <p class="kicker"><span class="kicker-mark">//</span>{{ t('ui.curriculum') }}</p>
          <h2 id="experience-title" class="display display-lg reveal mt-5 max-w-3xl">
            {{ t('ui.expTitle') }}
          </h2>
        </div>
        <p class="meta max-w-xs sm:text-right">{{ t('ui.expNote') }}</p>
      </div>

      <div class="mt-12">
        <h3 class="kicker"><span class="kicker-mark">//</span>{{ t('ui.education') }}</h3>
        <ol class="mt-6 border-t border-line">
          <li
            v-for="entry in education"
            :key="entry.program"
            class="reveal grid gap-2 border-b border-line py-6 sm:grid-cols-[10rem_1fr] sm:gap-10"
          >
            <p class="meta pt-1">{{ entry.year }}</p>
            <div>
              <h4 class="display display-sm">{{ entry.program }}</h4>
              <p class="mt-2 text-[0.95rem] text-mute">{{ entry.school }}</p>
            </div>
          </li>
        </ol>
      </div>

      <div class="mt-14">
        <h3 class="kicker"><span class="kicker-mark">//</span>{{ t('ui.experience') }}</h3>
        <ol class="mt-6 border-t border-line">
          <li
            v-for="entry in timeline"
            :key="entry.role + entry.org"
            :data-testid="timelineTestId(entry)"
            class="reveal grid gap-2 border-b border-line py-8 sm:grid-cols-[10rem_1fr] sm:gap-10"
          >
            <p class="meta pt-1">{{ entry.years }}</p>
            <div>
              <h4 class="display display-sm">{{ entry.role }}</h4>
              <p class="meta mt-2 text-signal">
                <span
                  aria-hidden="true"
                  class="mr-2 inline-block size-1.5 rounded-full bg-signal align-middle"
                ></span>
                {{ entry.org }}
              </p>
              <p class="mt-4 max-w-2xl text-[1rem] leading-relaxed text-mute">
                {{ entry.description }}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
