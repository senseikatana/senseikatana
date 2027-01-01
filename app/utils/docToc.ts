/**
 * Índice de la documentación de un caso de estudio.
 *
 * Nuxt Content genera un índice plano de los encabezados del documento
 * (`body.toc.links`), con el nivel de cada uno (`depth`). Aquí se convierte
 * en un árbol para poder representarlo como la lista lateral de la
 * documentación: los `h3` cuelgan del último `h2` anterior.
 */

/** Encabezado tal y como lo devuelve Nuxt Content. */
export interface TocLink {
  id: string
  depth: number
  text: string
  /** Nuxt Content ya anida los `h3` dentro de su `h2`. */
  children?: TocLink[]
}

/** Entrada del índice con sus subentradas. */
export interface TocEntry extends TocLink {
  children: TocEntry[]
}

/**
 * Convierte un identificador en un ancla utilizable en la URL.
 *
 * Solo se usa como respaldo: Nuxt Content ya genera el `id` de cada
 * encabezado, pero si un documento llegara sin él, la entrada seguiría
 * siendo enlazable.
 */
export function slugifyHeading(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Construye el árbol del índice a partir de la lista de encabezados.
 *
 * Nuxt Content devuelve el índice ya anidado (los `h3` cuelgan de su `h2`),
 * pero el resultado se normaliza aquí: los encabezados sin nivel (los que no
 * son `h2` ni `h3`) se tratan como nivel 2 y, si el índice llega plano, los
 * subapartados se agrupan por su nivel.
 */
export function buildDocToc(links: readonly TocLink[] = []): TocEntry[] {
  const root: TocEntry[] = []
  /** Pila con los niveles abiertos: el último es el padre actual. */
  const stack: TocEntry[] = []

  for (const link of links) {
    if (!link?.id || !link.text) continue

    const depth = link.depth === 3 ? 3 : 2
    const entry: TocEntry = {
      id: link.id,
      depth,
      text: link.text,
      children: link.children?.length ? buildDocToc(link.children) : [],
    }

    while (stack.length && stack[stack.length - 1]!.depth >= depth) {
      stack.pop()
    }

    const parent = stack[stack.length - 1]
    if (parent) {
      parent.children.push(entry)
    } else {
      root.push(entry)
    }

    stack.push(entry)
  }

  return root
}

/** Aplana el árbol del índice en el orden en que aparecen los enlaces. */
export function flattenDocToc(entries: readonly TocEntry[]): TocEntry[] {
  const flat: TocEntry[] = []
  for (const entry of entries) {
    flat.push(entry)
    flat.push(...flattenDocToc(entry.children))
  }
  return flat
}
