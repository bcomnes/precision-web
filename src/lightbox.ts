import PhotoSwipeLightbox from 'photoswipe/lightbox'

export interface LightboxOptions {
  gallery?: string
  followSlide?: boolean
}

const arrowPrevSVG = '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 6 9 12 15 18" /></svg>'
const arrowNextSVG = '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18" /></svg>'
const closeSVG = '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>'
const zoomSVG = '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5" /><line x1="16" y1="16" x2="20.5" y2="20.5" /><line class="pswp__zoom-icn-bar-h" x1="8.5" y1="11" x2="13.5" y2="11" /><line class="pswp__zoom-icn-bar-v" x1="11" y1="8.5" x2="11" y2="13.5" /></svg>'

function revealHiddenSlidePanel (element: HTMLElement): void {
  const panel = element.closest<HTMLElement>('[role="tabpanel"][hidden]')
  if (!panel?.id) return
  const tab = document.querySelector<HTMLButtonElement>(`[role="tab"][aria-controls="${panel.id}"]`)
  tab?.click()
}

export function initPhotoLightbox ({
  gallery = '#main',
  followSlide = true,
}: LightboxOptions = {}): void {
  if (!document.querySelector(`${gallery} a[data-lightbox]`)) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const darkMode = window.matchMedia('(prefers-color-scheme: dark)')
  const lightbox = new PhotoSwipeLightbox({
    gallery,
    children: 'a[data-lightbox]',
    returnFocus: !followSlide,
    pswpModule: () => import('photoswipe'),
    mainClass: 'precision-lightbox',
    bgOpacity: 1,
    arrowPrevSVG,
    arrowNextSVG,
    closeSVG,
    zoomSVG,
    closeTitle: 'Close screenshot viewer',
    arrowPrevTitle: 'Previous screenshot',
    arrowNextTitle: 'Next screenshot',
    zoomTitle: 'Zoom screenshot',
    paddingFn: viewportSize => viewportSize.x >= 720
      ? { top: 72, bottom: 28, left: 76, right: 76 }
      : { top: 64, bottom: 24, left: 16, right: 16 },
    showHideAnimationType: reducedMotion.matches ? 'none' : 'zoom',
    zoomAnimationDuration: reducedMotion.matches ? 0 : 333,
  })

  lightbox.addFilter('itemData', itemData => {
    const element = itemData.element
    if (!element) return itemData
    const darkSrc = element.dataset.pswpDarkSrc
    if (darkMode.matches && darkSrc) {
      itemData.src = darkSrc
    }
    const img = element.querySelector('img')
    if (img?.currentSrc) {
      itemData.msrc = img.currentSrc
    }
    return itemData
  })

  lightbox.on('uiRegister', () => {
    lightbox.pswp?.ui?.registerElement({
      name: 'precision-caption',
      order: 4,
      isButton: false,
      appendTo: 'bar',
      onInit: (el, pswp) => {
        const updateCaption = () => {
          const element = pswp.currSlide?.data.element
          el.textContent = element?.dataset.caption || element?.querySelector('img')?.alt || ''
        }
        pswp.on('change', updateCaption)
        updateCaption()
      },
    })
  })

  lightbox.on('beforeOpen', () => {
    lightbox.options.showHideAnimationType = reducedMotion.matches ? 'none' : 'zoom'
    lightbox.options.zoomAnimationDuration = reducedMotion.matches ? 0 : 333

    const viewer = lightbox.pswp
    if (!viewer) return

    // Arrow buttons and keyboard shortcuts share these navigation actions.
    viewer.next = () => { viewer.mainScroll.moveIndexBy(1, !reducedMotion.matches) }
    viewer.prev = () => { viewer.mainScroll.moveIndexBy(-1, !reducedMotion.matches) }

    if (followSlide) {
      const scrollToSlide = () => {
        const element = viewer.currSlide?.data.element
        if (!element) return
        revealHiddenSlidePanel(element)
        element.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }

      // Avoid moving the opening thumbnail while PhotoSwipe measures it for the zoom animation.
      viewer.on('change', () => {
        if (viewer.opener.isOpen) scrollToSlide()
      })
      viewer.on('close', scrollToSlide)
      viewer.on('destroy', () => {
        const element = viewer.currSlide?.data.element
        if (element) {
          revealHiddenSlidePanel(element)
          element.focus({ preventScroll: true })
        }
      })
    }
  })

  lightbox.init()
}
