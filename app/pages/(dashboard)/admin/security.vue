<script setup lang="ts">
/**
 * admin/security · en.
 *
 * La vista vive en `app/components/AdminSecurityView.vue`: el idioma y la URL canónica
 * los decide el prefijo de la ruta.
 */
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})
</script>

<template>
  <AdminSecurityView />
</template>
