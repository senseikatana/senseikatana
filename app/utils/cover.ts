/**
 * Portada genérica del sitio.
 *
 * Se usa en cualquier tarjeta de proyecto o entrada del journal que no tenga
 * una imagen de portada propia (`cover`). El fichero vive en
 * `public/img/cover-generico.jpg`.
 */
export const DEFAULT_COVER = '/img/cover-generico.jpg'

/** Devuelve la portada indicada o la genérica si no hay una válida. */
export function coverOr(cover?: string | null): string {
  return typeof cover === 'string' && cover.trim() ? cover : DEFAULT_COVER
}
