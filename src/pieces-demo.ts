type PieceMode = 'progress' | 'availability'

interface SyntheticCell {
  completed: number
  prevCompleted: number
  wanted: boolean
  availability: number
  prevAvailability: number
}

interface SyntheticTransfer {
  cells: SyntheticCell[]
  seeding: boolean
  seedingTicks: number
  downloadRateMBps: number
  uploadRateMBps: number
  label: string
}

const GRID_SIDE = 18
const CELL_COUNT = GRID_SIDE * GRID_SIDE
const PIECES_PER_CELL = 6
const TOTAL_PIECES = CELL_COUNT * PIECES_PER_CELL
const CUBE_CELL_SIZE = 8
const CUBE_GAP = 1
const CUBE_CSS_SIZE = GRID_SIDE * CUBE_CELL_SIZE + (GRID_SIDE + 1) * CUBE_GAP
const BAR_CSS_HEIGHT = 16
const TICK_MS = 650
const SEEDING_HOLD_TICKS = 6

const SAMPLE_LABELS = [
  'Ubuntu 24.04.3 Desktop',
  'Blender Open Movies',
  'Debian 13 Live — GNOME',
  'OpenStreetMap Regional',
  'Sintel — Production Assets',
  'Fedora Workstation 43',
]

let labelCursor = 0

function clamp (value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function randomInt (min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

function createSyntheticTransfer (): SyntheticTransfer {
  const unwantedCount = Math.random() < 0.8 ? randomInt(10, 29) : 0
  const wantedLimit = CELL_COUNT - unwantedCount

  const phaseA = Math.random() * Math.PI * 2
  const phaseB = Math.random() * Math.PI * 2
  const clusterCount = randomInt(2, 3)
  const clusters = Array.from({ length: clusterCount }, () => ({
    center: randomInt(12, Math.max(24, wantedLimit - 12)),
    spread: randomInt(16, 38),
    weight: 0.45 + Math.random() * 0.55,
  }))

  const pocketCount = Math.random() < 0.75 ? randomInt(1, 2) : 0
  const rarePockets: Array<{ start: number, end: number }> = []
  for (let i = 0; i < pocketCount; i++) {
    const width = randomInt(2, 5)
    const start = randomInt(Math.floor(wantedLimit * 0.18), Math.max(Math.floor(wantedLimit * 0.2), wantedLimit - width - 10))
    rarePockets.push({ start, end: start + width })
  }

  const targetProgress = 0.36 + Math.random() * 0.28
  const waveCount = randomInt(2, 4)
  const waves = Array.from({ length: waveCount }, () => ({
    center: Math.random() * wantedLimit,
    spread: 14 + Math.random() * 32,
  }))

  const cells: SyntheticCell[] = []
  for (let i = 0; i < CELL_COUNT; i++) {
    const wanted = i < wantedLimit
    let availFloat = 4.2 +
      Math.sin(i * 0.095 + phaseA) * 2.1 +
      Math.cos(i * 0.21 + phaseB) * 1.4
    for (const cluster of clusters) {
      const dist = (i - cluster.center) / cluster.spread
      availFloat += Math.exp(-dist * dist) * 5.2 * cluster.weight
    }
    let availability = clamp(Math.round(availFloat + (Math.random() - 0.5) * 2.2), 1, 13)
    if (wanted && rarePockets.some(pocket => i >= pocket.start && i < pocket.end)) {
      availability = 0
    }

    let completed = 0
    if (wanted) {
      let score = targetProgress - 0.18 + (Math.random() - 0.5) * 0.55
      if (i < 8) score += 0.55 - i * 0.055
      const fromEnd = wantedLimit - 1 - i
      if (fromEnd < 6) score += 0.48 - fromEnd * 0.07
      for (const wave of waves) {
        const dist = (i - wave.center) / wave.spread
        score += Math.exp(-dist * dist) * 0.58
      }
      if (availability === 0) {
        score = Math.min(score, 0.12)
      }
      completed = clamp(Math.round(score * PIECES_PER_CELL), 0, PIECES_PER_CELL)
      if (availability === 0 && completed === PIECES_PER_CELL) {
        completed = PIECES_PER_CELL - randomInt(2, 5)
      }
    }

    cells.push({
      completed,
      prevCompleted: completed,
      wanted,
      availability,
      prevAvailability: availability,
    })
  }

  const label = SAMPLE_LABELS[labelCursor % SAMPLE_LABELS.length]
  labelCursor += 1

  return {
    cells,
    seeding: false,
    seedingTicks: 0,
    downloadRateMBps: 2.4 + Math.random() * 6.8,
    uploadRateMBps: 0.25 + Math.random() * 1.6,
    label,
  }
}

function stepSyntheticTransfer (state: SyntheticTransfer): void {
  for (const cell of state.cells) {
    cell.prevCompleted = cell.completed
    cell.prevAvailability = cell.availability
  }

  // Gently drift peer availability so Available mode feels alive.
  const driftCount = randomInt(8, 16)
  for (let i = 0; i < driftCount; i++) {
    const idx = randomInt(0, CELL_COUNT - 1)
    const cell = state.cells[idx]
    if (cell.availability === 0) {
      if (Math.random() < 0.18) {
        cell.availability = randomInt(1, 3)
      }
    } else {
      const delta = Math.random() < 0.5 ? -1 : 1
      cell.availability = clamp(cell.availability + delta, 1, 13)
    }
  }

  if (state.seeding) {
    state.seedingTicks += 1
    state.uploadRateMBps = clamp(state.uploadRateMBps + (Math.random() - 0.5) * 0.45, 0.2, 4.8)
    if (state.seedingTicks >= SEEDING_HOLD_TICKS) {
      const fresh = createSyntheticTransfer()
      state.cells = fresh.cells
      state.seeding = false
      state.seedingTicks = 0
      state.downloadRateMBps = fresh.downloadRateMBps
      state.uploadRateMBps = fresh.uploadRateMBps
      state.label = fresh.label
    }
    return
  }

  const wantedIncomplete = state.cells.filter(cell => cell.wanted && cell.completed < PIECES_PER_CELL)
  if (wantedIncomplete.length === 0) {
    state.seeding = true
    state.seedingTicks = 0
    state.downloadRateMBps = 0
    return
  }

  let availableIncomplete = wantedIncomplete.filter(cell => cell.availability > 0)
  if (availableIncomplete.length === 0) {
    // Let a peer arrive with the stalled rare pieces so the simulation finishes cleanly.
    const rescue = wantedIncomplete[randomInt(0, wantedIncomplete.length - 1)]
    rescue.availability = randomInt(1, 3)
    availableIncomplete = [rescue]
  }

  // Prefer continuing partially completed cells (realistic piece pipelining), plus rarest-first picks.
  const partial = availableIncomplete.filter(cell => cell.completed > 0)
  const sortedByRarity = [...availableIncomplete].sort((a, b) => a.availability - b.availability + (Math.random() - 0.5) * 2.5)
  const pipelineCount = Math.min(randomInt(5, 10), availableIncomplete.length)
  const chosen = new Set<SyntheticCell>()

  while (chosen.size < pipelineCount) {
    const pickPartial = partial.length > 0 && Math.random() < 0.62
    const pool = pickPartial ? partial : sortedByRarity
    const maxIndex = pickPartial ? pool.length - 1 : Math.min(pool.length - 1, 24)
    chosen.add(pool[randomInt(0, maxIndex)])
  }

  for (const cell of chosen) {
    const remaining = PIECES_PER_CELL - cell.completed
    cell.completed += Math.min(remaining, Math.random() < 0.35 ? 2 : 1)
  }

  state.downloadRateMBps = clamp(state.downloadRateMBps + (Math.random() - 0.5) * 1.4, 1.4, 14.5)
  state.uploadRateMBps = clamp(state.uploadRateMBps + (Math.random() - 0.5) * 0.35, 0.15, 3.2)

  const stillRemaining = state.cells.some(cell => cell.wanted && cell.completed < PIECES_PER_CELL)
  if (!stillRemaining) {
    state.seeding = true
    state.seedingTicks = 0
    state.downloadRateMBps = 0
  }
}

interface TransferStats {
  completedPieces: number
  wantedPieces: number
  unavailablePieces: number
  unwantedFraction: number
  completedFraction: number
  wantedRemainingFraction: number
  unavailableFraction: number
  percentWanted: number
}

function computeStats (state: SyntheticTransfer): TransferStats {
  let completedPieces = 0
  let wantedPieces = 0
  let unavailablePieces = 0
  let unwantedPieces = 0

  for (const cell of state.cells) {
    completedPieces += cell.completed
    if (cell.wanted) {
      wantedPieces += PIECES_PER_CELL
      if (cell.availability === 0) {
        unavailablePieces += PIECES_PER_CELL - cell.completed
      }
    } else {
      unwantedPieces += PIECES_PER_CELL
    }
  }

  const unwantedFraction = unwantedPieces / TOTAL_PIECES
  const completedFraction = completedPieces / TOTAL_PIECES
  const wantedRemainingFraction = Math.max(0, (wantedPieces - completedPieces) / TOTAL_PIECES)
  const unavailableFraction = unavailablePieces / TOTAL_PIECES
  const percentWanted = wantedPieces > 0 ? Math.min(100, (completedPieces / wantedPieces) * 100) : 100

  return {
    completedPieces,
    wantedPieces,
    unavailablePieces,
    unwantedFraction,
    completedFraction,
    wantedRemainingFraction,
    unavailableFraction,
    percentWanted,
  }
}

function drawPiecesBar (canvas: HTMLCanvasElement, state: SyntheticTransfer, isDark: boolean): void {
  const width = Math.max(120, Math.floor(canvas.clientWidth || 360))
  const height = BAR_CSS_HEIGHT
  const dpr = Math.min(window.devicePixelRatio || 1, 3)

  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const stats = computeStats(state)
  const topHeight = Math.round(height * 0.4)
  const stripHeight = height - topHeight
  const trackBg = isDark ? '#2e2e33' : '#ffffff'
  const unwantedBg = isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(0, 0, 0, 0.16)'

  // Top 40%: regular progress bar (matching TransferProgressBar.swift).
  ctx.fillStyle = trackBg
  ctx.fillRect(0, 0, width, topHeight)

  if (stats.unwantedFraction > 0) {
    ctx.fillStyle = unwantedBg
    ctx.fillRect(width * (1 - stats.unwantedFraction), 0, width * stats.unwantedFraction, topHeight)
  }

  const fillGrad = ctx.createLinearGradient(0, 0, 0, topHeight)
  if (state.seeding) {
    fillGrad.addColorStop(0, isDark ? 'rgba(48, 209, 88, 0.78)' : 'rgba(36, 138, 61, 0.78)')
    fillGrad.addColorStop(1, isDark ? '#30d158' : '#248a3d')
  } else {
    fillGrad.addColorStop(0, isDark ? 'rgba(10, 132, 255, 0.78)' : 'rgba(0, 122, 255, 0.78)')
    fillGrad.addColorStop(1, isDark ? '#0a84ff' : '#007aff')
  }
  ctx.fillStyle = fillGrad
  ctx.fillRect(0, 0, width * stats.completedFraction, topHeight)

  if (!state.seeding && stats.unavailableFraction > 0) {
    const startX = width * (stats.completedFraction + stats.wantedRemainingFraction - stats.unavailableFraction)
    const redGrad = ctx.createLinearGradient(0, 0, 0, topHeight)
    redGrad.addColorStop(0, isDark ? 'rgba(255, 69, 58, 0.7)' : 'rgba(255, 59, 48, 0.68)')
    redGrad.addColorStop(1, isDark ? 'rgba(255, 69, 58, 0.96)' : 'rgba(255, 59, 48, 0.95)')
    ctx.fillStyle = redGrad
    ctx.fillRect(startX, 0, width * stats.unavailableFraction, topHeight)
  }

  // Bottom 60%: 324-segment pieces strip (Color(red: 0, green: 0.4, blue: 0.8), flashing orange on completion).
  ctx.fillStyle = trackBg
  ctx.fillRect(0, topHeight, width, stripHeight)

  const segWidth = width / CELL_COUNT
  for (let i = 0; i < CELL_COUNT; i++) {
    const cell = state.cells[i]
    if (cell.completed <= 0) continue
    const newlyCompleted = cell.completed === PIECES_PER_CELL && cell.prevCompleted !== PIECES_PER_CELL
    const amount = cell.completed / PIECES_PER_CELL
    if (newlyCompleted) {
      ctx.fillStyle = isDark ? '#ff9f0a' : '#ff9500'
    } else {
      ctx.fillStyle = isDark
        ? `rgba(10, 122, 232, ${amount})`
        : `rgba(0, 102, 204, ${amount})`
    }
    ctx.fillRect(i * segWidth, topHeight, segWidth + 0.35, stripHeight)
  }
}

function drawPiecesCube (
  canvas: HTMLCanvasElement,
  state: SyntheticTransfer,
  mode: PieceMode,
  isDark: boolean
): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  const targetPx = Math.round(CUBE_CSS_SIZE * dpr)
  if (canvas.width !== targetPx || canvas.height !== targetPx) {
    canvas.width = targetPx
    canvas.height = targetPx
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const gridLineColor = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)'
  const emptyBg = isDark ? '#000000' : '#ffffff'
  const ownedRgb = isDark ? '10, 132, 255' : '0, 122, 255'
  const availRgb = isDark ? '48, 209, 88' : '36, 138, 61'
  const highlightColor = isDark ? '#ff9f0a' : '#ff9500'

  ctx.fillStyle = gridLineColor
  ctx.fillRect(0, 0, CUBE_CSS_SIZE, CUBE_CSS_SIZE)

  for (let i = 0; i < CELL_COUNT; i++) {
    const cell = state.cells[i]
    const x = CUBE_GAP + (i % GRID_SIDE) * (CUBE_CELL_SIZE + CUBE_GAP)
    const y = CUBE_GAP + Math.floor(i / GRID_SIDE) * (CUBE_CELL_SIZE + CUBE_GAP)

    ctx.fillStyle = emptyBg
    ctx.fillRect(x, y, CUBE_CELL_SIZE, CUBE_CELL_SIZE)

    if (mode === 'availability') {
      const value = cell.completed === PIECES_PER_CELL ? -1 : cell.availability
      const old = cell.prevCompleted === PIECES_PER_CELL ? -1 : cell.prevAvailability
      const highlight = value === -1
        ? old !== -1
        : value === 0
          ? old !== 0
          : value >= 10 && old < 10
      const owned = value === -1
      const amount = highlight || owned ? 1 : Math.min(1, value / 10)
      if (amount > 0) {
        ctx.fillStyle = highlight
          ? highlightColor
          : owned
            ? `rgba(${ownedRgb}, ${amount})`
            : `rgba(${availRgb}, ${amount})`
        ctx.fillRect(x, y, CUBE_CELL_SIZE, CUBE_CELL_SIZE)
      }
    } else {
      const highlight = cell.completed === PIECES_PER_CELL
        ? cell.prevCompleted !== PIECES_PER_CELL
        : cell.completed === 0 && cell.prevCompleted !== 0
      const amount = highlight ? 1 : cell.completed / PIECES_PER_CELL
      if (amount > 0) {
        ctx.fillStyle = highlight ? highlightColor : `rgba(${ownedRgb}, ${amount})`
        ctx.fillRect(x, y, CUBE_CELL_SIZE, CUBE_CELL_SIZE)
      }
    }
  }
}

export function initPiecesDemo (): void {
  const root = document.querySelector<HTMLElement>('[data-pieces-demo]')
  if (!root) return

  const barCanvas = root.querySelector<HTMLCanvasElement>('[data-pieces-bar]')
  const cubeCanvas = root.querySelector<HTMLCanvasElement>('[data-pieces-cube]')
  const cubeBtn = root.querySelector<HTMLButtonElement>('[data-pieces-cube-btn]')
  const statusEl = root.querySelector<HTMLElement>('[data-pieces-status]')
  const rateEl = root.querySelector<HTMLElement>('[data-pieces-rate]')
  const percentEl = root.querySelector<HTMLElement>('[data-pieces-percent]')
  const summaryEl = root.querySelector<HTMLElement>('[data-pieces-summary]')
  const modeButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pieces-mode]'))
  const reseedBtn = root.querySelector<HTMLButtonElement>('[data-pieces-reseed]')
  const toggleBtn = root.querySelector<HTMLButtonElement>('[data-pieces-toggle]')

  if (!barCanvas || !cubeCanvas) return

  const darkMedia = window.matchMedia('(prefers-color-scheme: dark)')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  let state = createSyntheticTransfer()
  let mode: PieceMode = 'progress'
  let userPaused = reducedMotion.matches
  let inViewport = true
  let timerId: number | null = null

  const render = (): void => {
    const isDark = darkMedia.matches
    drawPiecesBar(barCanvas, state, isDark)
    drawPiecesCube(cubeCanvas, state, mode, isDark)

    const stats = computeStats(state)
    const stateLabel = state.seeding ? 'Seeding' : 'Downloading'
    root.dataset.state = state.seeding ? 'seeding' : 'downloading'

    if (statusEl) {
      statusEl.textContent = `${state.label} · ${stateLabel}`
    }
    if (rateEl) {
      rateEl.textContent = state.seeding
        ? `↑ ${state.uploadRateMBps.toFixed(1)} MB/s`
        : `↓ ${state.downloadRateMBps.toFixed(1)} MB/s · ↑ ${state.uploadRateMBps.toFixed(1)} MB/s`
    }
    if (percentEl) {
      percentEl.textContent = `${stats.percentWanted.toFixed(1)}%`
    }
    if (summaryEl) {
      summaryEl.textContent = mode === 'progress'
        ? `${stats.completedPieces.toLocaleString()} of ${stats.wantedPieces.toLocaleString()} wanted pieces complete (${TOTAL_PIECES.toLocaleString()} total)`
        : `${stats.unavailablePieces.toLocaleString()} pieces unavailable from server or connected peers`
    }

    for (const btn of modeButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.piecesMode === mode ? 'true' : 'false')
    }

    if (toggleBtn) {
      toggleBtn.textContent = userPaused ? 'Play' : 'Pause'
      toggleBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false')
    }
  }

  const syncTimer = (): void => {
    const shouldRun = !userPaused && inViewport
    if (shouldRun && timerId === null) {
      timerId = window.setInterval(() => {
        stepSyntheticTransfer(state)
        render()
      }, TICK_MS)
    } else if (!shouldRun && timerId !== null) {
      window.clearInterval(timerId)
      timerId = null
    }
  }

  const setMode = (next: PieceMode): void => {
    mode = next
    render()
  }

  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      const next = btn.dataset.piecesMode === 'availability' ? 'availability' : 'progress'
      setMode(next)
    })
  }

  cubeBtn?.addEventListener('click', () => {
    setMode(mode === 'progress' ? 'availability' : 'progress')
  })

  reseedBtn?.addEventListener('click', () => {
    state = createSyntheticTransfer()
    render()
  })

  toggleBtn?.addEventListener('click', () => {
    userPaused = !userPaused
    render()
    syncTimer()
  })

  darkMedia.addEventListener('change', render)

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(render)
    resizeObserver.observe(barCanvas)
  }

  if ('IntersectionObserver' in window) {
    const intersectionObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        inViewport = entry.isIntersecting
      }
      syncTimer()
    }, { threshold: 0.05 })
    intersectionObserver.observe(root)
  }

  render()
  syncTimer()
}
