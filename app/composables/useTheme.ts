/**
 * Tema claro/oscuro.
 *
 * La preferencia vive en `localStorage` bajo la clave `sk-theme` y el atributo
 * `data-theme` del `<html>` se mantiene sincronizado. El script inline de
 * `nuxt.config.ts` aplica la preferencia antes del primer pintado para evitar
 * el parpadeo; este composable solo gestiona los cambios posteriores.
 */
export type ThemeName = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'sk-theme'

export function useTheme() {
  const theme = useState<ThemeName>('sk-theme', () => 'light')

  const applyTheme = (next: ThemeName) => {
    theme.value = next
    const root = document.documentElement
    root.classList.toggle('dark', next === 'dark')
    root.setAttribute('data-theme', next)
    root.style.colorScheme = next

    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', next === 'dark' ? '#0d0d0c' : '#f3f1ec')

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // El almacenamiento puede fallar en modo privado: el tema sigue aplicado.
    }
  }

  const toggleTheme = () => applyTheme(theme.value === 'dark' ? 'light' : 'dark')

  onMounted(() => {
    const stored = (() => {
      try {
        return localStorage.getItem(THEME_STORAGE_KEY)
      } catch {
        return null
      }
    })()

    const next: ThemeName =
      stored === 'light' || stored === 'dark'
        ? stored
        : document.documentElement.classList.contains('dark')
          ? 'dark'
          : 'light'

    applyTheme(next)
  })

  return { theme, applyTheme, toggleTheme }
}
