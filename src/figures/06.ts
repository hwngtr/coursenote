/* Figure set for Lecture 06 — global search on a grid, potential fields, and
   the velocity window a local controller may actually use. */

import { Plot } from './kernel'
import { box, mathText, mono, sans } from './plate'
import { figureClaim, numParam } from './archetypes'
import type { FigureCanvas, FigureSpec } from './types'

const TAU = Math.PI * 2

/* ---------------------------------------------------------------------------
   Hero — breadth-first wavefront on an occupancy grid
--------------------------------------------------------------------------- */

const COLS = 15
const ROWS = 9
const START: readonly [number, number] = [1, 7]
const GOAL: readonly [number, number] = [13, 1]

const WALL_CELLS: ReadonlyArray<readonly [number, number]> = [
  [5, 0], [5, 1], [5, 2], [5, 3], [5, 4],
  [5, 5], [6, 5], [7, 5], [8, 5], [9, 5],
  [11, 2], [11, 3], [10, 2],
  [2, 6], [3, 6],
  [12, 6], [13, 6],
]

const cellKey = (c: number, r: number): string => `${c}:${r}`

const wallSet = new Set(WALL_CELLS.map(([c, r]) => cellKey(c, r)))

const wavefront: FigureSpec = {
  id: 'amr06-wavefront',
  title: 'A distance field grown from the goal',
  summary:
    'Breadth-first expansion on an occupancy grid, started at the goal and stopped when the start is reached. Each free cell receives its shortest grid distance to the goal; the path is then extracted by walking downhill. The slider controls how many layers are visible.',
  controls: [
    { kind: 'Slider', id: 'layers', label: 'Expansion layers', min: 1, max: 48, step: 1, value: 18, unit: 'layers' },
  ],
  frames: [
    { caption: 'The first layers: the wave has left the goal and labels only its immediate neighbours.', t: 0, params: { layers: 4 } },
    { caption: 'The front has crossed the room but has not reached the start; every labelled cell knows its distance.', t: 0, params: { layers: 11 } },
    { caption: 'The start is labelled, so the downhill walk gives a shortest grid path back to the goal.', t: 0, params: { layers: 40 } },
  ],
  height: (w) => (w < 560 ? 316 : 344),
  probe: true,
  draw: (g, params, frame) => {
    const layers = Math.round(numParam(params, 'layers', 18))
    const at = (c: number, r: number): number => r * COLS + c
    const distances: Array<number> = new Array(COLS * ROWS).fill(-1)
    const queue: Array<readonly [number, number]> = [GOAL]
    distances[at(GOAL[0], GOAL[1])] = 0
    const steps: ReadonlyArray<readonly [number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]]

    for (let head = 0; head < queue.length; head += 1) {
      const [c, r] = queue[head]!
      const d = distances[at(c, r)]!
      for (const [dc, dr] of steps) {
        const nc = c + dc
        const nr = r + dr
        if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue
        const index = at(nc, nr)
        if (wallSet.has(cellKey(nc, nr)) || distances[index]! >= 0) continue
        distances[index] = d + 1
        queue.push([nc, nr])
      }
    }

    let maxD = 0
    distances.forEach((d) => {
      if (d > maxD) maxD = d
    })
    const startD = distances[at(START[0], START[1])]!
    const shown = Math.min(layers, maxD)
    const top = figureClaim(
      g,
      'Breadth-first expansion turns distance into a label',
      'Distance as a label',
      `${shown} layers · d(start) ${startD < 0 ? '—' : startD}`,
      `${shown} layers`,
    )

    const cw = Math.min((g.w - 32) / COLS, (g.h - top - 38) / ROWS)
    const ox = (g.w - cw * COLS) / 2
    const oy = top + 6 + ((g.h - top - 38) - cw * ROWS) / 2

    if (g.w >= 840) {
      sans(g, 'lower = closer to goal', 16, top + 24, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
      sans(g, 'cell value = steps to goal', 16, top + 42, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
      sans(g, '15 × 9 grid', g.w - 16, top + 24, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
      sans(g, '4-neighbour BFS', g.w - 16, top + 42, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    }

    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const x = ox + c * cw
        const y = oy + r * cw
        const d = distances[at(c, r)]!
        const wall = wallSet.has(cellKey(c, r))
        if (wall) {
          g.ctx.save()
          g.ctx.fillStyle = Plot.tint(Plot.COLOR.ink, 0.5, 0.62)
          g.ctx.fillRect(x + 0.5, y + 0.5, cw - 1, cw - 1)
          g.ctx.restore()
        } else {
          if (d >= 0 && d <= shown) {
            const shade = 1 - d / Math.max(1, maxD)
            g.ctx.save()
            g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.4, 0.05 + shade * 0.16)
            g.ctx.fillRect(x + 0.5, y + 0.5, cw - 1, cw - 1)
            g.ctx.restore()
          }
          g.ctx.save()
          g.ctx.strokeStyle = Plot.tint(Plot.COLOR.reference, 0.3, 0.4)
          g.ctx.lineWidth = Plot.LINE.hair
          g.ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, cw - 1)
          g.ctx.restore()
        }
        if (d === shown && !wall) {
          g.ctx.save()
          g.ctx.strokeStyle = Plot.COLOR.accent
          g.ctx.lineWidth = Plot.LINE.guide
          g.ctx.strokeRect(x + 1.5, y + 1.5, cw - 3, cw - 3)
          g.ctx.restore()
        }
      }
    }

    /* Downhill path, drawn only once the start has a label. Numbers are laid
       on top afterwards so the route does not erase the distance field. */
    const pathKeys = new Set<string>()
    if (startD >= 0 && shown >= startD) {
      let c = START[0]
      let r = START[1]
      const path: Array<readonly [number, number]> = [[c, r]]
      let guard = 0
      while ((c !== GOAL[0] || r !== GOAL[1]) && guard < COLS * ROWS) {
        const current = distances[at(c, r)]!
        let next: readonly [number, number] | null = null
        for (const [dc, dr] of steps) {
          const nc = c + dc
          const nr = r + dr
          if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue
          if (distances[at(nc, nr)] === current - 1) {
            next = [nc, nr]
            break
          }
        }
        if (next === null) break
        c = next[0]
        r = next[1]
        path.push(next)
        guard += 1
      }
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.system
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      path.forEach(([pc, pr], index) => {
        const x = ox + pc * cw + cw / 2
        const y = oy + pr * cw + cw / 2
        if (index === 0) g.ctx.moveTo(x, y)
        else g.ctx.lineTo(x, y)
      })
      g.ctx.stroke()
      g.ctx.restore()
      path.forEach(([pc, pr]) => pathKeys.add(cellKey(pc, pr)))
    }

    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const d = distances[at(c, r)]!
        if (wallSet.has(cellKey(c, r)) || d < 0 || d > shown || cw < 17) continue
        if (pathKeys.has(cellKey(c, r))) continue
        mono(
          g,
          `${d}`,
          ox + c * cw + cw / 2,
          oy + r * cw + cw / 2,
          'center',
          Plot.COLOR.ink,
          Math.min(10, cw * 0.4),
          pathKeys.has(cellKey(c, r)),
        )
      }
    }

    /* Endpoint markers and a legend that stays clear of the cell labels. */
    const goalX = ox + GOAL[0] * cw + cw / 2
    const goalY = oy + GOAL[1] * cw + cw / 2
    const startX = ox + START[0] * cw + cw / 2
    const startY = oy + START[1] * cw + cw / 2
    for (const [x, y] of [[goalX, goalY], [startX, startY]] as ReadonlyArray<readonly [number, number]>) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.lineWidth = Plot.LINE.guide
      g.ctx.beginPath()
      g.ctx.arc(x, y, Math.max(4, cw * 0.22), 0, TAU)
      g.ctx.stroke()
      g.ctx.restore()
    }
    const legendY = g.h - 10
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.ink
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.beginPath()
    g.ctx.arc(18, legendY, 5, 0, TAU)
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'start', 28, legendY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.signal
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.beginPath()
    g.ctx.arc(86, legendY, 5, 0, TAU)
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'goal', 96, legendY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
    sans(g, g.w < 440 ? 'outlined = frontier' : 'outlined cell = frontier', g.w - 14, legendY, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)

    /* Probe: what one cell actually stores. */
    if (frame.pointer.inside) {
      const c = Math.floor((frame.pointer.x - ox) / cw)
      const r = Math.floor((frame.pointer.y - oy) / cw)
      if (c >= 0 && r >= 0 && c < COLS && r < ROWS) {
        const x = ox + c * cw
        const y = oy + r * cw
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.lineWidth = Plot.LINE.guide
        g.ctx.strokeRect(x + 1, y + 1, cw - 2, cw - 2)
        g.ctx.restore()
        const d = distances[at(c, r)]!
        const label = wallSet.has(cellKey(c, r))
          ? `cell ${c},${r} · wall`
          : d < 0
            ? `cell ${c},${r} · unreached`
            : `cell ${c},${r} · d ${d}`
        const right = frame.pointer.x > g.w * 0.62
        sans(
          g,
          label,
          right ? x - 8 : x + cw + 8,
          Math.max(top + 10, y - 8),
          right ? 'right' : 'left',
          Plot.COLOR.ink,
          Plot.SIZE.tick,
          600,
          true,
        )
      }
    }
  },
}

/* ---------------------------------------------------------------------------
   Potential field — the goal pulls, the obstacles push, and the pocket

   The field is the lecture's: U = ½ k_a d² + U_rep, with
   U_rep = ½ k_r (1/ρ − 1/ρ₀)² for ρ ≤ ρ₀ and 0 outside. A gradient follower
   walks along F = −∇U from a fixed start. The map shows the room and the
   trail; the chart plots U along that path, so a local minimum is a valley
   floor above zero. Slider ranges are swept in tools/bounds-sweep.mjs.
--------------------------------------------------------------------------- */

const FIELD_ROOM = 10
const FIELD_GOAL = { x: 4.8, y: 2.6 }
const FIELD_OBS = [
  { x: 5.2, y: 5.2, r: 1.3 },
  { x: 2.3, y: 5.6, r: 1.0 },
  { x: 8.1, y: 4.2, r: 0.9 },
] as const
const FIELD_START = { x: 5.9, y: 8.4 }
const FIELD_KA = 1
const FIELD_VMAX = 2.5
const FIELD_DT = 0.01
const FIELD_WIDE_MIN = 640

type FieldPoint = Readonly<{ x: number; y: number }>
type FieldSample = Readonly<{ fx: number; fy: number; minRho: number }>

const fieldAt = (x: number, y: number, kr: number, rho0: number): FieldSample | null => {
  let fx = FIELD_KA * (FIELD_GOAL.x - x)
  let fy = FIELD_KA * (FIELD_GOAL.y - y)
  let minRho = Infinity
  for (const ob of FIELD_OBS) {
    const dx = x - ob.x
    const dy = y - ob.y
    const d = Math.hypot(dx, dy)
    const rho = d - ob.r
    if (rho < minRho) minRho = rho
    if (rho <= 0.03) return null
    if (rho < rho0) {
      const m = (kr * (1 / rho - 1 / rho0)) / (rho * rho)
      fx += (m * dx) / d
      fy += (m * dy) / d
    }
  }
  return { fx, fy, minRho }
}

const potentialAt = (x: number, y: number, kr: number, rho0: number): number => {
  let u = 0.5 * FIELD_KA * ((x - FIELD_GOAL.x) ** 2 + (y - FIELD_GOAL.y) ** 2)
  for (const ob of FIELD_OBS) {
    const rho = Math.hypot(x - ob.x, y - ob.y) - ob.r
    if (rho <= 0.02) return Infinity
    if (rho < rho0) {
      const t = 1 / rho - 1 / rho0
      u += 0.5 * kr * t * t
    }
  }
  return u
}

type FollowerRun = Readonly<{
  path: ReadonlyArray<Readonly<{ x: number; y: number; s: number; u: number }>>
  trail: ReadonlyArray<FieldPoint>
  end: FieldPoint
  outcome: 'goal' | 'trap' | 'contact' | 'wall' | 'timeout'
  minClear: number
  s: number
  endDist: number
  endForce: number
  endU: number
}>

const followField = (kr: number, rho0: number): FollowerRun => {
  let x = FIELD_START.x
  let y = FIELD_START.y
  const path: Array<{ x: number; y: number; s: number; u: number }> = [
    { x, y, s: 0, u: potentialAt(x, y, kr, rho0) },
  ]
  const trail: Array<FieldPoint> = [{ x, y }]
  let minClear = Infinity
  let outcome: FollowerRun['outcome'] = 'timeout'
  let s = 0
  for (let i = 0; i < 6000; i += 1) {
    const f = fieldAt(x, y, kr, rho0)
    if (!f) {
      outcome = 'contact'
      break
    }
    if (f.minRho < minClear) minClear = f.minRho
    const m = Math.hypot(f.fx, f.fy)
    if (Math.hypot(FIELD_GOAL.x - x, FIELD_GOAL.y - y) < 0.3) {
      outcome = 'goal'
      break
    }
    if (m < 0.015) {
      outcome = 'trap'
      break
    }
    const sp = Math.min(FIELD_VMAX, m)
    const nx = x + (FIELD_DT * f.fx * sp) / m
    const ny = y + (FIELD_DT * f.fy * sp) / m
    if (nx < 0 || nx > FIELD_ROOM || ny < 0 || ny > FIELD_ROOM) {
      outcome = 'wall'
      break
    }
    s += Math.hypot(nx - x, ny - y)
    x = nx
    y = ny
    path.push({ x, y, s, u: potentialAt(x, y, kr, rho0) })
    const last = trail[trail.length - 1]!
    if (Math.hypot(x - last.x, y - last.y) >= 0.06) trail.push({ x, y })
  }
  trail.push({ x, y })
  const endF = fieldAt(x, y, kr, rho0)
  return {
    path,
    trail,
    end: { x, y },
    outcome,
    minClear,
    s,
    endDist: Math.hypot(FIELD_GOAL.x - x, FIELD_GOAL.y - y),
    endForce: endF ? Math.hypot(endF.fx, endF.fy) : 0,
    endU: potentialAt(x, y, kr, rho0),
  }
}

const drawFieldMap = (
  g: FigureCanvas,
  run: FollowerRun,
  bx: number,
  by: number,
  size: number,
  rho0: number,
): void => {
  const ctx = g.ctx
  const X = (mx: number): number => bx + (mx / FIELD_ROOM) * size
  const Y = (my: number): number => by + (my / FIELD_ROOM) * size
  const unit = size / FIELD_ROOM

  /* Influence rings and the follower trail stay inside the room box. */
  ctx.save()
  ctx.beginPath()
  ctx.rect(bx, by, size, size)
  ctx.clip()
  ctx.strokeStyle = Plot.tint(Plot.COLOR.counter, 0.3, 0.34)
  ctx.lineWidth = Plot.LINE.hair
  ctx.setLineDash([3, 4])
  for (const ob of FIELD_OBS) {
    ctx.beginPath()
    ctx.arc(X(ob.x), Y(ob.y), (ob.r + rho0) * unit, 0, TAU)
    ctx.stroke()
  }
  ctx.setLineDash([])
  ctx.strokeStyle = Plot.tint(Plot.COLOR.ink, 0.6, 0.92)
  ctx.lineWidth = Plot.LINE.data
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  run.trail.forEach((p, i) => {
    if (i === 0) ctx.moveTo(X(p.x), Y(p.y))
    else ctx.lineTo(X(p.x), Y(p.y))
  })
  ctx.stroke()
  ctx.restore()

  for (const ob of FIELD_OBS) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(X(ob.x), Y(ob.y), ob.r * unit, 0, TAU)
    ctx.fillStyle = Plot.tint(Plot.COLOR.counter, 0.25, 0.14)
    ctx.fill()
    ctx.strokeStyle = Plot.tint(Plot.COLOR.counter, 0.5, 0.7)
    ctx.lineWidth = 1.25
    ctx.stroke()
    ctx.restore()
  }

  box(g, bx, by, size, size, Plot.COLOR.rule)

  /* Goal: ring and dot. */
  const gx = X(FIELD_GOAL.x)
  const gy = Y(FIELD_GOAL.y)
  ctx.save()
  ctx.strokeStyle = Plot.COLOR.system
  ctx.lineWidth = Plot.LINE.data
  ctx.beginPath()
  ctx.arc(gx, gy, 6.5, 0, TAU)
  ctx.stroke()
  ctx.fillStyle = Plot.COLOR.system
  ctx.beginPath()
  ctx.arc(gx, gy, 2.2, 0, TAU)
  ctx.fill()
  ctx.restore()
  const goalW = Plot.measure(ctx, 'goal', Plot.SIZE.tick, 600)
  sans(
    g,
    'goal',
    Math.min(bx + size - goalW - 4, gx + 11),
    Math.max(by + 12, gy - 12),
    'left',
    Plot.COLOR.accent,
    Plot.SIZE.tick,
    600,
    true,
  )

  /* Start pose: hollow circle. */
  const sx = X(FIELD_START.x)
  const sy = Y(FIELD_START.y)
  ctx.save()
  ctx.strokeStyle = Plot.COLOR.muted
  ctx.lineWidth = Plot.LINE.guide
  ctx.beginPath()
  ctx.arc(sx, sy, 5, 0, TAU)
  ctx.stroke()
  ctx.restore()
  const startW = Plot.measure(ctx, 'start', Plot.SIZE.tick, 500)
  sans(
    g,
    'start',
    Math.min(bx + size - startW - 4, sx + 9),
    Math.min(by + size - 10, sy + 15),
    'left',
    Plot.COLOR.muted,
    Plot.SIZE.tick,
    500,
    true,
  )

  /* Rest pose: uniform circle at the goal, hollow dashed ring in a pocket. */
  const ex = X(run.end.x)
  const ey = Y(run.end.y)
  if (run.outcome === 'goal') {
    ctx.save()
    ctx.fillStyle = Plot.COLOR.ink
    ctx.beginPath()
    ctx.arc(ex, ey, 5, 0, TAU)
    ctx.fill()
    ctx.restore()
  } else if (run.outcome === 'trap') {
    ctx.save()
    ctx.strokeStyle = Plot.COLOR.ink
    ctx.lineWidth = 1.7
    ctx.setLineDash([3.5, 3])
    ctx.beginPath()
    ctx.arc(ex, ey, 9.5, 0, TAU)
    ctx.stroke()
    ctx.restore()
    const w = Plot.measure(ctx, 'stalled', Plot.SIZE.tick, 600)
    const lx = Math.min(bx + size - w / 2 - 4, Math.max(bx + w / 2 + 4, ex + 8))
    const ly = Math.min(by + size - 8, ey + 24)
    sans(g, 'stalled', lx, ly, 'center', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
  }
}

const drawFieldProfile = (
  g: FigureCanvas,
  run: FollowerRun,
  L: number,
  R: number,
  T: number,
  B: number,
): void => {
  const ctx = g.ctx
  const xMax = 8
  const yMax = 20
  const X = (s: number): number => L + (Math.min(s, xMax) / xMax) * (R - L)
  const Y = (u: number): number => B - (Math.max(0, Math.min(yMax, u)) / yMax) * (B - T)
  const tall = B - T >= 160
  const yTicks = tall ? [0, 5, 10, 15, 20] : [0, 10, 20]

  ctx.save()
  ctx.strokeStyle = Plot.COLOR.grid
  ctx.lineWidth = Plot.LINE.contour
  for (const u of yTicks) {
    if (u === 0) continue
    const py = Math.round(Y(u)) + 0.5
    ctx.beginPath()
    ctx.moveTo(L + 1, py)
    ctx.lineTo(R, py)
    ctx.stroke()
  }
  for (const s of [2, 4, 6]) {
    const px = Math.round(X(s)) + 0.5
    ctx.beginPath()
    ctx.moveTo(px, T - 4)
    ctx.lineTo(px, B)
    ctx.stroke()
  }
  ctx.restore()

  ctx.save()
  ctx.strokeStyle = Plot.COLOR.rule
  ctx.lineWidth = Plot.LINE.hair
  ctx.beginPath()
  ctx.moveTo(Math.round(L) + 0.5, T - 8)
  ctx.lineTo(Math.round(L) + 0.5, Math.round(B) + 0.5)
  ctx.lineTo(R, Math.round(B) + 0.5)
  ctx.stroke()
  ctx.restore()

  for (const u of yTicks) {
    sans(g, String(u), L - 8, Y(u), 'right', Plot.COLOR.tick, Plot.SIZE.tick, 500)
  }
  for (const s of [0, 2, 4, 6, 8]) {
    sans(g, String(s), X(s), B + 14, 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500)
  }
  sans(g, 'U(q)', L, T - 20, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600)
  sans(g, 'distance along the path (m)', R, B + 31, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500)

  /* Potential along the follower's path, clipped to the plot box. */
  ctx.save()
  ctx.beginPath()
  ctx.rect(L + 0.5, T - 6, R - L - 0.5, B - T + 8)
  ctx.clip()
  ctx.strokeStyle = Plot.COLOR.system
  ctx.lineWidth = Plot.LINE.data
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  run.path.forEach((p, i) => {
    const px = X(p.s)
    const py = Y(Number.isFinite(p.u) ? p.u : yMax)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.stroke()
  ctx.restore()

  /* Rest point and, for a pocket, the floor it bottoms out on. */
  const ex = X(run.s)
  const ey = Y(run.endU)
  if (run.outcome === 'trap') {
    ctx.save()
    ctx.strokeStyle = Plot.tint(Plot.COLOR.counter, 0.5, 0.66)
    ctx.lineWidth = Plot.LINE.hair
    ctx.setLineDash([3, 4])
    ctx.beginPath()
    ctx.moveTo(L + 1, ey)
    ctx.lineTo(ex, ey)
    ctx.stroke()
    ctx.restore()
  }
  ctx.save()
  ctx.fillStyle = Plot.COLOR.ink
  ctx.beginPath()
  ctx.arc(ex, ey, 4, 0, TAU)
  ctx.fill()
  ctx.restore()

  const tag =
    run.outcome === 'trap' ? `pocket floor: U = ${run.endU.toFixed(1)}, not 0` : 'U = 0 · goal reached'
  const w = Plot.measure(ctx, tag, Plot.SIZE.tick, 600)
  let tx: number
  let ty: number
  let align: 'left' | 'right'
  if (run.outcome !== 'trap' || R - L < 420) {
    /* Goal curves end at the lower right, so the top-right corner is free. */
    tx = R - 6
    ty = T + 14
    align = 'right'
  } else if (ex + 10 + w <= R - 4) {
    tx = ex + 10
    ty = Math.max(T + 10, Math.min(B - 10, ey - 15))
    align = 'left'
  } else {
    tx = Math.min(R - 4 - w, Math.max(L + 4, ex - w / 2))
    ty = Math.max(T + 10, Math.min(B - 10, ey - 26))
    align = 'left'
  }
  sans(g, tag, tx, ty, align, Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
}

const drawFieldEquations = (g: FigureCanvas, x: number, y: number): void => {
  mathText(g, 'U_att = ½ k_a d^2', x, y, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO)
  mathText(g, 'U_rep = ½ k_r (1/ρ − 1/ρ_0)^2', x, y + 16, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO)
  mathText(g, 'active for ρ ≤ ρ_0', x, y + 32, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO)
}

const potentialField: FigureSpec = {
  id: 'amr06-potential-field',
  title: 'The goal pulls, the obstacles push',
  summary:
    'A 10 m square room with a quadratic goal bowl and three thresholded repulsive hills. A gradient follower walks downhill from the start. A chart plots the potential along its path, so a local minimum appears as a curve that flattens above zero.',
  controls: [
    { kind: 'Slider', id: 'kr', label: 'Repulsion gain', min: 0.05, max: 3, step: 0.05, value: 0.4, unit: '' },
    { kind: 'Slider', id: 'rho0', label: 'Influence radius', min: 1, max: 3.2, step: 0.1, value: 2.2, unit: ' m' },
  ],
  frames: [
    {
      caption: 'Weak repulsion: the follower cuts close to the pillar and still reaches the goal.',
      t: 0,
      params: { kr: 0.1, rho0: 2.2 },
    },
    {
      caption: 'Balanced repulsion: the follower swings wider around the pillar and reaches the goal.',
      t: 0,
      params: { kr: 0.4, rho0: 2.2 },
    },
    {
      caption: 'Strong repulsion: the hills pinch off a pocket and the follower stalls 3.7 m short of the goal.',
      t: 0,
      params: { kr: 1.4, rho0: 2.2 },
    },
  ],
  height: (w) => (w < FIELD_WIDE_MIN ? 520 : 400),
  draw: (g, params) => {
    const kr = numParam(params, 'kr', 0.4)
    const rho0 = numParam(params, 'rho0', 2.2)
    const run = followField(kr, rho0)
    const top = figureClaim(
      g,
      'The goal pulls, the obstacles push',
      'Goal pulls, obstacles push',
      `repulsion gain k_r ${kr.toFixed(2)} · influence ρ₀ ${rho0.toFixed(1)} m`,
      `k_r ${kr.toFixed(2)} · ρ₀ ${rho0.toFixed(1)} m`,
    )
    const goal = run.outcome === 'goal'
    const statusColor = goal ? Plot.COLOR.system : Plot.COLOR.ink

    if (g.w < FIELD_WIDE_MIN) {
      const bx = 16
      const by = top + 10
      const size = Math.max(120, Math.min(176, g.w - 150))
      drawFieldMap(g, run, bx, by, size, rho0)
      sans(g, '10 m', bx + size, by + size + 12, 'right', Plot.COLOR.tick, Plot.SIZE.tick, 500)

      const cx = bx + size + 14
      sans(
        g,
        goal ? 'Goal reached' : run.outcome === 'trap' ? 'Stalled' : run.outcome,
        cx,
        by + 22,
        'left',
        statusColor,
        Plot.SIZE.title,
        600,
      )
      sans(
        g,
        goal ? `path ${run.s.toFixed(1)} m` : `stops ${run.endDist.toFixed(1)} m out`,
        cx,
        by + 44,
        'left',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        500,
      )
      sans(
        g,
        goal ? `closest ${run.minClear.toFixed(2)} m` : `F = ${run.endForce.toFixed(2)}`,
        cx,
        by + 62,
        'left',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        500,
      )

      drawFieldEquations(g, bx, by + size + 26)

      const L = 54
      const R = g.w - 16
      const T = by + size + 100
      const B = g.h - 52
      drawFieldProfile(g, run, L, R, T, B)
      return
    }

    /* Wide: room and trail on the left, profile chart on the right. */
    const bx = 18
    const by = top + 14
    const size = 252
    drawFieldMap(g, run, bx, by, size, rho0)
    sans(g, '10 m', bx + size, by + size + 12, 'right', Plot.COLOR.tick, Plot.SIZE.tick, 500)
    drawFieldEquations(g, bx, by + size + 32)

    const L = 318
    const R = g.w - 26
    const T = top + 38
    const B = top + 228
    drawFieldProfile(g, run, L, R, T, B)

    sans(
      g,
      goal ? 'Goal reached' : run.outcome === 'trap' ? 'Stalled at a local minimum' : `Outcome: ${run.outcome}`,
      L,
      B + 58,
      'left',
      statusColor,
      16,
      600,
    )
    const sub = goal
      ? `path ${run.s.toFixed(1)} m · closest approach ${run.minClear.toFixed(2)} m`
      : `stops ${run.endDist.toFixed(1)} m from the goal · F = ${run.endForce.toFixed(2)}`
    sans(g, sub, L, B + 80, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    const note = 'The follower only moves downhill. A pocket is a valley floor above zero.'
    if (Plot.measure(g.ctx, note, Plot.SIZE.tick, 500) <= R - L) {
      sans(g, note, L, B + 104, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    }
  },
}

/* ---------------------------------------------------------------------------
   Dynamic window — the velocities reachable and stoppable in one step
--------------------------------------------------------------------------- */

const dynamicWindow: FigureSpec = {
  id: 'amr06-dynamic-window',
  title: 'The velocity window a local controller may use',
  summary:
    'Velocity space for a differential drive: linear speed against yaw rate. The dashed rectangle is the set reachable within one control interval; the shaded region beyond the braking limit cannot stop before the nearest obstacle. The controller samples the intersection and keeps the best point.',
  controls: [
    { kind: 'Slider', id: 'horizon', label: 'Control interval Δt', min: 0.1, max: 0.7, step: 0.05, value: 0.3, unit: 's' },
    { kind: 'Slider', id: 'clearance', label: 'Nearest obstacle ρ', min: 0.3, max: 3, step: 0.1, value: 0.8, unit: 'm' },
  ],
  frames: [
    { caption: 'A short interval: the window is narrow, so the robot may only nudge its current velocity.', t: 0, params: { horizon: 0.15, clearance: 0.3 } },
    { caption: 'A longer interval: more of velocity space is reachable, and the braking limit still cuts the fast end.', t: 0, params: { horizon: 0.35, clearance: 0.55 } },
    { caption: 'A clear corridor: the admissible boundary moves right and the window opens toward full speed.', t: 0, params: { horizon: 0.6, clearance: 0.9 } },
  ],
  height: (w) => (w < 560 ? 310 : 336),
  probe: true,
  draw: (g, params, frame) => {
    const dt = numParam(params, 'horizon', 0.3)
    const clearance = numParam(params, 'clearance', 0.8)
    const vMax = 1
    const wMax = 1.5
    const vNow = 0.45
    const wNow = 0
    const aV = 1
    const aW = 2.5
    const brake = 0.5
    const vAdm = Math.min(vMax, Math.sqrt(2 * clearance * brake))
    const top = figureClaim(
      g,
      'Reachable is not the same as admissible',
      'Reachable is not admissible',
      `Δt ${dt.toFixed(2)} s · v ≤ ${vAdm.toFixed(2)} m/s`,
      `v ≤ ${vAdm.toFixed(2)} m/s`,
    )

    const boxX = 56
    const boxY = top + 10
    const boxW = g.w - 112
    const boxH = g.h - top - 62
    const px = (v: number): number => boxX + (v / vMax) * boxW
    const py = (w: number): number => boxY + boxH / 2 - (w / wMax) * (boxH / 2)

    /* Grid and axes. */
    for (let i = 0; i <= 4; i += 1) {
      const v = (i / 4) * vMax
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.grid
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(px(v), boxY)
      g.ctx.lineTo(px(v), boxY + boxH)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, v.toFixed(2), px(v), boxY + boxH + 12, 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500)
    }
    for (let i = -2; i <= 2; i += 1) {
      const w = (i / 2) * wMax
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.grid
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(boxX, py(w))
      g.ctx.lineTo(boxX + boxW, py(w))
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, w.toFixed(2), boxX - 6, py(w), 'right', Plot.COLOR.tick, Plot.SIZE.tick, 500)
    }
    box(g, boxX, boxY, boxW, boxH, Plot.COLOR.rule)
    sans(g, 'v (m/s)', boxX + boxW / 2, g.h - 12, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
    g.ctx.save()
    g.ctx.translate(16, boxY + boxH / 2)
    g.ctx.rotate(-Math.PI / 2)
    sans(g, 'ω (rad/s)', 0, 0, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600)
    g.ctx.restore()

    /* Inadmissible region: too fast to stop before the nearest obstacle. */
    if (vAdm < vMax) {
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.counter, 0.1, 0.06)
      g.ctx.fillRect(px(vAdm), boxY, boxX + boxW - px(vAdm), boxH)
      g.ctx.strokeStyle = Plot.COLOR.counter
      g.ctx.lineWidth = Plot.LINE.guide
      g.ctx.setLineDash([5, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(px(vAdm), boxY)
      g.ctx.lineTo(px(vAdm), boxY + boxH)
      g.ctx.stroke()
      g.ctx.restore()
      const labelRight = px(vAdm) > g.w * 0.62
      sans(
        g,
        'braking limit',
        labelRight ? px(vAdm) - 6 : px(vAdm) + 6,
        boxY + 12,
        labelRight ? 'right' : 'left',
        Plot.COLOR.counter,
        Plot.SIZE.tick,
        600,
        true,
      )
    }

    /* Dynamic window. */
    const halfV = aV * dt
    const halfW = aW * dt
    const vLo = Math.max(0, vNow - halfV)
    const vHi = Math.min(vMax, vNow + halfV)
    const wLo = Math.max(-wMax, wNow - halfW)
    const wHi = Math.min(wMax, wNow + halfW)
    const wx = px(vLo)
    const wy = py(wHi)
    const ww = px(vHi) - px(vLo)
    const wh = py(wLo) - py(wHi)
    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.12, 0.08)
    g.ctx.fillRect(wx, wy, ww, wh)
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.setLineDash([4, 3])
    g.ctx.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1)
    g.ctx.restore()
    sans(g, 'dynamic window', wx + 5, Math.max(boxY + 24, wy + 11), 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)

    /* Sample the intersection and keep the best point. */
    let bestV = vLo
    let bestW = wLo
    let bestScore = -Infinity
    for (let i = 0; i <= 8; i += 1) {
      for (let j = 0; j <= 8; j += 1) {
        const v = vLo + (i / 8) * (vHi - vLo)
        const w = wLo + (j / 8) * (wHi - wLo)
        if (v > vAdm) continue
        const score = -Math.pow((v - 0.72) / 0.36, 2) - Math.pow((w - 0.35) / 0.62, 2)
        g.ctx.save()
        g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.45, 0.55)
        g.ctx.beginPath()
        g.ctx.arc(px(v), py(w), 2.2, 0, TAU)
        g.ctx.fill()
        g.ctx.restore()
        if (score > bestScore) {
          bestScore = score
          bestV = v
          bestW = w
        }
      }
    }
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.accent
    g.ctx.beginPath()
    g.ctx.arc(px(bestV), py(bestW), 5.5, 0, TAU)
    g.ctx.fill()
    g.ctx.restore()
    const bestLabelX = Math.min(g.w - 96, px(bestV) + 10)
    sans(g, 'chosen (v, ω)', bestLabelX, Math.max(boxY + 12, py(bestW) - 12), 'left', Plot.COLOR.accent, Plot.SIZE.tick, 600, true)

    /* Pointer probe: where in velocity space is the cursor? */
    if (frame.pointer.inside) {
      const v = ((frame.pointer.x - boxX) / boxW) * vMax
      const w = ((boxY + boxH / 2 - frame.pointer.y) / (boxH / 2)) * wMax
      if (v >= 0 && v <= vMax && w >= -wMax && w <= wMax) {
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.setLineDash([2, 3])
        g.ctx.beginPath()
        g.ctx.moveTo(px(v), boxY)
        g.ctx.lineTo(px(v), boxY + boxH)
        g.ctx.moveTo(boxX, py(w))
        g.ctx.lineTo(boxX + boxW, py(w))
        g.ctx.stroke()
        g.ctx.restore()
        const inside = v >= vLo && v <= vHi && w >= wLo && w <= wHi
        const labelRight = px(v) > g.w * 0.62
        sans(
          g,
          `v ${v.toFixed(2)} · ω ${w.toFixed(2)}${inside ? ' · in window' : ''}`,
          labelRight ? px(v) - 8 : px(v) + 8,
          Math.max(boxY + 10, py(w) - 10),
          labelRight ? 'right' : 'left',
          Plot.COLOR.ink,
          Plot.SIZE.tick,
          600,
          true,
        )
      }
    }
  },
}

export const figures06: ReadonlyArray<FigureSpec> = [wavefront, potentialField, dynamicWindow]
