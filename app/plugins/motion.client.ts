/**
 * Movimiento e interacciones heredadas de Lucenta:
 * - marquee que acelera y cambia de dirección con la velocidad del scroll;
 * - manifiesto palabra a palabra según avanza la página (`data-words`);
 * - contadores que suben al entrar en pantalla (`data-count`);
 * - imagen flotante que sigue al cursor sobre las filas de servicios
 *   (`data-follow` / `data-follow-key`).
 *
 * Todo se desactiva con `prefers-reduced-motion` y se vuelve a inicializar
 * en cada navegación de Nuxt.
 */
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount

interface MarqueeState {
  element: HTMLElement
  track: HTMLElement
  observer: IntersectionObserver
  x: number
  direction: number
  boost: number
  inView: boolean
  hovered: boolean
}

export default defineNuxtPlugin((nuxtApp) => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) return

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  /* --- Tareas ligadas al scroll (manifiesto y showcase) ------------------- */
  let scrollTasks: Array<(viewportHeight: number) => void> = []
  let scrollFrame = 0

  const runScrollTasks = () => {
    if (!scrollTasks.length) return
    const viewportHeight = window.innerHeight
    for (const task of scrollTasks) task(viewportHeight)
  }

  const requestScrollTasks = () => {
    if (scrollFrame) return
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      runScrollTasks()
    })
  }

  /* --- Marquee reactivo al scroll ----------------------------------------- */
  const seenMarquees = new WeakSet<HTMLElement>()
  const marquees: MarqueeState[] = []
  let marqueeFrame = 0

  const startMarqueeLoop = () => {
    if (marqueeFrame) return

    const tick = () => {
      marqueeFrame = 0

      for (let index = marquees.length - 1; index >= 0; index -= 1) {
        const state = marquees[index]
        if (!state) continue

        if (!state.element.isConnected) {
          state.observer.disconnect()
          marquees.splice(index, 1)
          continue
        }

        if (state.inView && !state.hovered && !document.hidden) {
          const width = state.track.scrollWidth / 2
          if (width > 0) {
            state.x -= (0.6 + state.boost) * state.direction
            if (state.x <= -width) state.x += width
            if (state.x > 0) state.x -= width
            state.track.style.transform = `translate3d(${state.x.toFixed(2)}px, 0, 0)`
          }
        }

        state.boost *= 0.92
        if (Math.abs(state.boost) < 0.01) state.boost = 0
      }

      if (marquees.length) marqueeFrame = requestAnimationFrame(tick)
    }

    marqueeFrame = requestAnimationFrame(tick)
  }

  const initMarquees = () => {
    document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((element) => {
      if (seenMarquees.has(element)) return

      const track = element.querySelector<HTMLElement>('[data-marquee-track]')
      if (!track) return

      seenMarquees.add(element)
      track.setAttribute('data-marquee-ready', '')

      const state: MarqueeState = {
        element,
        track,
        observer: new IntersectionObserver(([entry]) => {
          state.inView = Boolean(entry?.isIntersecting)
        }),
        x: 0,
        direction: 1,
        boost: 0,
        inView: false,
        hovered: false,
      }

      state.observer.observe(element)
      element.addEventListener('mouseenter', () => {
        state.hovered = true
      })
      element.addEventListener('mouseleave', () => {
        state.hovered = false
      })

      marquees.push(state)
      startMarqueeLoop()
    })
  }

  let lastScrollY = window.scrollY

  const onWindowScroll = () => {
    const y = window.scrollY
    const delta = y - lastScrollY

    if (delta !== 0) {
      const direction = delta > 0 ? 1 : -1
      for (const state of marquees) {
        state.direction = direction
        state.boost = Math.min(state.boost + Math.abs(delta) * 0.08, 14)
      }
    }

    lastScrollY = y
    requestScrollTasks()
  }

  /* --- Contadores --------------------------------------------------------- */
  const seenCounters = new WeakSet<HTMLElement>()
  let counterObserver: IntersectionObserver | null = null

  const animateCounter = (element: HTMLElement) => {
    const target = Number(element.dataset.count)
    if (!Number.isFinite(target)) return

    const started = performance.now()
    element.textContent = '0'

    const tick = (now: number) => {
      const progress = clamp((now - started) / 1800)
      const value = Math.round(target * (1 - 2 ** (-10 * progress)))
      element.textContent = String(value)

      if (progress < 1) requestAnimationFrame(tick)
      else element.textContent = String(target)
    }

    requestAnimationFrame(tick)
  }

  const initCounters = () => {
    if (!('IntersectionObserver' in window)) return

    if (!counterObserver) {
      counterObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            counterObserver?.unobserve(entry.target)
            animateCounter(entry.target as HTMLElement)
          }
        },
        { threshold: 0.6 },
      )
    }

    document.querySelectorAll<HTMLElement>('[data-count]').forEach((element) => {
      if (seenCounters.has(element)) return
      seenCounters.add(element)
      counterObserver?.observe(element)
    })
  }

  /* --- Imagen flotante que sigue al cursor -------------------------------- */
  const seenFollow = new WeakSet<HTMLElement>()

  const initFollow = (root: HTMLElement) => {
    if (seenFollow.has(root)) return

    const float = root.querySelector<HTMLElement>('[data-follow-float]')
    if (!float) return

    seenFollow.add(root)
    const images = Array.from(float.querySelectorAll<HTMLElement>('[data-follow-image]'))

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let velocity = 0
    let hasPointer = false

    const onPointerMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect()
      targetX = event.clientX - rect.left
      targetY = event.clientY - rect.top

      if (!hasPointer) {
        currentX = targetX
        currentY = targetY
        hasPointer = true
      }

      const keyed =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-follow-key]')
          : null
      const active = Boolean(keyed)
      float.toggleAttribute('data-active', active)

      if (keyed) {
        const key = keyed.dataset.followKey
        for (const image of images) {
          image.toggleAttribute('data-active', image.dataset.followImage === key)
        }
      }
    }

    const onPointerLeave = () => {
      float.removeAttribute('data-active')
    }

    root.addEventListener('pointermove', onPointerMove)
    root.addEventListener('pointerleave', onPointerLeave)

    const tick = () => {
      if (!root.isConnected) return

      const nextX = lerp(currentX, targetX, 0.14)
      velocity = lerp(velocity, nextX - currentX, 0.2)
      currentX = nextX
      currentY = lerp(currentY, targetY, 0.14)

      const rotate = clamp(velocity * 0.6, -12, 12)
      float.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${rotate.toFixed(2)}deg)`

      requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  }

  /* --- Inicialización por página ------------------------------------------ */
  const setupScrollTasks = () => {
    const tasks: Array<(viewportHeight: number) => void> = []

    document.querySelectorAll<HTMLElement>('[data-expand]').forEach((element) => {
      tasks.push((viewportHeight) => {
        const p = clamp(
          1 -
            (element.getBoundingClientRect().top - viewportHeight * 0.1) / (viewportHeight * 0.75),
        )
        element.style.setProperty('--p', p.toFixed(4))
      })
    })

    document.querySelectorAll<HTMLElement>('[data-words]').forEach((element) => {
      tasks.push((viewportHeight) => {
        const rect = element.getBoundingClientRect()
        const p = clamp(
          (viewportHeight * 0.85 - rect.top) / (Math.max(rect.height, 1) + viewportHeight * 0.35),
        )
        element.style.setProperty('--p', p.toFixed(4))
      })
    })

    scrollTasks = tasks
    runScrollTasks()
  }

  const setupPage = () => {
    setupScrollTasks()
    initCounters()
    initMarquees()

    if (finePointer) {
      document.querySelectorAll<HTMLElement>('[data-follow]').forEach(initFollow)
    }
  }

  let setupFrame = 0
  const scheduleSetup = () => {
    cancelAnimationFrame(setupFrame)
    setupFrame = requestAnimationFrame(() => {
      setupFrame = requestAnimationFrame(setupPage)
    })
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', scheduleSetup, { once: true })
  } else {
    scheduleSetup()
  }

  window.addEventListener('scroll', onWindowScroll, { passive: true })
  window.addEventListener('resize', requestScrollTasks)
  nuxtApp.hook('page:finish', scheduleSetup)
})
