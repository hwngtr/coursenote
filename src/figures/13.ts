/* Figure set for Lecture 13 — modelling swarms: rate equations, the micro to
   macro passage, and the random geometric graph that a radio radius induces. */

import { figureClaim } from './claim'
import { Plot } from './kernel'
import { box, hline, mathText, numParam, sans } from './plate'
import type { FigureSpec } from './types'

const pseudo = (i: number, salt: number): number => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return v - Math.floor(v)
}

const gauss = (i: number, salt: number): number => {
  const u1 = Math.max(1e-6, pseudo(i, salt))
  const u2 = pseudo(i, salt + 1)
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

/* ---------------------------------------------------------------------------
   01 — Hero: the foraging rate equations, with a delay
--------------------------------------------------------------------------- */

type Simulation = Readonly<{
  t: ReadonlyArray<number>
  s: ReadonlyArray<number>
  m: ReadonlyArray<number>
}>

const simulateForaging = (alphaR: number, alphaP: number, tau: number): Simulation => {
  const N = 20
  const dt = 0.02
  const seconds = 80
  const steps = Math.round(seconds / dt)
  const lag = Math.max(1, Math.round(tau / dt))
  const history = Math.ceil(10 / dt) + 2
  const total = history + steps + 2
  const s = new Float64Array(total)
  const m = new Float64Array(total)
  for (let i = 0; i < history; i += 1) {
    s[i] = 0.35
    m[i] = 1
  }
  s[history] = 1
  m[history] = 1
  for (let i = history; i < total - 1; i += 1) {
    const past = s[Math.max(0, i - lag)] ?? 0.35
    const current = s[i] ?? 1
    const ds = alphaR * N * (past - current)
    s[i + 1] = clamp01(current + ds * dt)
    const pucks = m[i] ?? 1
    m[i + 1] = Math.max(0, pucks - alphaP * current * pucks * dt)
  }
  const t: Array<number> = []
  const searching: Array<number> = []
  const pucks: Array<number> = []
  for (let k = 0; k <= steps; k += 1) {
    t.push(k * dt)
    searching.push(s[history + k] ?? 0.35)
    pucks.push(m[history + k] ?? 1)
  }
  return { t, s: searching, m: pucks }
}

const ratePlate: FigureSpec = {
  id: 'cr13-rate-equations',
  frames: [
    { caption: 'A low encounter rate and a short avoidance time: the searching fraction barely ripples.', t: 0, params: { alphaR: 0.003, alphaP: 0.02, tau: 1.5 } },
    { caption: 'A long avoidance time at a higher encounter rate: the delay turns the dip into a damped oscillation.', t: 0, params: { alphaR: 0.01, alphaP: 0.02, tau: 5 } },
    { caption: 'Faster pickup: the searching curve is unchanged, but the pucks are gone before the transient ends.', t: 0, params: { alphaR: 0.01, alphaP: 0.07, tau: 5 } },
  ],
  title: 'Searching, avoiding, and the pucks that disappear',
  summary:
    'The lecture’s foraging model with two robot states and one resource. A cohort of searchers is released at t = 0; each encounter sends a robot into avoidance for τ seconds, and each puck found is removed. The sliders set the encounter rate, the pickup rate, and the avoidance time.',
  controls: [
    { kind: 'Slider', id: 'alphaR', label: 'Encounter rate αr', min: 0.001, max: 0.012, step: 0.001, value: 0.01, unit: '' },
    { kind: 'Slider', id: 'alphaP', label: 'Pickup rate αp', min: 0.005, max: 0.08, step: 0.005, value: 0.02, unit: '' },
    { kind: 'Slider', id: 'tau', label: 'Avoid time τ (s)', min: 0.5, max: 6, step: 0.5, value: 5, unit: 's' },
  ],
  height: (w) => (w < 560 ? 340 : 356),
  probe: true,
  draw: (g, params, frame) => {
    const alphaR = numParam(params, 'alphaR', 0.01)
    const alphaP = numParam(params, 'alphaP', 0.02)
    const tau = numParam(params, 'tau', 5)
    const sim = simulateForaging(alphaR, alphaP, tau)

    const tailStart = Math.floor(sim.s.length * 0.8)
    let tail = 0
    for (let i = tailStart; i < sim.s.length; i += 1) tail += sim.s[i] ?? 0
    const meanSearch = tail / Math.max(1, sim.s.length - tailStart)
    const remaining = sim.m[sim.m.length - 1] ?? 0

    const top = figureClaim(
      g,
      'Interference is a tax paid in searching time',
      'Interference taxes the search',
      `searching ${meanSearch.toFixed(2)} · pucks ${remaining.toFixed(2)}`,
      `${meanSearch.toFixed(2)} / ${remaining.toFixed(2)}`,
    )

    const p = Plot.axes(g, {
      box: { x: 54, y: top + 6, w: g.w - 104, h: g.h - top - 62 },
      x: [0, 80],
      y: [0, 1.05],
      xLabel: '',
      yLabel: g.w < 560 ? '' : 'fraction',
      grid: true,
      fill: true,
      xTicks: 4,
      yTicks: 2,
    })

    const drawSeries = (values: ReadonlyArray<number>, color: string, width: number): void => {
      g.ctx.save()
      g.ctx.strokeStyle = color
      g.ctx.lineWidth = width
      g.ctx.beginPath()
      for (let i = 0; i < values.length; i += 1) {
        const x = p.x(sim.t[i] ?? 0)
        const y = p.y(values[i] ?? 0)
        if (i === 0) g.ctx.moveTo(x, y)
        else g.ctx.lineTo(x, y)
      }
      g.ctx.stroke()
      g.ctx.restore()
    }

    /* First return of an avoiding robot: the delay made visible. */
    if (tau > 0.9) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([3, 5])
      g.ctx.beginPath()
      g.ctx.moveTo(p.x(tau), p.box.y)
      g.ctx.lineTo(p.x(tau), p.box.y + p.box.h)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, 'τ', p.x(tau) + 6, p.box.y + 12, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
    }

    drawSeries(sim.m, Plot.COLOR.counter, Plot.LINE.data)
    drawSeries(sim.s, Plot.COLOR.system, Plot.LINE.data)

    /* Inline legend in the footer, clear of both curves. */
    const legendY = g.h - 10
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    g.ctx.moveTo(16, legendY)
    g.ctx.lineTo(32, legendY)
    g.ctx.stroke()
    g.ctx.strokeStyle = Plot.COLOR.counter
    g.ctx.beginPath()
    g.ctx.moveTo(166, legendY)
    g.ctx.lineTo(182, legendY)
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'searching s(t)', 38, legendY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    sans(g, 'pucks m(t)', 188, legendY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)

    if (g.w >= 560) {
      mathText(
        g,
        'ds/dt = k(s(t−τ) − s(t)) · dm/dt = −β s m',
        g.w - 16,
        legendY,
        'right',
        Plot.COLOR.tick,
        Plot.SIZE.tick,
        Plot.MONO,
      )
    }

    if (frame.pointer.inside) {
      const t = p.invX(frame.pointer.x)
      if (t >= 0 && t <= 80) {
        const index = Math.min(sim.s.length - 1, Math.max(0, Math.round(t / 0.02)))
        const sVal = sim.s[index] ?? 0
        const mVal = sim.m[index] ?? 0
        const px = p.x(t)
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.globalAlpha = 0.4
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.setLineDash([2, 4])
        g.ctx.beginPath()
        g.ctx.moveTo(px, p.box.y)
        g.ctx.lineTo(px, p.box.y + p.box.h)
        g.ctx.stroke()
        g.ctx.restore()
        sans(
          g,
          `t ${t.toFixed(0)} · s ${sVal.toFixed(2)} · m ${mVal.toFixed(2)}`,
          Math.min(g.w - 12, px + 52),
          Math.max(top + 14, p.y(1) + 16),
          'right',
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
   02 — Micro trajectories and the macro density
--------------------------------------------------------------------------- */

type Path = ReadonlyArray<readonly [number, number]>

const trajectory = (seed: number, drift: number): Path => {
  const points: Array<readonly [number, number]> = []
  let x = 0.10
  let y = 0.20
  points.push([x, y])
  for (let k = 0; k < 150; k += 1) {
    x = clamp01(x + drift * 0.0018 + gauss(k, seed) * 0.017)
    y = clamp01(y + drift * 0.0013 + gauss(k, seed + 11) * 0.017)
    points.push([x, y])
  }
  return points
}

const mixDensity = (u: number, v: number, drift: number): number => {
  const s1 = 0.12
  const s2 = 0.09
  const x1 = 0.40 + 0.12 * drift
  const x2 = 0.68 + 0.10 * drift
  const d1 = Math.exp(-(((u - x1) * (u - x1)) / (2 * s1 * s1) + ((v - 0.56) * (v - 0.56)) / (2 * s1 * s1)))
  const d2 = Math.exp(-(((u - x2) * (u - x2)) / (2 * s2 * s2) + ((v - 0.38) * (v - 0.38)) / (2 * s2 * s2)))
  return 0.62 * d1 + 0.38 * d2
}

const microMacroPlate: FigureSpec = {
  id: 'cr13-micro-macro',
  frames: [
    { caption: 'Twenty samples: a scatter of dots that could be almost any distribution.', t: 0, params: { samples: 20, drift: 0.5 } },
    { caption: 'Two hundred: the two modes begin to separate from the sampling noise.', t: 0, params: { samples: 200, drift: 0.5 } },
    { caption: 'A thousand: the dots trace the density, while the trajectories remain individual paths.', t: 0, params: { samples: 1000, drift: 0.5 } },
  ],
  title: 'A sample is not the distribution',
  summary:
    'Left: three individual stochastic trajectories under drift and noise. Right: samples from the density those trajectories explore, with the density itself shaded underneath. Increasing the sample count smooths the picture without changing the underlying model.',
  controls: [
    { kind: 'Slider', id: 'samples', label: 'Samples', min: 20, max: 1000, step: 20, value: 200, unit: '' },
    { kind: 'Slider', id: 'drift', label: 'Drift', min: 0, max: 1, step: 0.05, value: 0.5, unit: '' },
  ],
  height: (w) => (w < 620 ? 400 : 330),
  draw: (g, params) => {
    const samples = Math.round(numParam(params, 'samples', 200))
    const drift = numParam(params, 'drift', 0.5)
    const top = figureClaim(
      g,
      'The density is the model; a sample is one realization',
      'Density is not a sample',
      `${samples} samples · drift ${drift.toFixed(2)}`,
      `${samples} dots`,
    )

    const compact = g.w < 620
    const gap = 16
    const paneW = compact ? g.w - 32 : (g.w - 32 - gap) * 0.46
    const paneH = compact ? (g.h - top - 30 - gap) * 0.46 : g.h - top - 30
    const leftX = 16
    const leftY = top + 4
    const rightX = compact ? 16 : leftX + paneW + gap
    const rightY = compact ? leftY + paneH + gap : top + 4
    const rightW = compact ? g.w - 32 : g.w - rightX - 16

    const panel = (x: number, y: number, w: number, h: number): void => {
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.03, 0.025)
      g.ctx.fillRect(x, y, w, h)
      g.ctx.restore()
      box(g, x, y, w, h, Plot.COLOR.rule)
    }

    panel(leftX, leftY, paneW, paneH)
    panel(rightX, rightY, rightW, paneH)

    sans(g, 'micro · three trajectories', leftX + 8, leftY + 12, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    sans(g, 'macro · density and samples', rightX + 8, rightY + 12, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)

    const inset = 22
    const lx = (u: number): number => leftX + inset + u * (paneW - inset * 2)
    const ly = (v: number): number => leftY + 22 + v * (paneH - 34)
    const rx = (u: number): number => rightX + inset + u * (rightW - inset * 2)
    const ry = (v: number): number => rightY + 22 + v * (paneH - 34)

    for (let seed = 1; seed <= 3; seed += 1) {
      const path = trajectory(seed * 7, drift)
      g.ctx.save()
      g.ctx.strokeStyle = seed === 1 ? Plot.COLOR.system : Plot.tint(Plot.COLOR.system, 0.55, 0.5)
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      path.forEach(([u, v], index) => {
        const x = lx(u)
        const y = ly(v)
        if (index === 0) g.ctx.moveTo(x, y)
        else g.ctx.lineTo(x, y)
      })
      g.ctx.stroke()
      g.ctx.restore()
      const last = path[path.length - 1]!
      g.ctx.save()
      g.ctx.fillStyle = seed === 1 ? Plot.COLOR.system : Plot.tint(Plot.COLOR.system, 0.55, 0.6)
      g.ctx.beginPath()
      g.ctx.arc(lx(last[0]), ly(last[1]), 2.6, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
    }

    /* Density shading: the macro object behind the dots. */
    let peak = 0
    for (let i = 0; i <= 30; i += 1) {
      for (let j = 0; j <= 20; j += 1) {
        peak = Math.max(peak, mixDensity(i / 30, j / 20, drift))
      }
    }
    for (let i = 0; i < 30; i += 1) {
      for (let j = 0; j < 20; j += 1) {
        const d = mixDensity((i + 0.5) / 30, (j + 0.5) / 20, drift) / Math.max(1e-6, peak)
        if (d < 0.03) continue
        const x0 = rx(i / 30)
        const x1 = rx((i + 1) / 30)
        const y0 = ry(j / 20)
        const y1 = ry((j + 1) / 20)
        g.ctx.save()
        g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.4, 0.04 + 0.12 * d)
        g.ctx.fillRect(Math.min(x0, x1) - 0.4, Math.min(y0, y1) - 0.4, Math.abs(x1 - x0) + 0.8, Math.abs(y1 - y0) + 0.8)
        g.ctx.restore()
      }
    }

    for (let i = 0; i < samples; i += 1) {
      const comp = pseudo(i, 31) < 0.62 ? 0 : 1
      const meanX = comp === 0 ? 0.40 + 0.12 * drift : 0.68 + 0.10 * drift
      const meanY = comp === 0 ? 0.56 : 0.38
      const sd = comp === 0 ? 0.12 : 0.09
      const u = meanX + gauss(i, 41) * sd
      const v = meanY + gauss(i, 47) * sd
      if (u < 0.01 || u > 0.99 || v < 0.01 || v > 0.99) continue
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.65, 0.55)
      g.ctx.beginPath()
      g.ctx.arc(rx(u), ry(v), 1.9, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
    }

    sans(
      g,
      compact ? 'one dot = one realization' : 'one dot = one realized robot position',
      rightX + 8,
      rightY + paneH - 10,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
      true,
    )

    if (compact) {
      sans(g, 'density, then samples', g.w - 16, rightY + paneH - 25, 'right', Plot.COLOR.tick, Plot.SIZE.tick, 500, true)
    }
  },
}

/* ---------------------------------------------------------------------------
   03 — Random geometric graph: the radio radius as an edge rule
--------------------------------------------------------------------------- */

const NODES = 46

const nodePositions: ReadonlyArray<readonly [number, number]> = Array.from(
  { length: NODES },
  (_, i) => [0.06 + pseudo(i, 21) * 0.88, 0.06 + pseudo(i, 22) * 0.88] as const,
)

type GraphParts = Readonly<{
  edges: ReadonlyArray<readonly [number, number]>
  components: ReadonlyArray<number>
  componentCount: number
  largest: number
  largestId: number
  isolated: number
  degree: number
}>

const buildGraph = (radius: number): GraphParts => {
  const adjacency: Array<Array<number>> = Array.from({ length: NODES }, () => [])
  const edges: Array<readonly [number, number]> = []
  for (let i = 0; i < NODES; i += 1) {
    for (let j = i + 1; j < NODES; j += 1) {
      const a = nodePositions[i]!
      const b = nodePositions[j]!
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) <= radius) {
        edges.push([i, j])
        adjacency[i]!.push(j)
        adjacency[j]!.push(i)
      }
    }
  }
  const components = new Array<number>(NODES).fill(-1)
  const sizes: Array<number> = []
  for (let start = 0; start < NODES; start += 1) {
    if (components[start] !== -1) continue
    const id = sizes.length
    let size = 0
    const stack = [start]
    components[start] = id
    while (stack.length > 0) {
      const node = stack.pop()!
      size += 1
      for (const next of adjacency[node]!) {
        if (components[next] === -1) {
          components[next] = id
          stack.push(next)
        }
      }
    }
    sizes.push(size)
  }
  let largest = 0
  let largestId = 0
  sizes.forEach((size, id) => {
    if (size > largest) {
      largest = size
      largestId = id
    }
  })
  let isolated = 0
  for (const size of sizes) if (size === 1) isolated += 1
  return {
    edges,
    components,
    componentCount: sizes.length,
    largest,
    largestId,
    isolated,
    degree: (2 * edges.length) / NODES,
  }
}

const randomGraphPlate: FigureSpec = {
  id: 'cr13-rgg',
  frames: [
    { caption: 'A short radius: links are local, the graph is in pieces, and isolated robots cannot cooperate.', t: 0, params: { radius: 0.09 } },
    { caption: 'A middle radius: one component spans the plate while many robots stay peripheral.', t: 0, params: { radius: 0.15 } },
    { caption: 'A long radius: almost everything is connected, and the edge count is no longer local.', t: 0, params: { radius: 0.24 } },
  ],
  title: 'A radio radius turns points into a network',
  summary:
    'Forty-six robots placed uniformly in a square, linked when their distance is at most r. The plate reports connected components, isolated robots, and average degree, which are the three quantities the lecture asks of a random geometric graph.',
  controls: [
    { kind: 'Slider', id: 'radius', label: 'Radio radius r', min: 0.06, max: 0.3, step: 0.01, value: 0.15, unit: '' },
  ],
  height: (w) => (w < 620 ? 420 : 386),
  draw: (g, params) => {
    const radius = numParam(params, 'radius', 0.15)
    const graph = buildGraph(radius)
    const top = figureClaim(
      g,
      'Connectivity is a phase transition, not a setting',
      'Connectivity is a transition',
      `components ${graph.componentCount} · isolated ${graph.isolated} · degree ${graph.degree.toFixed(1)}`,
      `${graph.isolated} isolated`,
    )

    const compact = g.w < 620
    const pad = compact ? 18 : 34
    const side = Math.min(g.w - pad * 2, (g.h - top - 64) * 0.96)
    const ox = (g.w - side) / 2
    const oy = top + 8
    const px = (u: number): number => ox + u * side
    const py = (v: number): number => oy + v * side

    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.03, 0.02)
    g.ctx.fillRect(ox, oy, side, side)
    g.ctx.restore()
    box(g, ox, oy, side, side, Plot.COLOR.rule)

    /* One disc, drawn before the edges, shows what the radius means. */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.tint(Plot.COLOR.signal, 0.5, 0.5)
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([4, 4])
    g.ctx.beginPath()
    g.ctx.arc(px(nodePositions[0]![0]), py(nodePositions[0]![1]), radius * side, 0, Math.PI * 2)
    g.ctx.stroke()
    g.ctx.restore()

    for (const [a, b] of graph.edges) {
      const na = nodePositions[a]!
      const nb = nodePositions[b]!
      const inLargest = graph.components[a] === graph.largestId
      g.ctx.save()
      g.ctx.strokeStyle = inLargest
        ? Plot.tint(Plot.COLOR.system, 0.5, 0.34)
        : Plot.tint(Plot.COLOR.muted, 0.4, 0.22)
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(px(na[0]), py(na[1]))
      g.ctx.lineTo(px(nb[0]), py(nb[1]))
      g.ctx.stroke()
      g.ctx.restore()
    }

    nodePositions.forEach((pos, index) => {
      const id = graph.components[index] ?? -1
      const inLargest = id === graph.largestId
      const compSize = graph.components.filter((c) => c === id).length
      g.ctx.save()
      g.ctx.fillStyle = compSize === 1
        ? Plot.COLOR.counter
        : inLargest
          ? Plot.COLOR.system
          : Plot.COLOR.reference
      g.ctx.beginPath()
      g.ctx.arc(px(pos[0]), py(pos[1]), compSize === 1 ? 4.4 : 3.4, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
    })

    sans(
      g,
      `${graph.largest} in the largest component`,
      ox,
      oy + side + 16,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
    )
    sans(
      g,
      'one radio range',
      ox + side,
      oy + side + 31,
      'right',
      Plot.COLOR.tick,
      Plot.SIZE.tick,
      500,
    )
    hline(g, 16, g.w - 16, g.h - 18, Plot.COLOR.grid)
    mathText(
      g,
      `r = ${radius.toFixed(2)} · edges ${graph.edges.length}`,
      16,
      g.h - 7,
      'left',
      Plot.COLOR.tick,
      Plot.SIZE.tick,
      Plot.MONO,
    )
  },
}

export const figures13: ReadonlyArray<FigureSpec> = [ratePlate, microMacroPlate, randomGraphPlate]
