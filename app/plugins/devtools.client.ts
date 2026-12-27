/**
 * Coloca el dock flotante de Nuxt DevTools en la parte inferior izquierda.
 *
 * DevTools guarda su posición en `localStorage` y ese valor pisa el
 * `dockPreferences` de `nuxt.config.ts`. Se migra una sola vez para no
 * molestar si después se mueve manualmente.
 */
export default defineNuxtPlugin(() => {
  if (!import.meta.dev) return

  const STATE_KEY = 'devframes-dock-state'
  const MIGRATED_KEY = 'sk-devtools-left'

  try {
    if (localStorage.getItem(MIGRATED_KEY)) return
    localStorage.setItem(MIGRATED_KEY, '1')

    const raw = localStorage.getItem(STATE_KEY)
    if (!raw) return

    const state = JSON.parse(raw) as Record<string, unknown>
    if (state.mode === 'float' && state.position === 'left') return

    const next = JSON.stringify({ ...state, mode: 'float', position: 'left' })
    localStorage.setItem(STATE_KEY, next)
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: STATE_KEY,
        oldValue: raw,
        newValue: next,
        storageArea: localStorage,
      }),
    )
  } catch {
    // Si localStorage no está disponible o cambia el formato del estado,
    // se conservan los valores por defecto de DevTools.
  }
})
