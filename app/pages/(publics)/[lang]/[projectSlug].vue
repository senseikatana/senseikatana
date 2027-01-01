<script setup lang="ts">
/**
 * caso de estudio · `/[lang]/[projectSlug]` (por ejemplo `/es/numplate`).
 *
 * Los proyectos son la excepción del esquema de rutas del sitio: su URL
 * lleva siempre el idioma explícito, también en inglés (`/en/numplate`),
 * para que cada caso de estudio tenga una URL propia y estable en los tres
 * idiomas. La vista vive en `app/components/WorkDetailView.vue`.
 */
import { localeCodes } from '~/i18n/dictionaries'

const route = useRoute()

const lang = computed(() => String(route.params.lang ?? ''))

// Fuera de los tres idiomas del sitio no hay ficha de proyecto.
if (!(localeCodes as readonly string[]).includes(lang.value)) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}
</script>

<template>
  <WorkDetailView />
</template>
