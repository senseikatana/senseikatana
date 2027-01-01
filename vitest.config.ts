import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    // Entorno `nuxt`: los tests se ejecutan dentro del contexto de Nuxt, por lo que
    // funcionan los auto-imports (ref, useState, ...) y los componentes de app/.
    environment: 'nuxt',
    include: ['**/*.{test,spec}.?(c|m)[jt]s?(x)'],
    exclude: [
      '**/node_modules/**',
      '**/.nuxt/**',
      '**/.output/**',
      '**/.data/**',
      '**/dist/**',
      // Clon local del proyecto KatanaKit JS: es otro repositorio, con sus
      // propios tests y dependencias. No forma parte del sitio.
      'content/works/katanakit-js/**',
    ],
  },
})
