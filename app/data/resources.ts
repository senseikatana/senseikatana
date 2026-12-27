/**
 * Contenido de la sección `/resources`.
 *
 * Los datos editables viven en `resources.json` (misma carpeta). Aquí solo se
 * tipan y se exponen las listas:
 *
 * - `resourceProducts`: cursos e infoproductos de Hotmart que recomiendo. Si
 *   están enlazados a través de mi enlace de afiliado, la comisión va a mí y
 *   el precio para quien compra es el mismo. La página muestra el estado
 *   "en pruebas" mientras la lista esté vacía.
 * - `secondHandItems`: material de segunda mano. Cada pieza se vende directamente
 *   o a través de Wallapop/Vinted; el enlace externo lleva a la ficha real.
 *
 * Al añadir una entrada basta con añadirla al array correspondiente del JSON:
 * las páginas se encargan de pintar el estado vacío cuando no hay ninguna.
 */
import resource from './resources.json'

export type Platform = 'hotmart' | 'wallapop' | 'vinted' | 'direct' | 'other'

export interface ResourceProduct {
  /** Identificador estable; se usa en los `data-testid`. */
  id: string
  title: string
  /** Categoría corta: `cursos`, `infoproductos`, `herramientas`… */
  category: string
  summary: string
  /** Precio con su moneda (`€49`, `From €19`). */
  price?: string
  /** Enlace de Hotmart (enlace de afiliado cuando procede). */
  url?: string
  /** Marca el enlace como afiliado para mostrar el aviso. */
  affiliate?: boolean
  /** Enlace a la ficha de material de apoyo: promo, bonus o temario. */
  materialsUrl?: string
}

export interface SecondHandItem {
  slug: string
  title: string
  /** Estado del artículo: `como nuevo`, `bueno`, `ajustado`… */
  condition: string
  /** Precio con su moneda (`€120`, `35 €`). */
  price?: string
  /** Una línea de contexto: para qué sirve y por qué lo vendo. */
  note?: string
  platform: Platform
  /** Enlace externo a la ficha (Wallapop, Vinted, email…). */
  url?: string
  image?: string
  /** Las piezas ya vendidas se muestran como agotadas. */
  sold?: boolean
}

/** Productos de Hotmart recomendados. Vacío = "en pruebas". */
export const resourceProducts: ResourceProduct[] = resource.resourceProducts

/** Material de segunda mano. Vacío = "nada listado ahora mismo". */
export const secondHandItems: SecondHandItem[] = resource.secondHandItems

/** Texto de estado de la lista de productos. */
export const productListMeta = (count: number) =>
  count > 0 ? `${String(count).padStart(2, '0')} listed` : 'in testing'
