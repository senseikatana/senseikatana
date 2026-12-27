/**
 * Canales de contacto del sitio.
 *
 * Los valores editables viven en `contact.json` (misma carpeta): usuario de
 * Telegram, número de WhatsApp, correo, LinkedIn y GitHub. Aquí solo se
 * reconstruyen los enlaces y se ordenan los canales.
 *
 *   · TELEGRAM_USERNAME: usuario público de Telegram, sin la `@`.
 *   · WHATSAPP_NUMBER: número internacional de WhatsApp Business, solo
 *     dígitos, sin `+` ni espacios.
 *   · CONTACT_EMAIL: correo de contacto.
 */
import contact from './contact.json'

export type ContactChannelId = 'telegram' | 'whatsapp' | 'signal' | 'email' | 'linkedin' | 'github'

export interface ContactChannel {
  id: ContactChannelId
  /** Valor visible: usuario, número o dirección. */
  value: string
  href: string
  icon: string
  /** Los enlaces externos se abren en una pestaña nueva. */
  external: boolean
  testId: string
  /** Clave del diccionario con el nombre del canal. */
  labelKey: string
  /** Clave del diccionario con la explicación del canal. */
  hintKey: string
}

/** Usuario de Telegram (sin `@`). */
export const TELEGRAM_USERNAME = contact.telegramUsername

/** Número de WhatsApp Business en formato internacional, solo dígitos. */
export const WHATSAPP_NUMBER = contact.whatsappNumber

/** Correo de contacto. */
export const CONTACT_EMAIL = contact.contactEmail

export const LINKEDIN_URL = contact.linkedinUrl
export const GITHUB_URL = contact.githubUrl

/** Enlace de Signal (invitación por enlace seguro de `signal.me`). */
export const SIGNAL_URL = contact.signalUrl

/** Número de WhatsApp como se muestra al usuario. */
export const WHATSAPP_DISPLAY = contact.whatsappDisplay

/** Dirección/residencia mostrada en contacto, hero y pie. */
export const BASED_IN_VALUE = contact.basedInValue

/** Ciudad, para los rótulos cortos (retrato, panel "sobre mí"). */
export const CITY = contact.city

/**
 * Enlace de WhatsApp con el mensaje ya escrito. `wa.me` abre el chat
 * directo con el número y deja el texto en el campo de mensaje.
 */
export function whatsappLink(text?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

/**
 * Enlace de Telegram con el mensaje ya escrito.
 *
 * `t.me/<usuario>?text=…` abre el chat directo con ese usuario y deja el
 * texto preparado en el campo de mensaje (el usuario solo tiene que pulsar
 * enviar). No se usa el diálogo de compartir (`t.me/share/url`), que obliga
 * a elegir un contacto y pierde el borrador.
 */
export function telegramShareLink(text?: string): string {
  const base = `https://t.me/${TELEGRAM_USERNAME}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

/** Enlace `mailto:` con asunto y cuerpo ya escritos. */
export function mailtoLink(subject?: string, body?: string): string {
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  const query = params.toString()
  return `mailto:${CONTACT_EMAIL}${query ? `?${query}` : ''}`
}

/** Cuerpo del mensaje que se envía a Telegram o WhatsApp. */
export function directMessage(name: string, message: string): string {
  const parts = [`Hi Sergio,${name ? ` I'm ${name}.` : ''}`, '', message.trim()]
  return parts.join('\n')
}

/**
 * Cuerpo del correo que se abre en el gestor del visitante (canal email).
 *
 * Incluye la identidad de quien escribe y su dirección de respuesta, para
 * que el mensaje llegue completo al abrir el borrador con `mailto:`.
 */
export function contactEmailMessage(name: string, email: string, message: string): string {
  const parts = [
    `Hi Sergio,${name ? ` I'm ${name}.` : ''}`,
    `Reply-to: ${email}`,
    '',
    message.trim(),
  ]
  return parts.join('\n')
}

/** Canales de contacto, en el orden en que se muestran. */
export const contactChannels: ContactChannel[] = [
  {
    id: 'telegram',
    value: `@${TELEGRAM_USERNAME}`,
    href: `https://t.me/${TELEGRAM_USERNAME}`,
    icon: 'telegram',
    external: true,
    testId: 'contact-channel-telegram',
    labelKey: 'sections.contact.telegram',
    hintKey: 'sections.contact.telegramHint',
  },
  {
    id: 'whatsapp',
    value: WHATSAPP_DISPLAY,
    href: whatsappLink(),
    icon: 'whatsapp',
    external: true,
    testId: 'contact-channel-whatsapp',
    labelKey: 'sections.contact.whatsapp',
    hintKey: 'sections.contact.whatsappHint',
  },
  {
    id: 'signal',
    value: contact.signalAlias,
    href: SIGNAL_URL,
    icon: 'signal',
    external: true,
    testId: 'contact-channel-signal',
    labelKey: 'sections.contact.signal',
    hintKey: 'sections.contact.signalHint',
  },
  {
    id: 'email',
    value: CONTACT_EMAIL,
    href: mailtoLink(),
    icon: 'mail',
    external: false,
    testId: 'contact-email-link',
    labelKey: 'sections.contact.email',
    hintKey: 'sections.contact.emailHint',
  },
  {
    id: 'linkedin',
    value: 'senseijurado',
    href: LINKEDIN_URL,
    icon: 'linkedin',
    external: true,
    testId: 'contact-channel-linkedin',
    labelKey: 'sections.contact.linkedin',
    hintKey: 'sections.contact.linkedinHint',
  },
  {
    id: 'github',
    value: 'senseikatana',
    href: GITHUB_URL,
    icon: 'github',
    external: true,
    testId: 'contact-channel-github',
    labelKey: 'sections.contact.github',
    hintKey: 'sections.contact.githubHint',
  },
]
