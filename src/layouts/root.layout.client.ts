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
