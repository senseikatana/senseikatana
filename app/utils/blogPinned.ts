/**
 * Entradas "fijadas" (pinned) del journal.
 *
 * Una entrada queda fijada si:
 *  - el autor la marcó con `pinned: true` en el frontmatter, o
 *  - es la más reciente de todas (se fija sola al publicar algo nuevo, sin
 *    tocar el contenido).
 *
 * Puede haber varias fijadas a la vez: no es un hueco exclusivo.
 */
export interface PinnablePost {
  date?: string
  pinned?: boolean
}

/** Fecha más reciente del conjunto (`YYYY-MM-DD`), o cadena vacía. */
export function latestPostDate(posts: PinnablePost[]): string {
  let latest = ''
  for (const post of posts) {
    const date = String(post.date ?? '')
    if (date && date > latest) latest = date
  }
  return latest
}

/** ¿Esta entrada está fijada (a mano o por ser la más reciente)? */
export function isPinnedPost(post: PinnablePost, latestDate: string): boolean {
  if (post.pinned) return true
  const date = String(post.date ?? '')
  return Boolean(date) && date === latestDate
}
