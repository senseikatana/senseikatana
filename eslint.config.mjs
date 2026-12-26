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
  },
  // Your custom configs here
)
