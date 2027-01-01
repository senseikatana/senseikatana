<script setup lang="ts">
/**
 * admin/content · en.
 *
 * La vista vive en `app/components/AdminContentView.vue`: el idioma y la URL canónica
 * los decide el prefijo de la ruta.
 */
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})
</script>

<template>
  <AdminContentView />
</template>
