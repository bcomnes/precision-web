function initMobileMenu (): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]')
  const menu = document.querySelector<HTMLElement>('[data-mobile-nav]')
  if (!toggle || !menu) return

  const setOpen = (open: boolean): void => {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false')
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu')
    menu.hidden = !open
  }

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true'
    setOpen(!isOpen)
  })

  for (const link of menu.querySelectorAll<HTMLAnchorElement>('a')) {
    link.addEventListener('click', () => setOpen(false))
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false)
      toggle.focus()
    }
  })

  document.addEventListener('click', event => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return
    const target = event.target as Node | null
    if (!target) return
    if (!menu.contains(target) && !toggle.contains(target)) {
      setOpen(false)
    }
  })

  const desktopQuery = window.matchMedia('(min-width: 781px)')
  desktopQuery.addEventListener('change', event => {
    if (event.matches) setOpen(false)
  })
}

initMobileMenu()

function initSectionNavigation (): void {
  const sectionLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-section]')]
    .filter(link => new URL(link.href).pathname === window.location.pathname)
  if (sectionLinks.length === 0) return

  const sections = sectionLinks.flatMap(link => {
    const id = link.dataset.navSection
    const section = id ? document.getElementById(id) : null
    return section ? [{ id: id as string, section }] : []
  })
  if (sections.length === 0) return
  const pageLinks = [...document.querySelectorAll<HTMLAnchorElement>('.site-nav-link[aria-current="page"], .mobile-nav-link[aria-current="page"]')]

  let framePending = false
  const update = (): void => {
    framePending = false
    const marker = (document.querySelector<HTMLElement>('[data-site-header]')?.getBoundingClientRect().bottom ?? 0) + 24
    let activeID: string | undefined
    for (const item of sections) {
      if (item.section.getBoundingClientRect().top <= marker) activeID = item.id
    }

    for (const link of sectionLinks) {
      if (link.dataset.navSection === activeID) link.setAttribute('aria-current', 'location')
      else if (link.getAttribute('aria-current') === 'location') link.removeAttribute('aria-current')
    }
    if (activeID) {
      for (const link of pageLinks) link.removeAttribute('aria-current')
    } else {
      for (const link of pageLinks) link.setAttribute('aria-current', 'page')
    }
  }
  const scheduleUpdate = (): void => {
    if (framePending) return
    framePending = true
    window.requestAnimationFrame(update)
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('resize', scheduleUpdate)
  window.addEventListener('hashchange', scheduleUpdate)
  update()
}

initSectionNavigation()
