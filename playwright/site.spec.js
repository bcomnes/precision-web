import { expect, test } from '@playwright/test'

const secondaryPages = [
  ['/guide/', 'Connecting your servers'],
  ['/guide/transmission/', 'Setting up Transmission'],
  ['/guide/qbittorrent/', 'Setting up qBittorrent'],
  ['/guide/rtorrent/', 'Setting up rTorrent'],
  ['/guide/tailscale/', 'Remote access with Tailscale'],
  ['/support/', 'Frequently asked questions'],
  ['/releases/', 'What’s in Precision'],
  ['/privacy/', 'Your servers. Your data.'],
  ['/license/', 'Source-available licensing'],
  ['/about/', 'Built to feel like it belongs'],
  ['/not_found.html', 'Page not found'],
]

async function waitForImages (page) {
  await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('img')]
    for (const img of imgs) {
      if (img.loading === 'lazy') img.loading = 'eager'
    }
    await Promise.all(imgs.map(img => img.complete
      ? Promise.resolve()
      : new Promise(resolve => {
        img.addEventListener('load', resolve, { once: true })
        img.addEventListener('error', resolve, { once: true })
      })))
  })
}

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => new URL(route.request().url()).origin === baseURL
    ? route.continue()
    : route.abort())
})

for (const scheme of ['light', 'dark']) {
  test(`desktop ${scheme} mode: theme colors, adaptive icon, images, and no overflow`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 1440, height: 900 },
      colorScheme: scheme,
    })
    const page = await context.newPage()
    const errors = []
    const badResponses = []
    page.on('pageerror', err => errors.push(err.message))
    page.on('response', res => {
      if (new URL(res.url()).origin === baseURL && res.status() >= 400) {
        badResponses.push(`${res.status()} ${res.url()}`)
      }
    })
    await page.route('**/*', route => new URL(route.request().url()).origin === baseURL
      ? route.continue()
      : route.abort())

    try {
      const response = await page.goto('/')
      expect(response?.status()).toBe(200)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Precision')

      const expectedBg = scheme === 'dark' ? 'rgb(14, 15, 18)' : 'rgb(255, 255, 255)'
      const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
      expect(bodyBg).toBe(expectedBg)

      const suffix = scheme === 'dark' ? '-dark.webp' : '-light.webp'

      const headerIcon = page.locator('.site-brand-icon img')
      const headerIconSrc = await headerIcon.evaluate(el => el.currentSrc)
      expect(headerIconSrc.endsWith(`/img/icon-small${suffix}`)).toBe(true)
      const headerIconBox = await headerIcon.boundingBox()
      expect(headerIconBox?.width ?? 0).toBeGreaterThanOrEqual(36)

      const iconSrc = await page.locator('.hero-app-icon img').evaluate(el => el.currentSrc)
      expect(iconSrc.endsWith(`/img/icon${suffix}`)).toBe(true)

      const hifiLogo = page.locator('.footer-maker-logo img')
      const hifiSrc = await hifiLogo.evaluate(el => el.currentSrc)
      expect(hifiSrc.endsWith(`/img/hifiwifi${suffix}`)).toBe(true)

      const appStoreBadgeImg = page.locator('.hero .app-store-badge img')
      const appStoreSrc = await appStoreBadgeImg.evaluate(el => el.currentSrc)
      expect(appStoreSrc.endsWith(`/img/app-store-badge${suffix}`)).toBe(true)

      const tailscaleCallout = page.locator('.tailscale-callout')
      await expect(tailscaleCallout).toBeVisible()
      await expect(tailscaleCallout.locator('a[href="/guide/tailscale/"]')).toBeVisible()

      await waitForImages(page)
      for (const logo of [`/img/client-transmission${suffix}`, `/img/client-qbittorrent${suffix}`, `/img/client-rtorrent${suffix}`]) {
        const loaded = await page.locator('.client-callout img').evaluateAll(
          (imgs, target) => imgs.some(img => img.currentSrc.endsWith(target) && img.complete && img.naturalWidth > 0),
          logo
        )
        expect(loaded, `client logo ${logo} failed to load`).toBe(true)
      }

      const wrongImages = await page.evaluate(expectedSuffix => [...document.querySelectorAll('img')]
        .filter(img => {
          const inactive = img.closest('[hidden]')
          if (inactive) return false
          const inspectorCapture = img.closest('[data-inspector-gallery]')
          if (inspectorCapture) return !img.complete || img.naturalWidth === 0
          return !img.complete || img.naturalWidth === 0 || !img.currentSrc.endsWith(expectedSuffix)
        })
        .map(img => ({ src: img.getAttribute('src'), currentSrc: img.currentSrc })), suffix)
      expect(wrongImages).toEqual([])

      // Verify PhotoSwipe opens the matching light/dark WebP screenshot.
      await page.locator('a.device-mac[data-lightbox]').click()
      const viewerImg = page.locator('.pswp .pswp__item').nth(1).locator('img.pswp__img:not(.pswp__img--placeholder)')
      await expect(viewerImg).toBeVisible()
      const viewerSrc = await viewerImg.getAttribute('src')
      expect(viewerSrc?.endsWith(`/img/macos-transfers${suffix}`)).toBe(true)
      await page.keyboard.press('Escape')
      await page.locator('.pswp').waitFor({ state: 'detached' })

      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(hasOverflow).toBe(false)

      expect(errors).toEqual([])
      expect(badResponses).toEqual([])
    } finally {
      await context.close()
    }
  })
}

test('server switcher supports clicks and keyboard navigation', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    window.serverViewTransitionCalls = 0
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: callback => {
        window.serverViewTransitionCalls++
        callback()
        return { finished: Promise.resolve() }
      },
    })
  })
  const transmissionTab = page.getByRole('tab', { name: 'Transmission' })
  const qbTab = page.getByRole('tab', { name: 'qBittorrent' })
  const rtorrentTab = page.getByRole('tab', { name: 'rTorrent' })

  const indicator = page.locator('.server-tab-indicator')
  await expect(transmissionTab).toHaveAttribute('aria-selected', 'true')
  await expect(indicator).toBeAttached()
  const initialTransform = await indicator.evaluate(el => el.style.transform)
  await expect(page.locator('#panel-transmission')).toBeVisible()
  await expect(page.locator('#panel-qbittorrent')).toBeHidden()

  await qbTab.click()
  await expect(qbTab).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#panel-qbittorrent')).toBeVisible()
  const tabAnimations = await page.locator('#panel-qbittorrent').evaluate(element => element.getAnimations().flatMap(animation => animation.effect?.getKeyframes() ?? []))
  expect(JSON.stringify(tabAnimations)).toContain('translateY(5px)')
  expect(JSON.stringify(tabAnimations)).not.toContain('scale(')
  expect(await page.evaluate(() => window.serverViewTransitionCalls)).toBe(0)
  await expect(page.locator('#panel-transmission')).toBeHidden()
  await expect(indicator).toHaveClass(/is-animated/)
  const qbTransform = await indicator.evaluate(el => el.style.transform)
  expect(qbTransform).not.toBe(initialTransform)
  await expect(page.locator('#panel-qbittorrent .server-panel-media img')).toHaveAttribute('src', '/img/macos-qbittorrent-light.webp')
  await expect(page.locator('#panel-qbittorrent .server-panel-logo')).toHaveAttribute('src', '/img/client-qbittorrent-light.webp')

  await qbTab.press('ArrowRight')
  await expect(rtorrentTab).toBeFocused()
  await expect(rtorrentTab).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#panel-rtorrent')).toBeVisible()
  await expect(indicator).toHaveClass(/is-animated/)
  const rtorrentTransform = await indicator.evaluate(el => el.style.transform)
  expect(rtorrentTransform).not.toBe(qbTransform)
  await expect(page.locator('#panel-rtorrent .server-panel-media img')).toHaveAttribute('src', '/img/macos-rtorrent-light.webp')
  await expect(page.locator('#panel-rtorrent .server-panel-logo')).toHaveAttribute('src', '/img/client-rtorrent-light.webp')

  await rtorrentTab.press('Home')
  await expect(transmissionTab).toBeFocused()
  await expect(transmissionTab).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#panel-transmission')).toBeVisible()
  await expect(indicator).toHaveClass(/is-animated/)
  expect(await indicator.evaluate(el => el.style.transform)).toBe(initialTransform)

  await page.locator('[data-select-server="qbittorrent"]').click()
  await expect(qbTab).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#panel-qbittorrent')).toBeVisible()

  await page.locator('[data-select-server="rtorrent"]').click()
  await expect(rtorrentTab).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#panel-rtorrent')).toBeVisible()
})

test('overflowing tab bars hide scrollbars and remain horizontally scrollable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const tabBars = page.locator('.server-tablist, .inspector-platform-tabs, .inspector-section-tabs')
  for (const tabBar of await tabBars.all()) {
    const state = await tabBar.evaluate(element => {
      const style = getComputedStyle(element)
      return {
        overflowing: element.scrollWidth > element.clientWidth,
        scrollbarWidth: style.scrollbarWidth,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      }
    })
    expect(state.scrollbarWidth).toBe('none')
    if (state.overflowing) {
      await tabBar.evaluate(element => { element.scrollLeft = element.scrollWidth })
      expect(await tabBar.evaluate(element => element.scrollLeft)).toBeGreaterThan(0)
    }
  }
})

test('inspector tabs crossfade without zoom and preload their screenshots', async ({ page }) => {
  const loadedScreenshots = new Set()
  page.on('requestfinished', request => {
    const url = new URL(request.url())
    if (url.pathname.startsWith('/img/inspector/')) loadedScreenshots.add(url.pathname)
  })

  await page.goto('/')
  await page.locator('[data-inspector-gallery]').scrollIntoViewIfNeeded()
  await expect.poll(() => loadedScreenshots.size).toBe(12)

  await page.evaluate(() => {
    window.inspectorViewTransitionCalls = 0
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: callback => {
        window.inspectorViewTransitionCalls++
        callback()
        return { finished: Promise.resolve() }
      },
    })
  })

  const sectionIndicator = page.locator('.inspector-section-tabs .tab-selection-indicator')
  const platformIndicator = page.locator('.inspector-platform-tabs .tab-selection-indicator')
  await expect(sectionIndicator).toBeAttached()
  await expect(platformIndicator).toBeAttached()
  const generalTransform = await sectionIndicator.evaluate(element => element.style.transform)
  const desktopTransform = await platformIndicator.evaluate(element => element.style.transform)

  await page.getByRole('tab', { name: 'Files' }).click()
  await expect(sectionIndicator).toHaveClass(/is-animated/)
  expect(await sectionIndicator.evaluate(element => element.style.transform)).not.toBe(generalTransform)
  const nextPanel = page.locator('#inspector-panel-files')
  const previousPanel = page.locator('#inspector-panel-general')
  await expect(nextPanel).toBeVisible()
  const animations = await nextPanel.evaluate(element => element.getAnimations().flatMap(animation => animation.effect?.getKeyframes() ?? []))
  expect(JSON.stringify(animations)).toContain('translateY(5px)')
  expect(JSON.stringify(animations)).not.toContain('scale(')
  expect(await page.evaluate(() => window.inspectorViewTransitionCalls)).toBe(0)
  await expect(previousPanel).toBeHidden()

  await page.getByRole('tab', { name: 'iPhone' }).click()
  const resizing = await page.locator('#inspector-platform-panel').evaluate(element =>
    element.getAnimations().flatMap(animation => animation.effect?.getKeyframes() ?? []).map(frame => frame.height).filter(Boolean))
  expect(resizing).toHaveLength(2)
  expect(parseFloat(resizing[1])).toBeGreaterThan(parseFloat(resizing[0]))
  await expect(platformIndicator).toHaveClass(/is-animated/)
  expect(await platformIndicator.evaluate(element => element.style.transform)).not.toBe(desktopTransform)
})

test('returning to a tab restores its content after the previous fade', async ({ page }) => {
  await page.goto('/#inspector')

  for (const name of ['Supported torrent servers', 'Inspector device', 'Inspector section']) {
    const tabs = page.getByRole('tablist', { name })
    await expect(tabs).toBeVisible()
    const indicator = tabs.locator('.server-tab-indicator, .tab-selection-indicator')
    expect(await indicator.evaluate(element => element.offsetParent === element.parentElement)).toBe(true)
  }

  const switches = [
    ['qBittorrent', 'Transmission', '#panel-transmission'],
    ['Files', 'General Info', '#inspector-panel-general'],
    ['iPhone', 'Desktop', '#inspector-panel-general'],
  ]
  for (const [otherTab, originalTab, originalPanelSelector] of switches) {
    const originalPanel = page.locator(originalPanelSelector)
    await page.getByRole('tab', { name: otherTab, exact: true }).click()
    await expect(originalPanel).toBeHidden()
    await page.getByRole('tab', { name: originalTab, exact: true }).click()
    await expect(originalPanel).toBeVisible()
    await expect(originalPanel).toHaveCSS('opacity', '1')
  }
})

test('PhotoSwipe lightbox animates between slides, follows active slide into view, reveals hidden tabs, and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  // Every lightbox link must declare exact natural dimensions for PhotoSwipe.
  const cards = page.locator('#main a[data-lightbox]')
  expect(await cards.count()).toBeGreaterThanOrEqual(6)
  for (const card of await cards.all()) {
    const dimensions = await card.evaluate(async el => {
      const img = new Image()
      img.src = el.href
      await img.decode()
      return {
        declaredWidth: Number(el.dataset.pswpWidth),
        declaredHeight: Number(el.dataset.pswpHeight),
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
      }
    })
    expect(dimensions.declaredWidth).toBe(dimensions.naturalWidth)
    expect(dimensions.declaredHeight).toBe(dimensions.naturalHeight)
  }

  const trigger = page.locator('a.device-mac[data-lightbox]')
  const viewer = page.locator('.pswp')
  await trigger.click()
  await expect(viewer).toBeVisible()
  await expect(viewer).toHaveAttribute('role', 'dialog')
  await expect(viewer.locator('.pswp__counter')).toHaveText('1 / 9')
  await expect(viewer.locator('.pswp__item').nth(1).locator('img.pswp__img:not(.pswp__img--placeholder)')).toBeVisible()
  await expect(viewer.locator('.pswp__precision-caption')).toContainText('macOS — Transmission')

  // Verify animated horizontal scroll between slides.
  await page.waitForTimeout(450)
  const transforms = await viewer.evaluate(async el => {
    const container = el.querySelector('.pswp__container')
    const samples = [container.style.transform]
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    for (let frame = 0; frame < 12; frame++) {
      await new Promise(resolve => requestAnimationFrame(resolve))
      samples.push(container.style.transform)
    }
    return samples
  })
  expect(new Set(transforms).size).toBeGreaterThan(2)
  await expect(viewer.locator('.pswp__counter')).toHaveText('2 / 9')
  await expect(viewer.locator('.pswp__precision-caption')).toContainText('iPhone — transfer list')

  // Step forward to the qBittorrent server panel (hidden initially) and verify followSlide activates the tab and scrolls it into view.
  await page.waitForTimeout(450)
  await page.keyboard.press('ArrowRight')
  await expect(viewer.locator('.pswp__counter')).toHaveText('3 / 9')
  await page.waitForTimeout(450)
  await page.keyboard.press('ArrowRight')
  await expect(viewer.locator('.pswp__counter')).toHaveText('4 / 9')
  await expect(viewer.locator('.pswp__precision-caption')).toContainText('qBittorrent')
  await expect(page.getByRole('tab', { name: 'qBittorrent' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#panel-qbittorrent')).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)

  await page.keyboard.press('Escape')
  await viewer.waitFor({ state: 'detached' })
  await expect(page.locator('#panel-qbittorrent a[data-lightbox]')).toBeFocused()
})

test('secondary documentation pages load cleanly without overflow', async ({ page }) => {
  const errors = []
  page.on('pageerror', err => errors.push(err.message))

  for (const [path, heading] of secondaryPages) {
    const response = await page.goto(path)
    expect(response?.status(), `${path} status`).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(hasOverflow, `${path} horizontal overflow`).toBe(false)
  }

  expect(errors).toEqual([])
})

test('mobile navigation menu toggles and layout avoids horizontal overflow', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  await page.route('**/*', route => new URL(route.request().url()).origin === baseURL
    ? route.continue()
    : route.abort())

  try {
    await page.goto('/')
    const toggle = page.locator('[data-menu-toggle]')
    const mobileNav = page.locator('#mobile-nav')

    await expect(toggle).toBeVisible()
    await expect(mobileNav).toBeHidden()

    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(mobileNav).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(mobileNav).toBeHidden()

    for (const [width, height] of [[320, 844], [390, 844], [768, 900]]) {
      await page.setViewportSize({ width, height })
      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(hasOverflow, `overflow at ${width}px`).toBe(false)
    }

    // Verify guide page with code blocks avoids horizontal overflow on mobile.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/guide/rtorrent/')
    await expect(page.getByRole('heading', { level: 1, name: 'Setting up rTorrent' })).toBeVisible()
    const guideOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(guideOverflow, 'overflow on /guide/rtorrent/ at 390px').toBe(false)
  } finally {
    await context.close()
  }
})

test('synthetic pieces bar and cube render, toggle modes, reseed, and pause cleanly', async ({ page }) => {
  const errors = []
  page.on('pageerror', err => errors.push(err.message))

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const demo = page.locator('[data-pieces-demo]')
  await demo.scrollIntoViewIfNeeded()
  await expect(demo).toBeVisible()

  const readCanvas = async selector => page.locator(selector).evaluate(canvas => {
    const ctx = canvas.getContext('2d')
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let nonZero = 0
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) nonZero += 1
    }
    return { nonZero, snapshot: canvas.toDataURL() }
  })

  const barInitial = await readCanvas('[data-pieces-bar]')
  const cubeProgress = await readCanvas('[data-pieces-cube]')
  expect(barInitial.nonZero).toBeGreaterThan(0)
  expect(cubeProgress.nonZero).toBeGreaterThan(0)

  const progressBtn = demo.locator('[data-pieces-mode="progress"]')
  const availBtn = demo.locator('[data-pieces-mode="availability"]')
  await expect(progressBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(demo.locator('[data-pieces-summary]')).toContainText('wanted pieces complete')

  await availBtn.click()
  await expect(availBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(demo.locator('[data-pieces-summary]')).toContainText('pieces unavailable')
  const cubeAvail = await readCanvas('[data-pieces-cube]')
  expect(cubeAvail.snapshot).not.toBe(cubeProgress.snapshot)

  // Clicking the cube itself toggles back to Progress mode.
  await demo.locator('[data-pieces-cube-btn]').click()
  await expect(progressBtn).toHaveAttribute('aria-pressed', 'true')

  const toggleBtn = demo.locator('[data-pieces-toggle]')
  await toggleBtn.click()
  await expect(toggleBtn).toHaveText('Play')
  await expect(toggleBtn).toHaveAttribute('aria-pressed', 'true')

  const beforeReseed = await readCanvas('[data-pieces-cube]')
  await demo.locator('[data-pieces-reseed]').click()
  const afterReseed = await readCanvas('[data-pieces-cube]')
  expect(afterReseed.snapshot).not.toBe(beforeReseed.snapshot)

  expect(errors).toEqual([])
})

test('progressive enhancement keeps content readable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 800 },
    javaScriptEnabled: false,
  })
  const page = await context.newPage()
  await page.route('**/*', route => new URL(route.request().url()).origin === baseURL
    ? route.continue()
    : route.abort())

  try {
    await page.goto('/')
    for (const id of ['panel-transmission', 'panel-qbittorrent', 'panel-rtorrent']) {
      await expect(page.locator(`#${id}`)).toBeVisible()
    }

    const hiddenSections = await page.locator('#main > section').evaluateAll(els =>
      els.filter(el => Number(getComputedStyle(el).opacity) < 1).length)
    expect(hiddenSections).toBe(0)

    await expect(page.locator('a.device-mac[data-lightbox]')).toHaveAttribute('href', '/img/macos-transfers-light.webp')
  } finally {
    await context.close()
  }
})
