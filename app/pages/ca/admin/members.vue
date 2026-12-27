<script setup lang="ts">
/**
 * admin/members · ca.
 *
 * La vista vive en `app/components/AdminMembersView.vue`: el idioma y la URL canónica
 * los decide el prefijo de la ruta.
 */
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})
</script>

<template>
  <AdminMembersView />
</template>
