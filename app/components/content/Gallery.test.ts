import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import Gallery from './Gallery.vue'

const images = [
  { src: '/img/blog/a.jpg', alt: 'Primera', caption: 'Pie de la primera' },
  { src: '/img/blog/b.jpg', alt: 'Segunda', full: '/img/blog/b-full.jpg' },
]

describe('Gallery', () => {
  it('pinta una miniatura por imagen con su alt', async () => {
    const wrapper = await mountSuspended(Gallery, { props: { images } })

    const buttons = wrapper.findAll('button.post-gallery__item')
    expect(buttons).toHaveLength(2)

    const thumbnails = wrapper.findAll('button.post-gallery__item img')
    expect(thumbnails[0]?.attributes('src')).toBe('/img/blog/a.jpg')
    expect(thumbnails[0]?.attributes('alt')).toBe('Primera')
    expect(thumbnails[1]?.attributes('src')).toBe('/img/blog/b.jpg')
    expect(wrapper.text()).toContain('Pie de la primera')
  })

  it('abre el visor, navega con las flechas y cierra', async () => {
    const wrapper = await mountSuspended(Gallery, { props: { images } })
    const dialog = wrapper.find('dialog').element as HTMLDialogElement

    await wrapper.findAll('button.post-gallery__item')[0]?.trigger('click')
    expect(dialog.hasAttribute('open')).toBe(true)
    expect(wrapper.find('.gallery-dialog__image').attributes('src')).toBe('/img/blog/a.jpg')

    await wrapper.find('.gallery-dialog__btn--next').trigger('click')
    expect(wrapper.find('.gallery-dialog__image').attributes('src')).toBe('/img/blog/b-full.jpg')
    expect(wrapper.find('.gallery-dialog__count').text()).toBe('2 / 2')

    await wrapper.find('.gallery-dialog__btn--prev').trigger('click')
    expect(wrapper.find('.gallery-dialog__image').attributes('src')).toBe('/img/blog/a.jpg')

    await wrapper.find('.gallery-dialog__btn--close').trigger('click')
    expect(dialog.hasAttribute('open')).toBe(false)
  })

  it('acepta la lista de imágenes como JSON (bloque MDC)', async () => {
    const wrapper = await mountSuspended(Gallery, {
      props: { images: JSON.stringify(images) },
    })
    expect(wrapper.findAll('button.post-gallery__item')).toHaveLength(2)
  })

  it('ignora imágenes sin src', async () => {
    const wrapper = await mountSuspended(Gallery, {
      props: {
        images: JSON.stringify([{ alt: 'sin src' }, { src: '/img/blog/c.jpg', alt: 'Buena' }]),
      },
    })
    expect(wrapper.findAll('button.post-gallery__item')).toHaveLength(1)
  })
})
