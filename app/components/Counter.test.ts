import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Counter from './Counter.vue'

describe('Counter', () => {
  it('arranca en cero', () => {
    const wrapper = mount(Counter)
    expect(wrapper.text()).toContain('Counter: 0')
  })

  it('incrementa y decrementa', async () => {
    const wrapper = mount(Counter)
    const [increment, decrement] = wrapper.findAll('button')

    await increment!.trigger('click')
    expect(wrapper.text()).toContain('Counter: 1')

    await decrement!.trigger('click')
    await decrement!.trigger('click')
    expect(wrapper.text()).toContain('Counter: -1')
  })
})
