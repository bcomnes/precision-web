import { initPhotoLightbox } from './lightbox.ts'
import { initPiecesDemo } from './pieces-demo.ts'

function initServerTabs (): void {
  const container = document.querySelector<HTMLElement>('[data-server-tabs]')
  if (!container) return

  const tablist = container.querySelector<HTMLElement>('[role="tablist"]')
  const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  const panels = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'))
  if (!tablist || tabs.length === 0 || panels.length === 0) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const indicator = document.createElement('span')
  indicator.className = 'server-tab-indicator'
  indicator.setAttribute('aria-hidden', 'true')
  tablist.prepend(indicator)
  tablist.classList.add('has-indicator')
  container.classList.add('is-enhanced')

  let currentIndex = -1

  const positionIndicator = (targetTab: HTMLButtonElement, animate: boolean): void => {
    indicator.classList.toggle('is-animated', animate && !reducedMotion.matches)
    indicator.style.width = `${targetTab.offsetWidth}px`
    indicator.style.transform = `translate3d(${targetTab.offsetLeft}px, 0, 0)`
  }

  const activate = (targetTab: HTMLButtonElement, moveFocus = false, animate = true): void => {
    const targetId = targetTab.getAttribute('aria-controls')
    if (!targetId) return

    const nextIndex = tabs.indexOf(targetTab)
    const prevIndex = currentIndex
    const shouldAnimate = animate && prevIndex !== -1 && nextIndex !== prevIndex && !reducedMotion.matches
    currentIndex = nextIndex

    for (const tab of tabs) {
      const active = tab === targetTab
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
      tab.tabIndex = active ? 0 : -1
    }

    positionIndicator(targetTab, shouldAnimate)

    for (const panel of panels) {
      const isActive = panel.id === targetId
      panel.hidden = !isActive
    }

    if (moveFocus) {
      targetTab.focus()
    }
  }

  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i]
    tab.addEventListener('click', () => activate(tab))
    tab.addEventListener('keydown', event => {
      let nextIndex: number | null = null
      if (event.key === 'ArrowRight') {
        nextIndex = (i + 1) % tabs.length
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (i - 1 + tabs.length) % tabs.length
      } else if (event.key === 'Home') {
        nextIndex = 0
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1
      }

      if (nextIndex !== null) {
        event.preventDefault()
        activate(tabs[nextIndex], true)
      }
    })
  }

  const serverSection = document.getElementById('servers')
  for (const callout of document.querySelectorAll<HTMLAnchorElement>('[data-select-server]')) {
    callout.addEventListener('click', event => {
      const serverId = callout.dataset.selectServer
      const targetTab = tabs.find(tab => tab.id === `tab-${serverId}`)
      if (!targetTab) return
      event.preventDefault()
      activate(targetTab)
      serverSection?.scrollIntoView({
        block: 'start',
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      })
    })
  }

  const initial = tabs.find(tab => tab.getAttribute('aria-selected') === 'true') ?? tabs[0]
  activate(initial, false, false)

  const resyncIndicator = (): void => {
    const activeTab = tabs[currentIndex]
    if (activeTab) positionIndicator(activeTab, false)
  }

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(resyncIndicator)
    resizeObserver.observe(tablist)
  }
  document.fonts?.ready.then(resyncIndicator)
}

function initScrollReveal (): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
  if (items.length === 0) return

  const settle = (element: HTMLElement): void => {
    element.classList.add('is-visible', 'is-settled')
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion || !('IntersectionObserver' in window)) {
    for (const item of items) settle(item)
    return
  }

  const revealThreshold = window.innerHeight + 40
  const pending: HTMLElement[] = []
  for (const item of items) {
    if (item.getBoundingClientRect().top < revealThreshold) settle(item)
    else pending.push(item)
  }
  if (pending.length === 0) return

  document.documentElement.classList.add('js-reveal')

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const element = entry.target as HTMLElement
      const settleAfterTransition = (): void => element.classList.add('is-settled')
      element.addEventListener('transitionend', settleAfterTransition, { once: true })
      window.setTimeout(settleAfterTransition, 500)
      window.requestAnimationFrame(() => element.classList.add('is-visible'))
      observer.unobserve(element)
    }
  }, { threshold: 0.01, rootMargin: '0px 0px 40px 0px' })

  for (const item of pending) observer.observe(item)
}

initServerTabs()
initPiecesDemo()
initPhotoLightbox({ gallery: '#main', followSlide: true })
initScrollReveal()
