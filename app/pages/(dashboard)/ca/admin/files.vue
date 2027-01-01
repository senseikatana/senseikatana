<script setup lang="ts">
/**
 * admin/files · ca.
 *
 * La vista vive en `app/components/AdminFilesView.vue`: el idioma y la URL canónica
 * los decide el prefijo de la ruta.
 */
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})
</script>

<template>
  <AdminFilesView />
</template>
