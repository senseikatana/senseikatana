// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    // Los componentes de MDC se invocan desde el markdown (`::alert`, `::counter`),
    // por lo que se mantienen nombres cortos.
    files: ['app/components/**/*.vue'],
    rules: {
      'vue/multi-word-component-names': 'off',
    },
    // El clon local del proyecto KatanaKit JS es otro repositorio (con su
    // propio eslint y sus propias reglas): no lo analizamos desde aquí.
    ignores: ['content/works/katanakit-js/**'],
  },
  // Your custom configs here
)
