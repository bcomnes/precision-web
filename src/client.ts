import { initPhotoLightbox } from './lightbox.ts'
import { initPiecesDemo } from './pieces-demo.ts'

function initServerTabs (): void {
  const container = document.querySelector<HTMLElement>('[data-server-tabs]')
  if (!container) return

  const tablist = container.querySelector<HTMLElement>('[role="tablist"]')
  const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  const panels = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'))
  if (!tablist || tabs.length === 0 || panels.length === 0) return

  container.classList.add('is-enhanced')

  const activate = (targetTab: HTMLButtonElement, moveFocus = false): void => {
    const targetId = targetTab.getAttribute('aria-controls')
    if (!targetId) return

    for (const tab of tabs) {
      const active = tab === targetTab
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
      tab.tabIndex = active ? 0 : -1
    }

    for (const panel of panels) {
      panel.hidden = panel.id !== targetId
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

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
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
  activate(initial)
}

function initScrollReveal (): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
  if (items.length === 0) return

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReduced || !('IntersectionObserver' in window)) {
    for (const item of items) {
      item.classList.add('is-visible')
    }
    return
  }

  document.documentElement.classList.add('js-reveal')

  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
  )

  for (const item of items) {
    observer.observe(item)
  }
}

initServerTabs()
initPiecesDemo()
initPhotoLightbox({ gallery: '#main', followSlide: true })
initScrollReveal()
