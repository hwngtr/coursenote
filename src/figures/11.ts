/* Figure set for Lecture 11 — swarm scenarios as local rules with global
   consequences: aggregation, dispersion, flocking, and the allocation bill. */

import { barsFigure } from './archetypes'
import { figureClaim } from './claim'
import { Plot } from './kernel'
import { box, hline, mathText, numParam, sans, strParam } from './plate'
import type { FigureSpec } from './types'

/* Deterministic noise for hand-placed geometry: no seed, no replay drift. */
const pseudo = (i: number, salt: number): number => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return v - Math.floor(v)
}

const SWARM_N = 42

/* ---------------------------------------------------------------------------
   01 — Hero: one local rule, three patterns
--------------------------------------------------------------------------- */

const swarmLayout = (kind: string): ReadonlyArray<readonly [number, number]> => {
  const points: Array<readonly [number, number]> = []
  for (let i = 0; i < SWARM_N; i += 1) {
    if (kind === 'disperse') {
      const cols = 7
      const col = i % cols
      const row = Math.floor(i / cols)
      const jx = (pseudo(i, 1) - 0.5) * 0.055
      const jy = (pseudo(i, 2) - 0.5) * 0.055
      points.push([
        0.08 + (col + 0.5) * (0.84 / cols) + jx,
        0.10 + (row + 0.5) * (0.80 / 6) + jy,
      ])
    } else if (kind === 'flock') {
      const u = (i / (SWARM_N - 1)) * 2 - 1
      const x = 0.5 + u * 0.27 + (pseudo(i, 3) - 0.5) * 0.06
      const y = 0.52 + Math.sin(u * 2.3) * 0.09 + (pseudo(i, 4) - 0.5) * 0.15
      points.push([x, y])
    } else {
      const a = i * 2.399963
      const r = Math.sqrt((i + 0.5) / SWARM_N) * 0.13
      points.push([0.5 + Math.cos(a) * r, 0.52 + Math.sin(a) * r])
    }
  }
  return points
}

const RULES: ReadonlyArray<Readonly<{ key: string; label: string; note: string }>> = [
  { key: 'attract', label: 'attraction', note: 'too far → pull' },
  { key: 'repel', label: 'repulsion', note: 'too close → push' },
  { key: 'align', label: 'alignment', note: 'mean heading' },
  { key: 'cohere', label: 'cohesion', note: 'stay near' },
]

const behaviourPlate: FigureSpec = {
  id: 'cr11-behaviours',
  frames: [
    { caption: 'Aggregation: attraction inside the radius pulls the group into one blob.', t: 0, params: { behaviour: 'aggregate', radius: 0.13 } },
    { caption: 'Dispersion: the same force with the sign flipped spreads the group to the edge of contact.', t: 0, params: { behaviour: 'disperse', radius: 0.13 } },
    { caption: 'Flocking: alignment plus cohesion holds a moving band together.', t: 0, params: { behaviour: 'flock', radius: 0.22 } },
  ],
  title: 'One local rule, three collective patterns',
  summary:
    'A swarm of 42 robots under three rules. The circle is the sensing radius of one marked robot; the number of neighbours inside it is the whole of that robot’s knowledge. Step the frames to change the rule, and drag the radius to change how much the robot sees.',
  controls: [
    {
      kind: 'Radio',
      name: 'behaviour',
      label: 'Behaviour',
      options: [
        { value: 'aggregate', label: 'Aggregate' },
        { value: 'disperse', label: 'Disperse' },
        { value: 'flock', label: 'Flock' },
      ],
    },
    { kind: 'Slider', id: 'radius', label: 'Sensing radius r', min: 0.08, max: 0.35, step: 0.01, value: 0.18, unit: '' },
  ],
  height: (w) => (w < 600 ? 430 : 342),
  draw: (g, params) => {
    const behaviour = strParam(params, 'behaviour', 'aggregate')
    const radius = numParam(params, 'radius', 0.18)
    const compact = g.w < 600
    const top = figureClaim(
      g,
      'One local rule, three collective patterns',
      'One rule, three patterns',
      `${behaviour} · ${SWARM_N} robots`,
      behaviour,
    )

    const pad = 16
    const availW = g.w - pad * 2
    const availH = g.h - top - 24
    const side = compact ? Math.min(availW, availH - 64) : Math.min(availW * 0.5, availH)
    const ox = compact ? pad + (availW - side) / 2 : pad
    const oy = top + (availH - side) / 2
    const px = (u: number): number => ox + u * side
    const py = (v: number): number => oy + v * side

    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.035, 0.03)
    g.ctx.fillRect(ox, oy, side, side)
    g.ctx.restore()
    box(g, ox, oy, side, side, Plot.COLOR.rule)

    const points = swarmLayout(behaviour)

    /* The observed robot is the one nearest the middle, so it never hides
       under the plate edge in the dispersion layout. */
    let self = 0
    let best = Infinity
    points.forEach(([u, v], index) => {
      const d = Math.hypot(u - 0.5, v - 0.52)
      if (d < best) {
        best = d
        self = index
      }
    })
    const selfPoint = points[self]!
    const reach = radius * side
    const neighbours: Array<number> = []
    points.forEach(([u, v], index) => {
      if (index === self) return
      if (Math.hypot(u - selfPoint[0], v - selfPoint[1]) <= radius) neighbours.push(index)
    })

    /* Sensing disc under the dots. */
    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.signal, 0.06, 0.05)
    g.ctx.beginPath()
    g.ctx.arc(px(selfPoint[0]), py(selfPoint[1]), reach, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.strokeStyle = Plot.COLOR.signal
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([4, 4])
    g.ctx.stroke()
    g.ctx.restore()

    /* Neighbour rings first, then the swarm, then the observed robot. */
    for (const index of neighbours) {
      const [u, v] = points[index]!
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.signal
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.arc(px(u), py(v), 7, 0, Math.PI * 2)
      g.ctx.stroke()
      g.ctx.restore()
    }

    points.forEach(([u, v], index) => {
      const seen = index === self || neighbours.includes(index)
      g.ctx.save()
      g.ctx.fillStyle = seen
        ? Plot.tint(Plot.COLOR.system, 0.75, 0.92)
        : Plot.tint(Plot.COLOR.system, 0.35, 0.35)
      g.ctx.beginPath()
      g.ctx.arc(px(u), py(v), index === self ? 5 : 3.6, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
      if (behaviour === 'flock') {
        const angle = -0.32 + 0.64 * pseudo(index, 5)
        g.ctx.save()
        g.ctx.strokeStyle = seen ? Plot.COLOR.ink : Plot.COLOR.muted
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.beginPath()
        g.ctx.moveTo(px(u) + Math.cos(angle) * 5, py(v) + Math.sin(angle) * 5)
        g.ctx.lineTo(px(u) + Math.cos(angle) * 11, py(v) + Math.sin(angle) * 11)
        g.ctx.stroke()
        g.ctx.restore()
      }
    })

    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.stage
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.beginPath()
    g.ctx.arc(px(selfPoint[0]), py(selfPoint[1]), 8, 0, Math.PI * 2)
    g.ctx.stroke()
    g.ctx.restore()

    const active = behaviour === 'aggregate'
      ? ['attract']
      : behaviour === 'disperse'
        ? ['repel']
        : ['align', 'cohere']
    const readout = `${neighbours.length} of ${SWARM_N - 1}`

    if (compact) {
      sans(
        g,
        `${readout} neighbours inside r`,
        g.w / 2,
        oy + side + 24,
        'center',
        Plot.COLOR.ink,
        Plot.SIZE.label,
        600,
      )
      sans(
        g,
        'the pattern is global; the rule is local',
        g.w / 2,
        g.h - 14,
        'center',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        500,
      )
    } else {
      const panelX = ox + side + 28
      const panelW = g.w - panelX - 16
      sans(g, 'the rule in play', panelX, oy + 12, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
      hline(g, panelX, Math.min(g.w - 16, panelX + panelW), oy + 24, Plot.COLOR.grid)

      RULES.forEach((rule, index) => {
        const y = oy + 42 + index * 26
        const live = active.includes(rule.key)
        g.ctx.save()
        g.ctx.fillStyle = live ? Plot.COLOR.system : Plot.COLOR.grid
        g.ctx.fillRect(panelX, y - 5, 3, 10)
        g.ctx.restore()
        sans(g, rule.label, panelX + 12, y, 'left', live ? Plot.COLOR.ink : Plot.COLOR.tick, Plot.SIZE.tick, live ? 700 : 500)
        sans(g, rule.note, panelX + 110, y, 'left', live ? Plot.COLOR.muted : Plot.COLOR.tick, Plot.SIZE.tick, 500)
      })

      const splitY = oy + 42 + RULES.length * 26 + 10
      hline(g, panelX, Math.min(g.w - 16, panelX + panelW), splitY, Plot.COLOR.grid)
      sans(g, 'what one robot sees', panelX, splitY + 18, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
      sans(g, readout, panelX, splitY + 52, 'left', Plot.COLOR.ink, 30, 700)
      sans(g, 'neighbours inside the circle', panelX + 4, splitY + 76, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
      mathText(
        g,
        `r = ${radius.toFixed(2)} · sensed share ${(neighbours.length / (SWARM_N - 1)).toFixed(2)}`,
        panelX,
        splitY + 102,
        'left',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        Plot.MONO,
      )
      sans(
        g,
        'the pattern is global; the rule is local',
        panelX,
        g.h - 14,
        'left',
        Plot.COLOR.tick,
        Plot.SIZE.tick,
        500,
      )
    }
  },
}

/* ---------------------------------------------------------------------------
   02 — Task allocation: output against group size, with a turnover
--------------------------------------------------------------------------- */

const policyOutput = (n: number, policy: string, overhead: number): number => {
  if (policy === 'direct') return n / (1 + 0.09 * overhead * n)
  if (policy === 'partition') return Math.pow(n, 1.22) / (1 + 0.12 * overhead * n)
  return Math.pow(n, 1.5) / (1 + 0.10 * overhead * n + 0.016 * overhead * n * n)
}

const policyLabel = (policy: string): string =>
  policy === 'direct' ? 'no allocation' : policy === 'partition' ? 'fixed partition' : 'adaptive bandit'

const allocationCurve: FigureSpec = {
  id: 'cr11-allocation',
  frames: [
    { caption: 'No allocation: every robot does everything, and the curve only saturates.', t: 0, params: { policy: 'direct', overhead: 1 } },
    { caption: 'Fixed partition: specialisation buys a steeper rise, and the curve bends without turning over.', t: 0, params: { policy: 'partition', overhead: 1 } },
    { caption: 'Adaptive allocation: the best policy in small groups eventually turns over as switching costs accumulate.', t: 0, params: { policy: 'bandit', overhead: 1 } },
  ],
  title: 'Task allocation: when does another robot stop helping?',
  summary:
    'Output against group size for three allocation policies. The dashed line is always the no-allocation baseline. The selected policy is solid, and any turnover point is computed by scanning the curve rather than read from a formula.',
  controls: [
    {
      kind: 'Radio',
      name: 'policy',
      label: 'Allocation',
      options: [
        { value: 'direct', label: 'Direct' },
        { value: 'partition', label: 'Partition' },
        { value: 'bandit', label: 'Bandit' },
      ],
    },
    { kind: 'Slider', id: 'overhead', label: 'Coordination cost', min: 0.4, max: 1.6, step: 0.05, value: 1, unit: '×' },
  ],
  height: (w) => (w < 560 ? 320 : 336),
  probe: true,
  draw: (g, params, frame) => {
    const policy = strParam(params, 'policy', 'direct')
    const overhead = numParam(params, 'overhead', 1)
    const nMax = 24

    let peakN = 2
    let peakV = policyOutput(2, policy, overhead)
    let yTop = 0
    for (let n = 2; n <= nMax; n += 1) {
      const v = policyOutput(n, policy, overhead)
      if (v > peakV) {
        peakV = v
        peakN = n
      }
      yTop = Math.max(yTop, v, policyOutput(n, 'direct', overhead))
    }
    yTop *= 1.16
    const hasPeak = policy === 'bandit' && peakN < nMax

    const top = figureClaim(
      g,
      'Another robot helps until coordination costs more than it buys',
      'Where robots stop helping',
      hasPeak ? `peak N = ${peakN} · output ${peakV.toFixed(1)}` : `no turnover · output ${policyOutput(nMax, policy, overhead).toFixed(1)}`,
      hasPeak ? `peak ${peakN}` : 'no turnover',
    )

    const p = Plot.axes(g, {
      box: { x: 54, y: top + 6, w: g.w - 104, h: g.h - top - 58 },
      x: [2, nMax],
      y: [0, yTop],
      xLabel: g.w < 400 ? '' : 'group size N',
      yLabel: 'tasks per minute',
      grid: true,
      fill: true,
      xTicks: 4,
      yTicks: 3,
    })

    const drawCurve = (fn: (n: number) => number, color: string, dashed: boolean): void => {
      g.ctx.save()
      g.ctx.strokeStyle = color
      g.ctx.lineWidth = dashed ? Plot.LINE.hair : Plot.LINE.data
      if (dashed) g.ctx.setLineDash([4, 4])
      g.ctx.beginPath()
      for (let i = 0; i <= 260; i += 1) {
        const n = 2 + ((nMax - 2) * i) / 260
        const x = p.x(n)
        const y = p.y(fn(n))
        if (i === 0) g.ctx.moveTo(x, y)
        else g.ctx.lineTo(x, y)
      }
      g.ctx.stroke()
      g.ctx.restore()
    }

    drawCurve((n) => policyOutput(n, 'direct', overhead), Plot.tint(Plot.COLOR.muted, 0.6, 0.55), true)
    drawCurve((n) => policyOutput(n, policy, overhead), Plot.COLOR.system, false)

    const x = p.x(peakN)
    const y = p.y(peakV)
    if (hasPeak) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([3, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(x, p.y(0))
      g.ctx.lineTo(x, y)
      g.ctx.stroke()
      g.ctx.restore()
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.signal
      g.ctx.beginPath()
      g.ctx.arc(x, y, 4.2, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
    }

    const compact = g.w < 560
    if (!compact) {
      const label = hasPeak ? `${policyLabel(policy)} · peak ${peakN}` : `${policyLabel(policy)} · no turnover`
      const onRight = x > p.box.x + p.box.w * 0.65
      sans(
        g,
        label,
        onRight ? p.box.x + p.box.w - 6 : x + 12,
        Math.max(top + 22, hasPeak ? y - 16 : p.y(policyOutput(nMax, policy, overhead)) - 16),
        onRight ? 'right' : 'left',
        Plot.COLOR.signal,
        Plot.SIZE.tick,
        700,
        true,
      )
    }

    if (frame.pointer.inside) {
      const n = Math.round(p.invX(frame.pointer.x))
      if (n >= 2 && n <= nMax) {
        const v = policyOutput(n, policy, overhead)
        const px = p.x(n)
        const py = p.y(v)
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.globalAlpha = 0.4
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.setLineDash([2, 4])
        g.ctx.beginPath()
        g.ctx.moveTo(px, p.y(0))
        g.ctx.lineTo(px, py)
        g.ctx.stroke()
        g.ctx.restore()
        g.ctx.save()
        g.ctx.fillStyle = Plot.COLOR.ink
        g.ctx.beginPath()
        g.ctx.arc(px, py, 3, 0, Math.PI * 2)
        g.ctx.fill()
        g.ctx.restore()
        sans(
          g,
          `N ${n} · ${v.toFixed(1)}`,
          Math.min(g.w - 12, px + 54),
          Math.max(top + 14, py - 16),
          'right',
          Plot.COLOR.ink,
          Plot.SIZE.tick,
          600,
          true,
        )
      }
    }

    mathText(
      g,
      compact ? 'output = pow(N, γ) / (1 + cN)' : 'output(N) = pow(N, γ) / (1 + cN + dN²)',
      16,
      g.h - 10,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      Plot.MONO,
    )
  },
}

/* ---------------------------------------------------------------------------
   03 — What each behaviour must know
--------------------------------------------------------------------------- */

const INFO_BASE: ReadonlyArray<Readonly<{ label: string; base: number; note: string; structure: number }>> = [
  { label: 'Aggregation', base: 96, note: 'distance to neighbours', structure: 2 },
  { label: 'Dispersion', base: 96, note: 'same force, opposite sign', structure: 2 },
  { label: 'Flocking', base: 90, note: 'three headings, no map', structure: 3 },
  { label: 'Clustering', base: 78, note: 'local object density', structure: 4 },
  { label: 'Construction', base: 66, note: 'the site is the memory', structure: 12 },
  { label: 'Foraging', base: 42, note: 'trail, landmark, or cue', structure: 20 },
  { label: 'Task allocation', base: 26, note: 'supply and demand', structure: 6 },
]

const infoBars = barsFigure({
  id: 'cr11-info-needs',
  title: 'What each behaviour must know',
  summary:
    'A rough score, from 0 to 100, of how much of each behaviour can be driven by local information alone. A larger sensing radius raises every score; a structured environment raises the behaviours that can leave a trace.',
  unit: '%',
  max: 100,
  bars: (params) => {
    const radius = numParam(params, 'radius', 0.55)
    const structured = strParam(params, 'world', 'open') === 'structured'
    const bonus = (radius - 0.25) * 40
    return INFO_BASE.map((row) => {
      const value = Math.max(4, Math.min(100, Math.round(row.base + bonus + (structured ? row.structure : 0))))
      return { label: row.label, value, color: value >= 70 ? 'system' : value >= 45 ? 'accent' : 'counter', note: row.note }
    })
  },
  controls: [
    { kind: 'Slider', id: 'radius', label: 'Sensing radius', min: 0.25, max: 0.95, step: 0.05, value: 0.55, unit: '' },
    {
      kind: 'Radio',
      name: 'world',
      label: 'Environment',
      options: [
        { value: 'open', label: 'Open field' },
        { value: 'structured', label: 'Landmarks' },
      ],
    },
  ],
  frames: [
    { caption: 'Short range: even aggregation is only partly local, and allocation is nearly blind.', t: 0, params: { radius: 0.25, world: 'open' } },
    { caption: 'A longer radius makes the distance-only behaviours almost entirely local.', t: 0, params: { radius: 0.55, world: 'open' } },
    { caption: 'Landmarks and trails help construction and foraging, but allocation still needs global supply and demand.', t: 0, params: { radius: 0.55, world: 'structured' } },
  ],
  height: (w) => (w < 560 ? 320 : 336),
  readout: (params) => {
    const radius = numParam(params, 'radius', 0.55)
    const structured = strParam(params, 'world', 'open') === 'structured'
    const bonus = (radius - 0.25) * 40
    let sum = 0
    for (const row of INFO_BASE) {
      sum += Math.max(4, Math.min(100, Math.round(row.base + bonus + (structured ? row.structure : 0))))
    }
    return { wide: `mean ${(sum / INFO_BASE.length).toFixed(0)}% local`, narrow: `${(sum / INFO_BASE.length).toFixed(0)}% local` }
  },
})

export const figures11: ReadonlyArray<FigureSpec> = [behaviourPlate, allocationCurve, infoBars]
