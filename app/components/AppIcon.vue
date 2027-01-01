<script setup lang="ts">
import { h, useAttrs, type Component, type FunctionalComponent } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bell,
  Blocks,
  Camera,
  Check,
  ChevronDown,
  Clock,
  Command,
  Copy,
  Download,
  FileJson,
  FileText,
  Folder,
  Funnel,
  Gauge,
  Globe,
  Github,
  Image as ImageIcon,
  ImageOff,
  Key,
  LayoutDashboard,
  Linkedin,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  Mouse,
  NotebookPen,
  Package,
  PanelsTopLeft,
  PenLine,
  Phone,
  PlugZap,
  RefreshCw,
  Save,
  Search,
  Send,
  Shield,
  SlidersHorizontal,
  Square,
  SquareCheck,
  Sun,
  Terminal,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-vue-next'

/**
 * Iconos del sitio, ahora desde la librería real `lucide-vue-next`.
 *
 * Los nombres kebab-case de la app mapean 1:1 a los exports PascalCase de
 * Lucide. Las únicas excepciones son Telegram y WhatsApp, que Lucide no
 * incluye (son marcas, no iconos de interfaz): se conservan como glifos
 * propios, igual que `GitHubIcon`/`LinkedInIcon`. `signal` es en realidad el
 * bocadillo de conversación de Lucide (`MessageCircle`).
 */
const ICONS: Record<string, Component> = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-up-right': ArrowUpRight,
  bell: Bell,
  blocks: Blocks,
  camera: Camera,
  check: Check,
  'chevron-down': ChevronDown,
  clock: Clock,
  command: Command,
  copy: Copy,
  download: Download,
  'file-json': FileJson,
  'file-text': FileText,
  folder: Folder,
  funnel: Funnel,
  gauge: Gauge,
  globe: Globe,
  github: Github,
  image: ImageIcon,
  'image-off': ImageOff,
  key: Key,
  'layout-dashboard': LayoutDashboard,
  linkedin: Linkedin,
  'log-in': LogIn,
  'log-out': LogOut,
  mail: Mail,
  menu: Menu,
  monitor: Monitor,
  moon: Moon,
  mouse: Mouse,
  'notebook-pen': NotebookPen,
  package: Package,
  'panels-top-left': PanelsTopLeft,
  'pen-line': PenLine,
  phone: Phone,
  'plug-zap': PlugZap,
  refresh: RefreshCw,
  save: Save,
  search: Search,
  send: Send,
  shield: Shield,
  signal: MessageCircle,
  'sliders-horizontal': SlidersHorizontal,
  square: Square,
  'square-check': SquareCheck,
  sun: Sun,
  terminal: Terminal,
  trash: Trash2,
  upload: Upload,
  user: User,
  'user-plus': UserPlus,
  users: Users,
  x: X,
}

type SvgPart = readonly [tag: string, attrs: Record<string, string>]

/** Marcas que Lucide no incluye (Telegram y WhatsApp). */
const BRAND: Record<string, readonly SvgPart[]> = {
  telegram: [
    [
      'path',
      {
        d: 'M21.5 3.5 2.8 10.6c-.8.3-.8 1.4 0 1.7l4.6 1.4 1.8 5.6c.2.7 1.1.8 1.6.3l2.5-2.8 4.6 3.4c.6.4 1.4.1 1.6-.6l3.5-15c.2-.8-.7-1.5-1.5-1.1Z',
      },
    ],
    ['path', { d: 'm7.4 13.7 10.3-6.4-8 7.3' }],
  ],
  whatsapp: [
    ['path', { d: 'M3 21l1.9-5.2A8.6 8.6 0 1 1 8.3 19.6L3 21Z' }],
    [
      'path',
      {
        d: 'M8.6 9.4c.2 0 .4 0 .5.4l.6 1.4c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.4-.1.6.4 1 1.3 1.9 2.3 2.3.2.1.4.1.6-.1l.6-.5c.2-.2.4-.2.6-.1l1.4.7c.2.1.3.3.3.4 0 .7-.5 1.2-1.2 1.2-3.4 0-6.6-3.2-6.6-6.6 0-.7.5-1.2 1.2-1.2Z',
      },
    ],
  ],
}

const props = withDefaults(
  defineProps<{
    name: string
    size?: string
    label?: string
  }>(),
  { size: 'size-4', label: undefined },
)

// El componente tiene dos raíces posibles (glifo de marca o icono Lucide),
// así que el fallthrough de atributos no es automático: los reenviamos a mano.
const attrs = useAttrs()

/** Aplana `class` (string, array u objeto) a una sola cadena de clases. */
function flattenClass(value: unknown): string[] {
  if (!value) return []
  if (Array.isArray(value)) return value.flatMap(flattenClass)
  if (typeof value === 'object') {
    return Object.entries(value).flatMap(([name, on]) => (on ? [name] : []))
  }
  return [String(value)]
}

// Clases del consumidor (p. ej. `hero-scroll-icon`) + tamaño, como cadena
// plana: Lucide concatena `class` con su propio `mergeClasses`.
const mergedClass = computed(() => flattenClass([attrs.class, props.size]).join(' '))
const rest = computed(() => {
  const { class: _class, ...other } = attrs
  return other
})

// Solo se aceptan claves propias de los mapas: evita resolver nombres del prototipo.
const icon = computed<Component | undefined>(() => ICONS[props.name])
const brand = computed(() => (Object.hasOwn(BRAND, props.name) ? (BRAND[props.name] ?? []) : []))

/** Renderiza los elementos internos de los glifos de marca dentro del `<svg>`. */
const IconParts: FunctionalComponent<{ parts: readonly SvgPart[] }> = ({ parts }) =>
  parts.map(([tag, attrs]) => h(tag, attrs))
</script>

<template>
  <svg
    v-if="brand.length"
    v-bind="rest"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    :class="['lucide', `lucide-${name}`, mergedClass]"
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label"
    :role="label ? 'img' : undefined"
  >
    <IconParts :parts="brand" />
  </svg>
  <component
    :is="icon"
    v-else-if="icon"
    v-bind="rest"
    :class="mergedClass"
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label"
    :role="label ? 'img' : undefined"
  />
</template>
