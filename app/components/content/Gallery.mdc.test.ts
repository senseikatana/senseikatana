import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { MDC } from '#components'

const markdown = [
  '# Un artículo',
  '',
  '::gallery',
  '---',
  'images:',
  '  - src: /img/blog/a.jpg',
  '    alt: Primera',
  '  - src: /img/blog/b.jpg',
  '    alt: Segunda',
  '---',
  '::',
].join('\n')

describe('Gallery en MDC', () => {
  it('el bloque ::gallery del Markdown pinta el componente', async () => {
    const wrapper = await mountSuspended(MDC, { props: { value: markdown } })

    expect(wrapper.findAll('button.post-gallery__item')).toHaveLength(2)
    expect(wrapper.find('button.post-gallery__item img').attributes('alt')).toBe('Primera')
  })
})
