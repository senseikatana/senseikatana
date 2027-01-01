<script setup lang="ts">
/**
 * admin/notifications · ca.
 *
 * La vista vive en `app/components/AdminNotificationsView.vue`: el idioma y la URL canónica
 * los decide el prefijo de la ruta.
 */
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})
</script>

<template>
  <AdminNotificationsView />
</template>
