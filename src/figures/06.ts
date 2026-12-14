/* Figure set for Lecture 06 — global search on a grid, potential fields, and
   the velocity window a local controller may actually use. */

import { Plot } from './kernel'
import { box, mono, sans } from './plate'
import { fieldFigure, figureClaim, numParam } from './archetypes'
import type { FigureSpec } from './types'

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
   Potential field — attraction, repulsion, and the pocket between them
--------------------------------------------------------------------------- */

const potentialField = fieldFigure({
  id: 'amr06-potential-field',
  title: 'The goal pulls, the obstacles push',
  summary:
    'A potential over a small room: a quadratic bowl around the goal and inverse-distance hills around three obstacles. The gain slider changes how far the repulsion reaches, and the frames step from a weak field to one that can trap a local controller.',
  goal: { x: 0.55, y: 0.3 },
  obstacles: [
    { x: 0.32, y: 0.55, r: 0.11 },
    { x: 0.72, y: 0.68, r: 0.12 },
    { x: 0.22, y: 0.32, r: 0.08 },
  ],
  gain: { kind: 'Slider', id: 'gain', label: 'Repulsion gain', min: 0.2, max: 3, step: 0.1, value: 1.2, unit: '×' },
  frames: [
    { caption: 'A weak repulsion: the bowl dominates and the robot cuts close to the obstacles.', t: 0, params: { gain: 0.6 } },
    { caption: 'A balanced field: the corridors between the hills are still connected to the goal.', t: 0, params: { gain: 1.6 } },
    { caption: 'A strong repulsion: the hills merge into pockets, and a gradient follower can stall short of the goal.', t: 0, params: { gain: 2.8 } },
  ],
  height: (w) => (w < 560 ? 306 : 336),
})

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
