/* Figure set for Lecture 03 — locomotion and wheeled platforms. */

import { Plot } from './kernel'
import { arrow, box, sans } from './plate'
import { barsFigure, curveFigure, figureClaim, strParam } from './archetypes'
import type { FigureSpec } from './types'

const TAU = Math.PI * 2

/* ---------------------------------------------------------------------------
   Hero — one wheel, its degrees of freedom
--------------------------------------------------------------------------- */

const WHEELS = {
  standard: {
    title: 'Standard wheel',
    dof: '2 DoF',
    line1: 'rolls forward',
    line2: 'no sideways slip',
    rollers: false,
    steer: false,
  },
  caster: {
    title: 'Caster wheel',
    dof: '2 DoF',
    line1: 'rolls forward',
    line2: 'pivots to follow',
    rollers: false,
    steer: true,
  },
  mecanum: {
    title: 'Swedish wheel',
    dof: '3 DoF',
    line1: 'rolls forward',
    line2: 'rollers allow a diagonal push',
    rollers: true,
    steer: false,
  },
  spherical: {
    title: 'Spherical wheel',
    dof: '3 DoF',
    line1: 'rolls in any direction',
    line2: 'no preferred axis',
    rollers: false,
    steer: false,
  },
} as const

const typeOf = (value: string): keyof typeof WHEELS =>
  value === 'caster' || value === 'mecanum' || value === 'spherical' ? value : 'standard'

const wheelDof: FigureSpec = {
  id: 'amr03-wheel-dof',
  title: 'What one wheel constrains',
  summary:
    'Four wheel types and the directions each one permits. A standard wheel rolls forward but cannot slide sideways; a Swedish wheel adds passive rollers; a spherical wheel has no axis at all.',
  controls: [
    {
      kind: 'Radio',
      name: 'type',
      label: 'Wheel type',
      options: [
        { value: 'standard', label: 'Standard' },
        { value: 'caster', label: 'Caster' },
        { value: 'mecanum', label: 'Swedish' },
        { value: 'spherical', label: 'Spherical' },
      ],
    },
  ],
  frames: [
    { caption: 'A standard wheel: one motor, one forward direction, no sideways slip.', t: 0, params: { type: 'standard' } },
    { caption: 'A caster adds a vertical pivot, so the wheel can trail behind the motion.', t: 0, params: { type: 'caster' } },
    { caption: 'Passive rollers at 45 degrees turn sideways push into rotation: three degrees of freedom.', t: 0, params: { type: 'mecanum' } },
  ],
  height: (w) => (w < 560 ? 290 : 300),
  draw: (g, params) => {
    const kind = typeOf(strParam(params, 'type', 'standard'))
    const wheel = WHEELS[kind]
    const top = figureClaim(g, 'A wheel is a constraint, not a circle', 'A wheel is a constraint', `${wheel.dof} · ${wheel.title}`, wheel.dof)
    const compact = g.w < 560
    const cx = g.w * (compact ? 0.3 : 0.26)
    const cy = top + (g.h - top - 26) * (compact ? 0.4 : 0.5)
    const r = Math.min(64, (g.h - top - 66) / 2, g.w * (compact ? 0.15 : 0.18))

    /* Ground line */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.beginPath()
    g.ctx.moveTo(16, cy + r)
    g.ctx.lineTo(g.w * 0.52, cy + r)
    g.ctx.stroke()
    g.ctx.restore()

    /* Wheel body */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.ink
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    g.ctx.arc(cx, cy, r, 0, TAU)
    g.ctx.stroke()
    g.ctx.restore()

    /* Hub */
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.ink
    g.ctx.beginPath()
    g.ctx.arc(cx, cy, 4, 0, TAU)
    g.ctx.fill()
    g.ctx.restore()

    /* Rollers for the Swedish wheel */
    if (wheel.rollers) {
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * TAU
        const x = cx + Math.cos(angle) * r * 0.82
        const y = cy + Math.sin(angle) * r * 0.82
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.accent
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.beginPath()
        g.ctx.arc(x, y, r * 0.1, 0, TAU)
        g.ctx.stroke()
        g.ctx.restore()
      }
    }

    /* Spherical wheel: a second ellipse reads as a sphere */
    if (kind === 'spherical') {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.tint(Plot.COLOR.ink, 0.3, 0.35)
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.ellipse(cx, cy, r, r * 0.38, 0, 0, TAU)
      g.ctx.stroke()
      g.ctx.ellipse(cx, cy, r, r * 0.72, Math.PI / 2, 0, TAU)
      g.ctx.stroke()
      g.ctx.restore()
    }

    /* Pivot for caster */
    if (wheel.steer) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.accent
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([3, 3])
      g.ctx.beginPath()
      g.ctx.arc(cx, cy - r * 0.6, 8, 0, TAU)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, 'pivot', cx, cy - r * 0.6 - 15, 'center', Plot.COLOR.accent, Plot.SIZE.tick, 500, true)
    }

    /* Direction panel to the right of the wheel */
    const dx = cx + r + (compact ? 18 : 34)
    const dy = cy - 6
    const arrowLen = compact ? 40 : 74
    arrow(g, dx, dy, dx + arrowLen, dy, Plot.COLOR.system)
    sans(g, wheel.line1, dx, dy - 12, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)

    const sideways = kind === 'mecanum' || kind === 'spherical'
    if (sideways) {
      arrow(g, dx + 37, dy + 34, dx + 37, dy + 2, Plot.COLOR.system)
      sans(g, 'sideways: allowed', dx + 2, dy + 50, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)
    } else {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.counter
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      g.ctx.moveTo(dx + 37, dy + 34)
      g.ctx.lineTo(dx + 37, dy + 2)
      g.ctx.moveTo(dx + 30, dy + 18)
      g.ctx.lineTo(dx + 44, dy + 18)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, 'sideways: blocked', dx + 2, dy + 50, 'left', Plot.COLOR.counter, Plot.SIZE.tick, 600, true)
    }

    /* Description column: a side column on wide plates, a footer line below 640px. */
    if (g.w < 640) {
      sans(g, `${wheel.title} · ${wheel.dof}`, 16, g.h - 24, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
    } else {
      const tx = g.w * 0.62
      sans(g, wheel.title, tx, cy - 20, 'left', Plot.COLOR.ink, Plot.SIZE.label, 600)
      sans(g, wheel.dof, tx, cy - 2, 'left', Plot.COLOR.signal, Plot.SIZE.tick, 700)
      sans(g, wheel.line2, tx, cy + 16, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
      box(g, tx - 6, cy + 28, Math.min(g.w - tx - 10, 200), 24, Plot.COLOR.rule)
      sans(
        g,
        sideways ? 'third direction open' : 'one direction only',
        tx,
        cy + 40,
        'left',
        sideways ? Plot.COLOR.system : Plot.COLOR.muted,
        Plot.SIZE.tick,
        600,
      )
    }
  },
}

/* ---------------------------------------------------------------------------
   Stability: the support polygon is a lever
--------------------------------------------------------------------------- */

const stability = curveFigure({
  id: 'amr03-stability',
  title: 'Stability is a lever, and height is the arm',
  summary:
    'A wheeled base tips when the lateral acceleration outruns the support polygon. Raising the centre of mass lowers the threshold in inverse proportion, and a wider track raises it. The curve is the tipping threshold, not a measured limit.',
  xLabel: 'centre-of-mass height h (m)',
  yLabel: 'lateral acceleration at tipping (m/s²)',
  xDomain: [0.05, 0.6],
  yDomain: [0, 60],
  controls: [
    { kind: 'Slider', id: 'd', label: 'Half-track d', min: 0.12, max: 0.3, step: 0.01, value: 0.18, unit: 'm' },
  ],
  series: (p) => {
    const d = typeof p.d === 'number' ? p.d : 0.18
    return [
      { label: `narrow track, d = ${d.toFixed(2)} m`, color: 'counter', fn: (h) => 9.81 * (d / Math.max(0.05, h)) },
      { label: `wide track, d = ${(d + 0.1).toFixed(2)} m`, color: 'system', fn: (h) => 9.81 * ((d + 0.1) / Math.max(0.05, h)) },
    ]
  },
  probe: (x, p) => {
    const d = typeof p.d === 'number' ? p.d : 0.18
    return `h ${x.toFixed(2)} m · tipping ${(9.81 * ((d + 0.1) / Math.max(0.05, x))).toFixed(1)} m/s²`
  },
  readout: (p) => {
    const d = typeof p.d === 'number' ? p.d : 0.18
    return { wide: `half-track ${d.toFixed(2)} m · wide ${(d + 0.1).toFixed(2)} m`, narrow: `d ${d.toFixed(2)} m` }
  },
  frames: [
    { caption: 'A narrow base: the tipping threshold is low and falls fast with height.', t: 0, params: { d: 0.12 } },
    { caption: 'Widening the track lifts the whole curve; the shape of the trade does not change.', t: 0, params: { d: 0.28 } },
  ],
  annotate: (g, p) => {
    const y = p.y(9.81)
    sans(g, '1 g', p.box.x + 6, y - 8, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
  },
})

const mechanisms = barsFigure({
  id: 'amr03-mechanisms',
  title: 'Mechanisms trade terrain for cost',
  summary:
    'A qualitative comparison of locomotion families on the axes the lecture uses: rough terrain, speed, and mechanical complexity. The scores are the reader’s summary of the deck’s discussion, not measurements.',
  unit: ' / 5',
  max: 5,
  controls: [
    {
      kind: 'Radio',
      name: 'criterion',
      label: 'Rank by',
      options: [
        { value: 'terrain', label: 'Terrain' },
        { value: 'speed', label: 'Speed' },
        { value: 'simplicity', label: 'Simplicity' },
      ],
    },
  ],
  bars: (p) => {
    const criterion = strParam(p, 'criterion', 'terrain')
    const table = {
      terrain: [
        { label: 'Wheels', value: 3, color: 'system' as const, note: 'needs a surface' },
        { label: 'Tracks', value: 5, color: 'system' as const, note: 'rough ground, turning losses' },
        { label: 'Legs', value: 4, color: 'accent' as const, note: 'discrete footholds' },
        { label: 'Rotors', value: 5, color: 'accent' as const, note: 'no contact at all' },
      ],
      speed: [
        { label: 'Wheels', value: 5, color: 'system' as const, note: 'continuous contact' },
        { label: 'Tracks', value: 3, color: 'system' as const, note: 'mass, scrubbing' },
        { label: 'Legs', value: 2, color: 'accent' as const, note: 'gait timing' },
        { label: 'Rotors', value: 4, color: 'accent' as const, note: 'direct, energy-bound' },
      ],
      simplicity: [
        { label: 'Wheels', value: 5, color: 'system' as const, note: 'one actuator per wheel' },
        { label: 'Tracks', value: 3, color: 'system' as const, note: 'two actuators, a belt' },
        { label: 'Legs', value: 1, color: 'accent' as const, note: 'many joints, gaits' },
        { label: 'Rotors', value: 2, color: 'accent' as const, note: 'flight control' },
      ],
    } as const
    return table[criterion as keyof typeof table] ?? table.terrain
  },
  readout: (p) => {
    const criterion = strParam(p, 'criterion', 'terrain')
    return { wide: `ranked by ${criterion}`, narrow: criterion }
  },
  frames: [
    { caption: 'Ranked by terrain: tracks and rotors lead, wheels need a surface.', t: 0, params: { criterion: 'terrain' } },
    { caption: 'Ranked by speed: the wheel wins back the top spot.', t: 0, params: { criterion: 'speed' } },
    { caption: 'Ranked by simplicity: legs pay for their footholds in joints and gaits.', t: 0, params: { criterion: 'simplicity' } },
  ],
})

export const figures03: ReadonlyArray<FigureSpec> = [wheelDof, stability, mechanisms]
