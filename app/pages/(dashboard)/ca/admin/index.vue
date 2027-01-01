<script setup lang="ts">
/**
 * admin/index · ca.
 *
 * La vista vive en `app/components/AdminOverviewView.vue`: el idioma y la URL canónica
 * los decide el prefijo de la ruta.
 */
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})
</script>

<template>
  <AdminOverviewView />
</template>
