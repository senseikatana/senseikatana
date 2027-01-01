import type { ContactInfo } from '~/data/content/types'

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

/**
 * Datos de contacto del sitio y enlaces derivados.
 *
 * La información editable (usuario de Telegram, número de WhatsApp, correo,
 * perfiles y ciudad) vive en `app/data/content/<idioma>/contact.json`, dentro
 * de `copy.sections.contact.info`. Así el panel admin la puede editar igual
 * que el resto de la copia y el sitio la recibe por el diccionario activo.
 */
export function useContact() {
  const { dictionary } = useI18n()

  const info = computed<ContactInfo>(() => dictionary.value.sections.contact.info as ContactInfo)

  /** Enlace de WhatsApp con el mensaje ya escrito. */
  function whatsappLink(text?: string): string {
    const base = `https://wa.me/${info.value.whatsappNumber}`
    return text ? `${base}?text=${encodeURIComponent(text)}` : base
  }

  /** Enlace de Telegram con el mensaje ya escrito. */
  function telegramShareLink(text?: string): string {
    const base = `https://t.me/${info.value.telegramUsername}`
    return text ? `${base}?text=${encodeURIComponent(text)}` : base
  }

  /** Enlace `mailto:` con asunto y cuerpo ya escritos. */
  function mailtoLink(subject?: string, body?: string): string {
    const params = new URLSearchParams()
    if (subject) params.set('subject', subject)
    if (body) params.set('body', body)
    const query = params.toString()
    return `mailto:${info.value.contactEmail}${query ? `?${query}` : ''}`
  }

  /** Cuerpo del mensaje que se envía a Telegram o WhatsApp. */
  function directMessage(name: string, message: string): string {
    const parts = [`Hi Sergio,${name ? ` I'm ${name}.` : ''}`, '', message.trim()]
    return parts.join('\n')
  }

  /** Cuerpo del correo que se abre en el gestor del visitante (canal email). */
  function contactEmailMessage(name: string, email: string, message: string): string {
    const parts = [
      `Hi Sergio,${name ? ` I'm ${name}.` : ''}`,
      `Reply-to: ${email}`,
      '',
      message.trim(),
    ]
    return parts.join('\n')
  }

  /** Canales de contacto, en el orden en que se muestran. */
  const contactChannels = computed<ContactChannel[]>(() => [
    {
      id: 'telegram',
      value: `@${info.value.telegramUsername}`,
      href: `https://t.me/${info.value.telegramUsername}`,
      icon: 'telegram',
      external: true,
      testId: 'contact-channel-telegram',
      labelKey: 'sections.contact.telegram',
      hintKey: 'sections.contact.telegramHint',
    },
    {
      id: 'whatsapp',
      value: info.value.whatsappDisplay,
      href: whatsappLink(),
      icon: 'whatsapp',
      external: true,
      testId: 'contact-channel-whatsapp',
      labelKey: 'sections.contact.whatsapp',
      hintKey: 'sections.contact.whatsappHint',
    },
    {
      id: 'signal',
      value: info.value.signalAlias,
      href: info.value.signalUrl,
      icon: 'signal',
      external: true,
      testId: 'contact-channel-signal',
      labelKey: 'sections.contact.signal',
      hintKey: 'sections.contact.signalHint',
    },
    {
      id: 'email',
      value: info.value.contactEmail,
      href: mailtoLink(),
      icon: 'mail',
      external: false,
      testId: 'contact-email-link',
      labelKey: 'sections.contact.email',
      hintKey: 'sections.contact.emailHint',
    },
    {
      id: 'linkedin',
      value: info.value.linkedinHandle,
      href: info.value.linkedinUrl,
      icon: 'linkedin',
      external: true,
      testId: 'contact-channel-linkedin',
      labelKey: 'sections.contact.linkedin',
      hintKey: 'sections.contact.linkedinHint',
    },
    {
      id: 'github',
      value: info.value.githubHandle,
      href: info.value.githubUrl,
      icon: 'github',
      external: true,
      testId: 'contact-channel-github',
      labelKey: 'sections.contact.github',
      hintKey: 'sections.contact.githubHint',
    },
  ])

  return {
    info,
    contactChannels,
    whatsappLink,
    telegramShareLink,
    mailtoLink,
    directMessage,
    contactEmailMessage,
  }
}
