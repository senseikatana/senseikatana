import { useSlugify } from 'katanakit-js'

/** Convierte el nombre visible de una categoría en el slug de su URL. */
export function blogTagSlug(tag: string): string {
  return useSlugify(tag)
}

/** Ruta dinámica de los artículos de una categoría o tag. */
export function blogTagPath(tag: string): string {
  return `/blog/tag/${blogTagSlug(tag)}`
}
