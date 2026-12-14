/* Figure set for Lecture 15 — BEECLUST and adaptive aggregation.
   The aggregation plate is generated geometry: a radial temperature field,
   deterministic agent starts, and a cluster that tightens with the interaction
   radius. No traced slide images. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, mathText, numParam, sans, strParam } from './plate'
import { barsFigure } from './archetypes'
import type { FigureSpec } from './types'

const TAU = Math.PI * 2

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value))

const ease = (t: number): number => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}

type Phase = 'left' | 'right' | 'total'

const phaseOf = (value: string): Phase =>
  value === 'right' || value === 'total' ? value : 'left'

/* ---------------------------------------------------------------------------
   01 — Hero: aggregation in a radial temperature field
--------------------------------------------------------------------------- */

const SWARM = 15
const PEAK_U = 0.64
const PEAK_V = 0.46

const starts: ReadonlyArray<readonly [number, number]> = Array.from(
  { length: SWARM },
  (_, i) => {
    const angle = i * 2.399963
    const radius = Math.sqrt((i + 0.5) / SWARM) * 0.36
    return [0.46 + Math.cos(angle) * radius, 0.56 + Math.sin(angle) * radius * 0.9] as const
  },
)

const aggregationSpec: FigureSpec = {
  id: 'cr15-aggregation',
  frames: [
    {
      caption: 'A cool, narrow field: robots scatter, and a stopped robot is a rare landmark.',
      t: 0.22,
      params: { radius: 0.08, peak: 31 },
    },
    {
      caption: 'A warmer centre and a wider interaction radius: stopped robots recruit passers-by.',
      t: 0.64,
      params: { radius: 0.15, peak: 36 },
    },
    {
      caption: 'The cluster holds at the peak. The radius, not the gradient, sets how tight it becomes.',
      t: 1,
      params: { radius: 0.22, peak: 40 },
    },
  ],
  title: 'Warmth sets the target, waiting builds the crowd',
  summary:
    'Fifteen robots in a rectangular arena with a radial temperature peak. A robot that stops becomes a landmark; a wider interaction radius means more meetings and a tighter cluster. The temperature slider changes the field and the thermal label.',
  controls: [
    { kind: 'Slider', id: 'radius', label: 'Interaction radius r', min: 0.06, max: 0.24, step: 0.01, value: 0.15, unit: '' },
    { kind: 'Slider', id: 'peak', label: 'Peak temperature T', min: 30, max: 42, step: 0.5, value: 36, unit: ' °C' },
  ],
  height: (w) => (w < 560 ? 320 : 338),
  draw: (g, params, frame) => {
    const radius = numParam(params, 'radius', 0.15)
    const peak = numParam(params, 'peak', 36)
    const mix = ease(frame.t)
    const top = figureClaim(
      g,
      'A stopped robot is a landmark',
      'Stop, and be found',
      `T ${peak.toFixed(0)}°C · r ${radius.toFixed(2)} · ${SWARM} robots`,
      `T ${peak.toFixed(0)}°C`,
    )

    const ax = 16
    const ay = top + 6
    const aw = g.w - 32
    const ah = g.h - top - 34
    const px = (u: number): number => ax + u * aw
    const py = (v: number): number => ay + v * ah
    const peakX = px(PEAK_U)
    const peakY = py(PEAK_V)
    const warmth = clamp01((peak - 30) / 12)

    g.ctx.save()
    g.ctx.beginPath()
    g.ctx.rect(ax, ay, aw, ah)
    g.ctx.clip()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.02, 0.025)
    g.ctx.fillRect(ax, ay, aw, ah)

    /* Overlapping translucent discs give a smooth radial field without a
       gradient object, and the contour rings keep it hand-drawn. */
    const maxR = Math.min(aw, ah) * 0.58
    for (let i = 0; i < 11; i += 1) {
      const rr = maxR * (1 - i / 11)
      g.ctx.beginPath()
      g.ctx.arc(peakX, peakY, rr, 0, TAU)
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.5, 0.018 + warmth * 0.012)
      g.ctx.fill()
    }
    for (let i = 1; i <= 4; i += 1) {
      g.ctx.beginPath()
      g.ctx.arc(peakX, peakY, maxR * (i / 4.6), 0, TAU)
      g.ctx.strokeStyle = Plot.tint(Plot.COLOR.system, 0.3, 0.16)
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.stroke()
    }
    g.ctx.restore()

    box(g, ax, ay, aw, ah, Plot.COLOR.rule)

    /* Focal robot: its interaction radius is the control surface. */
    const scale = Math.min(aw, ah)
    const focalX = px(starts[0]![0] * 0.35 + PEAK_U * 0.65)
    const focalY = py(starts[0]![1] * 0.35 + PEAK_V * 0.65)
    const reach = radius * scale
    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.signal, 0.05, 0.04)
    g.ctx.beginPath()
    g.ctx.arc(focalX, focalY, reach, 0, TAU)
    g.ctx.fill()
    g.ctx.strokeStyle = Plot.COLOR.signal
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([4, 4])
    g.ctx.stroke()
    g.ctx.restore()

    const clusterR = 0.13 - 0.07 * clamp01((radius - 0.06) / 0.18)
    const placed: Array<Readonly<{ x: number; y: number; stopped: boolean }>> = []
    for (let i = 0; i < SWARM; i += 1) {
      const angle = i * 2.399963
      const rr = Math.sqrt((i + 0.55) / SWARM) * clusterR
      const finalU = PEAK_U + Math.cos(angle) * rr
      const finalV = PEAK_V + Math.sin(angle) * rr * 0.86
      const start = starts[i]!
      const u = start[0] + (finalU - start[0]) * mix
      const v = start[1] + (finalV - start[1]) * mix
      const x = px(u)
      const y = py(v)
      const distToPeak = Math.hypot(u - PEAK_U, v - PEAK_V)
      const stopped = mix > 0.5 && distToPeak < 0.19 + warmth * 0.05
      placed.push({ x, y, stopped })
    }

    let stoppedCount = 0
    let neighbours = 0
    placed.forEach((robot) => {
      if (robot.stopped) stoppedCount += 1
      if (Math.hypot(robot.x - focalX, robot.y - focalY) <= reach) neighbours += 1
      g.ctx.save()
      if (robot.stopped) {
        g.ctx.fillStyle = Plot.COLOR.system
        g.ctx.beginPath()
        g.ctx.arc(robot.x, robot.y, 4.4, 0, TAU)
        g.ctx.fill()
        g.ctx.strokeStyle = Plot.tint(Plot.COLOR.reference, 0.4, 0.4)
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.stroke()
      } else {
        g.ctx.strokeStyle = Plot.COLOR.muted
        g.ctx.lineWidth = Plot.LINE.guide
        g.ctx.beginPath()
        g.ctx.arc(robot.x, robot.y, 4.2, 0, TAU)
        g.ctx.stroke()
      }
      g.ctx.restore()
    })

    sans(g, 'moving', ax + 8, ay + ah - 26, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.muted
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.beginPath()
    g.ctx.arc(ax + 66, ay + ah - 26, 4, 0, TAU)
    g.ctx.stroke()
    g.ctx.restore()
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.system
    g.ctx.beginPath()
    g.ctx.arc(ax + 116, ay + ah - 26, 4.4, 0, TAU)
    g.ctx.fill()
    g.ctx.restore()
    const legendX = ax + 126
    const countText = `stopped ${stoppedCount} / ${SWARM}`
    const countW = Plot.measure(g.ctx, countText, Plot.SIZE.tick, 600)
    const legendW = Plot.measure(g.ctx, 'stopped', Plot.SIZE.tick, 600)
    const overlap = legendX + legendW + 12 > ax + aw - 8 - countW
    sans(g, 'stopped', legendX, ay + ah - (overlap ? 46 : 26), 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)

    sans(
      g,
      countText,
      ax + aw - 8,
      ay + ah - 26,
      'right',
      Plot.COLOR.ink,
      Plot.SIZE.tick,
      600,
      true,
    )

    sans(
      g,
      `peak ${peak.toFixed(1)}°C`,
      Math.min(ax + aw - 8, peakX + 8),
      Math.max(ay + 16, peakY - 24),
      'left',
      Plot.COLOR.ink,
      Plot.SIZE.tick,
      700,
      true,
    )

    sans(
      g,
      `r ${radius.toFixed(2)} · neighbours ${neighbours}`,
      ax + 8,
      ay + 18,
      'left',
      Plot.COLOR.ink,
      Plot.SIZE.tick,
      600,
      true,
    )
  },
}

/* ---------------------------------------------------------------------------
   02 — The waiting-time curve
--------------------------------------------------------------------------- */

const waitingTime = (temperature: number, tStar: number, sigma: number, wMax: number): number => {
  const ratio = Math.max(0.5, temperature) / Math.max(0.1, tStar)
  const width = Math.max(0.01, sigma)
  return wMax * Math.exp(-(Math.log(ratio) ** 2) / (2 * width * width))
}

const waitingSpec: FigureSpec = {
  id: 'cr15-waiting',
  title: 'The wait peaks at the preferred temperature',
  summary:
    'A single-peaked, log-normal-shaped waiting function: long stops near 36 °C, short stops on cold or very hot patches. The deck supplies the maximum, the local temperature and a scale; the constants here are the reader’s reconstruction.',
  controls: [
    { kind: 'Slider', id: 'tstar', label: 'Preferred T*', min: 34, max: 38, step: 0.5, value: 36, unit: ' °C' },
    { kind: 'Slider', id: 'sigma', label: 'Width σ', min: 0.04, max: 0.16, step: 0.01, value: 0.08, unit: '' },
    { kind: 'Slider', id: 'wmax', label: 'Maximum wait', min: 5, max: 30, step: 1, value: 20, unit: ' s' },
  ],
  frames: [
    {
      caption: 'A narrow peak at 36 °C: only a bee that lands close to the optimum stays long.',
      t: 0,
      params: { tstar: 36, sigma: 0.05, wmax: 20 },
    },
    {
      caption: 'A wider peak: the tolerance band grows and more landings become useful stops.',
      t: 0,
      params: { tstar: 36, sigma: 0.12, wmax: 20 },
    },
    {
      caption: 'The preferred temperature moves to 38 °C: the whole aggregation target moves with it.',
      t: 0,
      params: { tstar: 38, sigma: 0.05, wmax: 20 },
    },
  ],
  height: (w) => (w < 560 ? 300 : 320),
  probe: true,
  draw: (g, params, frame) => {
    const tStar = numParam(params, 'tstar', 36)
    const sigma = numParam(params, 'sigma', 0.08)
    const wMax = numParam(params, 'wmax', 20)
    const compact = g.w < 560
    const top = figureClaim(
      g,
      'The wait peaks at the preferred temperature',
      'The wait peaks',
      `T* ${tStar.toFixed(1)}°C · w max ${wMax.toFixed(0)} s`,
      `T* ${tStar.toFixed(1)}°C`,
    )
    const yMax = Math.max(5, wMax) * 1.14
    const p = Plot.axes(g, {
      box: { x: 56, y: top + 12, w: g.w - 112, h: g.h - top - 64 },
      x: [28, 44],
      y: [0, yMax],
      xLabel: compact ? '' : 'local temperature T (°C)',
      yLabel: compact ? '' : 'waiting time w (s)',
      grid: true,
      fill: true,
      xTicks: 4,
      yTicks: 3,
    })

    g.ctx.save()
    g.ctx.beginPath()
    g.ctx.rect(p.box.x, p.box.y, p.box.w, p.box.h)
    g.ctx.clip()
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    for (let i = 0; i <= 220; i += 1) {
      const temperature = 28 + (16 * i) / 220
      const x = p.x(temperature)
      const y = p.y(waitingTime(temperature, tStar, sigma, wMax))
      if (i === 0) g.ctx.moveTo(x, y)
      else g.ctx.lineTo(x, y)
    }
    g.ctx.stroke()
    g.ctx.restore()

    const peakX = p.x(tStar)
    const peakY = p.y(wMax)
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([3, 4])
    g.ctx.beginPath()
    g.ctx.moveTo(peakX, p.y(0))
    g.ctx.lineTo(peakX, peakY)
    g.ctx.stroke()
    g.ctx.restore()
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.signal
    g.ctx.beginPath()
    g.ctx.arc(peakX, peakY, 4.5, 0, TAU)
    g.ctx.fill()
    g.ctx.restore()

    const peakLabel = `T* ${tStar.toFixed(1)}°C`
    const peakW = Plot.measure(g.ctx, peakLabel, Plot.SIZE.tick, 600)
    const peakLeft = peakX + 12 + peakW > p.box.x + p.box.w
    sans(
      g,
      peakLabel,
      peakLeft ? peakX - 10 : peakX + 10,
      Math.max(p.box.y + 16, peakY - 12),
      peakLeft ? 'right' : 'left',
      Plot.COLOR.ink,
      Plot.SIZE.tick,
      600,
      true,
    )
    sans(
      g,
      `w max ${wMax.toFixed(0)} s`,
      p.box.x + 8,
      Math.max(p.box.y + 16, peakY - 12) < p.box.y + 34 ? p.box.y + 32 : p.box.y + 16,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
      true,
    )

    mathText(
      g,
      compact ? 'w(T) = w max · exp(−ln²(T/T*) / 2σ²)' : 'w(T) = w max · exp(−(ln(T/T*))² / 2σ²)',
      16,
      g.h - 14,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      Plot.MONO,
    )

    if (frame.pointer.inside && frame.pointer.x >= p.box.x && frame.pointer.x <= p.box.x + p.box.w) {
      const temperature = Math.max(28, Math.min(44, p.invX(frame.pointer.x)))
      const value = waitingTime(temperature, tStar, sigma, wMax)
      const probeX = p.x(temperature)
      const probeY = p.y(value)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.globalAlpha = 0.45
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([2, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(probeX, p.box.y)
      g.ctx.lineTo(probeX, p.box.y + p.box.h)
      g.ctx.stroke()
      g.ctx.restore()
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.ink
      g.ctx.beginPath()
      g.ctx.arc(probeX, probeY, 3.4, 0, TAU)
      g.ctx.fill()
      g.ctx.restore()
      const label = `T ${temperature.toFixed(1)}°C · w ${value.toFixed(1)} s`
      const labelW = Plot.measure(g.ctx, label, Plot.SIZE.tick, 600)
      const side = probeX + 12 + labelW > p.box.x + p.box.w
      sans(
        g,
        label,
        side ? probeX - 10 : probeX + 10,
        Math.max(p.box.y + 16, Math.min(p.box.y + p.box.h - 10, probeY - 18)),
        side ? 'right' : 'left',
        Plot.COLOR.ink,
        Plot.SIZE.tick,
        600,
        true,
      )
    }
  },
}

/* ---------------------------------------------------------------------------
   03 — Experiment versus model
--------------------------------------------------------------------------- */

const MODEL_BARS: Readonly<Record<Phase, Readonly<{ experiment: number; model: number }>>> = {
  left: { experiment: 12, model: 11 },
  right: { experiment: 11, model: 12 },
  total: { experiment: 13, model: 13 },
}

const modelFit = barsFigure({
  id: 'cr15-model-fit',
  title: 'Experiment and model agree on the trend',
  summary:
    'Paired bars for the left lamp, right lamp and total aggregation. The values are read from the shape of the deck’s time series, not digitised; the comparison is about agreement in trend and final level.',
  unit: ' robots',
  max: 15,
  controls: [
    {
      kind: 'Radio',
      name: 'phase',
      label: 'Comparison',
      options: [
        { value: 'left', label: 'Left lamp' },
        { value: 'right', label: 'Right lamp' },
        { value: 'total', label: 'Total' },
      ],
    },
  ],
  frames: [
    { caption: 'Left lamp bright: both the experiment and the model fill the left side.', t: 0, params: { phase: 'left' } },
    { caption: 'Right lamp bright: the choice reverses, and the model follows.', t: 0, params: { phase: 'right' } },
    { caption: 'Total aggregation: the two sides add up, and the model still tracks the experiment.', t: 0, params: { phase: 'total' } },
  ],
  bars: (params) => {
    const phase = phaseOf(strParam(params, 'phase', 'left'))
    const data = MODEL_BARS[phase]
    return [
      { label: 'experiment', value: data.experiment, color: 'system', note: 'measured' },
      { label: 'model', value: data.model, color: 'accent', note: 'simulated' },
    ]
  },
  readout: (params) => {
    const phase = phaseOf(strParam(params, 'phase', 'left'))
    return {
      wide: `${phase} shelter · ${SWARM} robots`,
      narrow: phase,
    }
  },
})

export const figures15: ReadonlyArray<FigureSpec> = [aggregationSpec, waitingSpec, modelFit]
