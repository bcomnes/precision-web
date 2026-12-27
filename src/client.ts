import { initPhotoLightbox } from './lightbox.ts'
import { initPiecesDemo } from './pieces-demo.ts'

const tabPanelAnimations = new WeakMap<HTMLElement, Animation>()
const tabPanelDuration = 320
// Keep the fade on Safari's main thread while its threaded animations can stall during scroll.
const tabFadeEasing = CSS.supports('-webkit-backdrop-filter', 'blur(1px)') &&
  CSS.supports('animation-timing-function', 'linear(0, 1)')
  ? 'linear(0, 0.16 20%, 0.5 50%, 0.84 80%, 1)'
  : 'linear'

function updateTabPanels (container: HTMLElement, panels: HTMLElement[], update: () => void, animate: boolean): void {
  const startHeight = animate ? container.getBoundingClientRect().height : 0
  const previousStyles = new Map<HTMLElement, Keyframe>()
  if (animate) {
    for (const panel of panels) {
      if (panel.hidden) continue
      const { opacity, transform } = getComputedStyle(panel)
      previousStyles.set(panel, { opacity, transform })
    }
  }

  tabPanelAnimations.get(container)?.cancel()
  tabPanelAnimations.delete(container)
  for (const panel of panels) {
    tabPanelAnimations.get(panel)?.cancel()
    tabPanelAnimations.delete(panel)
    panel.removeAttribute('data-tab-leaving')
  }

  update()
  if (!animate) return
  const endHeight = container.getBoundingClientRect().height
  if (Math.abs(endHeight - startHeight) > 1) {
    const resize = container.animate(
      [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
      { duration: tabPanelDuration, easing: 'ease-in-out', fill: 'backwards' }
    )
    tabPanelAnimations.set(container, resize)
    resize.onfinish = () => {
      if (tabPanelAnimations.get(container) === resize) tabPanelAnimations.delete(container)
    }
  }

  for (const [panel, start] of previousStyles) {
    if (!panel.hidden) continue
    panel.setAttribute('data-tab-leaving', '')
    panel.hidden = false
    const animation = panel.animate([
      start,
      { opacity: 0, transform: 'translateY(-5px)' },
    ], { duration: tabPanelDuration, easing: tabFadeEasing, fill: 'both' })
    tabPanelAnimations.set(panel, animation)
    animation.onfinish = () => {
      if (tabPanelAnimations.get(panel) !== animation) return
      panel.hidden = true
      panel.removeAttribute('data-tab-leaving')
      animation.cancel()
      tabPanelAnimations.delete(panel)
    }
  }

  for (const panel of panels) {
    if (panel.hidden || panel.hasAttribute('data-tab-leaving')) continue
    const animation = panel.animate([
      previousStyles.get(panel) ?? { opacity: 0, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: tabPanelDuration, easing: tabFadeEasing, fill: 'backwards' })
    tabPanelAnimations.set(panel, animation)
    animation.onfinish = () => {
      if (tabPanelAnimations.get(panel) === animation) tabPanelAnimations.delete(panel)
    }
  }
}

function addTabSelectionIndicator (
  tablist: HTMLElement,
  tabs: HTMLButtonElement[],
  reducedMotion: MediaQueryList,
  className = 'tab-selection-indicator'
): (targetTab: HTMLButtonElement, animate: boolean) => void {
  const indicator = document.createElement('span')
  indicator.className = className
  indicator.setAttribute('aria-hidden', 'true')
  tablist.prepend(indicator)
  tablist.classList.add('has-indicator')

  const positionIndicator = (targetTab: HTMLButtonElement, animate: boolean): void => {
    indicator.classList.toggle('is-animated', animate && !reducedMotion.matches)
    indicator.style.width = `${targetTab.offsetWidth}px`
    indicator.style.transform = `translate3d(${targetTab.offsetLeft}px, 0, 0)`
  }

  const resyncIndicator = (): void => {
    const selectedTab = tabs.find(tab => tab.getAttribute('aria-selected') === 'true')
    if (selectedTab) positionIndicator(selectedTab, false)
  }

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(resyncIndicator)
    resizeObserver.observe(tablist)
    for (const tab of tabs) resizeObserver.observe(tab)
  }
  document.fonts?.ready.then(resyncIndicator)

  return positionIndicator
}

function preloadInspectorImages (gallery: HTMLElement): void {
  const connection = navigator as Navigator & { connection?: { saveData?: boolean } }
  if (connection.connection?.saveData) return
  const pending = new Set<HTMLImageElement>()

  const preload = (): void => {
    for (const image of gallery.querySelectorAll<HTMLImageElement>('img')) {
      const sources = [...image.parentElement?.querySelectorAll<HTMLSourceElement>('source') ?? []]
      const selectedSource = sources.find(source => !source.media || window.matchMedia(source.media).matches)
      const request = new Image()
      request.decoding = 'async'
      request.fetchPriority = 'low'
      request.sizes = image.sizes
      const srcset = selectedSource?.srcset || image.srcset
      pending.add(request)
      request.onload = () => pending.delete(request)
      request.onerror = () => pending.delete(request)
      if (srcset) request.srcset = srcset
      else request.src = image.src
    }
  }

  if (typeof IntersectionObserver === 'undefined') {
    window.setTimeout(preload, 1200)
    return
  }

  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    observer.disconnect()
    preload()
  }, { rootMargin: '600px 0px' })
  observer.observe(gallery)
}

function initServerTabs (): void {
  const container = document.querySelector<HTMLElement>('[data-server-tabs]')
  if (!container) return

  const tablist = container.querySelector<HTMLElement>('[role="tablist"]')
  const panelContainer = container.querySelector<HTMLElement>('.server-panels')
  const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  const panels = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'))
  if (!tablist || !panelContainer || tabs.length === 0 || panels.length === 0) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const positionIndicator = addTabSelectionIndicator(tablist, tabs, reducedMotion, 'server-tab-indicator')
  container.classList.add('is-enhanced')

  let currentIndex = -1

  const activate = (targetTab: HTMLButtonElement, moveFocus = false, animate = true): void => {
    const targetId = targetTab.getAttribute('aria-controls')
    if (!targetId) return

    const nextIndex = tabs.indexOf(targetTab)
    const prevIndex = currentIndex
    if (nextIndex === prevIndex) {
      if (moveFocus) targetTab.focus()
      return
    }
    const shouldAnimate = animate && prevIndex !== -1 && nextIndex !== prevIndex && !reducedMotion.matches
    currentIndex = nextIndex

    for (const tab of tabs) {
      const active = tab === targetTab
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
      tab.tabIndex = active ? 0 : -1
    }

    positionIndicator(targetTab, shouldAnimate)

    updateTabPanels(panelContainer, panels, () => {
      for (const panel of panels) {
        const isActive = panel.id === targetId
        panel.hidden = !isActive
      }
    }, shouldAnimate)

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
}

function initInspectorGallery (): void {
  const gallery = document.querySelector<HTMLElement>('[data-inspector-gallery]')
  if (!gallery) return
  const devicePanel = gallery.querySelector<HTMLElement>('#inspector-platform-panel')
  if (!devicePanel) return
  preloadInspectorImages(gallery)

  const platformTabs = [...gallery.querySelectorAll<HTMLButtonElement>('[data-inspector-platform]')]
  const sectionTabs = [...gallery.querySelectorAll<HTMLButtonElement>('[data-inspector-tab]')]
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const platformTablist = gallery.querySelector<HTMLElement>('.inspector-platform-tabs')
  const sectionTablist = gallery.querySelector<HTMLElement>('.inspector-section-tabs')
  const positionPlatformIndicator = platformTablist
    ? addTabSelectionIndicator(platformTablist, platformTabs, reducedMotion)
    : null
  const positionSectionIndicator = sectionTablist
    ? addTabSelectionIndicator(sectionTablist, sectionTabs, reducedMotion)
    : null
  let currentSelection = ''
  const activate = (platform: 'desktop' | 'ios', section: string, focus?: HTMLButtonElement): void => {
    const selection = `${platform}:${section}`
    if (selection === currentSelection) {
      focus?.focus()
      return
    }
    const [previousPlatform, previousSection] = currentSelection.split(':')
    const shouldAnimate = currentSelection !== '' && selection !== currentSelection && !reducedMotion.matches
    currentSelection = selection
    for (const tab of platformTabs) {
      const selected = tab.dataset.inspectorPlatform === platform
      tab.setAttribute('aria-selected', String(selected))
      tab.tabIndex = selected ? 0 : -1
    }
    for (const tab of sectionTabs) {
      const selected = tab.dataset.inspectorTab === section
      tab.setAttribute('aria-selected', String(selected))
      tab.setAttribute('aria-controls', `inspector-${platform === 'ios' ? 'mobile-' : ''}panel-${tab.dataset.inspectorTab}`)
      tab.tabIndex = selected ? 0 : -1
    }
    const selectedPlatformTab = platformTabs.find(tab => tab.dataset.inspectorPlatform === platform)
    const selectedSectionTab = sectionTabs.find(tab => tab.dataset.inspectorTab === section)
    if (selectedPlatformTab) positionPlatformIndicator?.(selectedPlatformTab, shouldAnimate && previousPlatform !== platform)
    if (selectedSectionTab) positionSectionIndicator?.(selectedSectionTab, shouldAnimate && previousSection !== section)
    const panels = [...gallery.querySelectorAll<HTMLElement>('[data-inspector-panel], [data-inspector-mobile-panel]')]
    updateTabPanels(devicePanel, panels, () => {
      for (const panel of panels) {
        const mobilePanel = panel.hasAttribute('data-inspector-mobile-panel')
        const sectionMatches = panel.dataset.inspectorPanel === section || panel.dataset.inspectorMobilePanel === section
        const platformMatches = platform === 'ios' ? mobilePanel : !mobilePanel
        panel.hidden = !sectionMatches || !platformMatches
      }
    }, shouldAnimate)
    devicePanel.setAttribute('aria-labelledby', platform === 'desktop' ? 'inspector-platform-desktop' : 'inspector-platform-ios')
    focus?.focus()
  }

  for (const [index, tab] of platformTabs.entries()) {
    tab.addEventListener('click', () => activate(tab.dataset.inspectorPlatform as 'desktop' | 'ios', sectionTabs.find(item => item.getAttribute('aria-selected') === 'true')?.dataset.inspectorTab ?? 'general'))
    tab.addEventListener('keydown', event => {
      let next: number | undefined
      if (event.key === 'ArrowRight') next = (index + 1) % platformTabs.length
      if (event.key === 'ArrowLeft') next = (index - 1 + platformTabs.length) % platformTabs.length
      if (event.key === 'Home') next = 0
      if (event.key === 'End') next = platformTabs.length - 1
      if (next === undefined) return
      event.preventDefault()
      const platform = platformTabs[next].dataset.inspectorPlatform as 'desktop' | 'ios'
      const section = sectionTabs.find(item => item.getAttribute('aria-selected') === 'true')?.dataset.inspectorTab ?? 'general'
      activate(platform, section, platformTabs[next])
    })
  }
  for (const [index, tab] of sectionTabs.entries()) {
    tab.addEventListener('click', () => activate(platformTabs.find(item => item.getAttribute('aria-selected') === 'true')?.dataset.inspectorPlatform as 'desktop' | 'ios' ?? 'desktop', tab.dataset.inspectorTab ?? 'general'))
    tab.addEventListener('keydown', event => {
      let next: number | undefined
      if (event.key === 'ArrowRight') next = (index + 1) % sectionTabs.length
      if (event.key === 'ArrowLeft') next = (index - 1 + sectionTabs.length) % sectionTabs.length
      if (event.key === 'Home') next = 0
      if (event.key === 'End') next = sectionTabs.length - 1
      if (next === undefined) return
      event.preventDefault()
      const platform = platformTabs.find(item => item.getAttribute('aria-selected') === 'true')?.dataset.inspectorPlatform as 'desktop' | 'ios' ?? 'desktop'
      activate(platform, sectionTabs[next].dataset.inspectorTab ?? 'general', sectionTabs[next])
    })
  }
  const initialPlatform = platformTabs.find(tab => tab.getAttribute('aria-selected') === 'true')?.dataset.inspectorPlatform as 'desktop' | 'ios' ?? 'desktop'
  const initialSection = sectionTabs.find(tab => tab.getAttribute('aria-selected') === 'true')?.dataset.inspectorTab ?? 'general'
  activate(initialPlatform, initialSection)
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
      const settleAfterTransition = (event: TransitionEvent): void => {
        if (event.propertyName !== 'opacity') return
        element.classList.remove('is-animating')
        element.classList.add('is-settled')
        element.removeEventListener('transitionend', settleAfterTransition)
      }
      element.classList.add('is-animating')
      element.addEventListener('transitionend', settleAfterTransition)
      window.requestAnimationFrame(() => element.classList.add('is-visible'))
      observer.unobserve(element)
    }
  }, { threshold: 0.01, rootMargin: '0px 0px 64px 0px' })

  for (const item of pending) observer.observe(item)
}

initServerTabs()
initInspectorGallery()
initPiecesDemo()
initPhotoLightbox({ gallery: '#main', followSlide: true })
initScrollReveal()
