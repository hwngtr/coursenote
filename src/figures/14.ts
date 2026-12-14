/* Figure set for Lecture 14 — collective decisions, from the utility matrix
   to the urn models that end the lecture. Every plate is drawn geometry. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { arrow, mathText, numParam, sans, strParam } from './plate'
import { barsFigure, curveFigure, pseudoRandom } from './archetypes'
import type { FigureCanvas, FigureParams, FigureSpec } from './types'

const TAU = Math.PI * 2

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value))

type UrnModel = 'ehrenfest' | 'eigen' | 'swarm'

const urnModel = (value: string): UrnModel =>
  value === 'ehrenfest' || value === 'eigen' ? value : 'swarm'

const modelName = (model: UrnModel): string =>
  model === 'ehrenfest' ? 'Ehrenfest' : model === 'eigen' ? 'Eigen' : 'swarm'

const positiveFeedback = (model: UrnModel, s: number, k: number): number =>
  model === 'ehrenfest' ? 0 : model === 'eigen' ? 1 : k * Math.sin(Math.PI * s)

/* ---------------------------------------------------------------------------
   01 — Hero: one urn, three replacement rules
--------------------------------------------------------------------------- */

const URN_MARBLES = 24

const urnSpec: FigureSpec = {
  id: 'cr14-urn',
  frames: [
    {
      caption: 'Ehrenfest: the drawn colour is returned as the other colour. The mix is pulled toward one half.',
      t: 0,
      params: { model: 'ehrenfest', s: 0.5, k: 0.75 },
    },
    {
      caption: 'Eigen: keep the drawn marble, convert one of the other colour. The ends become absorbing.',
      t: 0,
      params: { model: 'eigen', s: 0.5, k: 0.75 },
    },
    {
      caption: 'Swarm: reinforce with probability k sin(πs), correct otherwise. Reinforcement in the middle, correction at the edges.',
      t: 0,
      params: { model: 'swarm', s: 0.5, k: 0.75 },
    },
  ],
  title: 'One urn, three replacement rules',
  summary:
    'An urn of A and B marbles. A draw is a meeting; the replacement rule is the interaction. Ehrenfest flips the drawn marble, Eigen converts another marble to the drawn colour, and the swarm model chooses between the two with a sine-shaped probability.',
  controls: [
    {
      kind: 'Radio',
      name: 'model',
      label: 'Replacement rule',
      options: [
        { value: 'ehrenfest', label: 'Ehrenfest' },
        { value: 'eigen', label: 'Eigen' },
        { value: 'swarm', label: 'Swarm' },
      ],
    },
    { kind: 'Slider', id: 's', label: 'Fraction s in A', min: 0.05, max: 0.95, step: 0.05, value: 0.5, unit: '' },
    { kind: 'Slider', id: 'k', label: 'Feedback intensity k', min: 0, max: 1, step: 0.05, value: 0.75, unit: '' },
  ],
  height: (w) => (w < 560 ? 400 : 336),
  draw: (g, params) => {
    const model = urnModel(strParam(params, 'model', 'swarm'))
    const s = clamp01(numParam(params, 's', 0.5))
    const k = clamp01(numParam(params, 'k', 0.75))
    const pfb = positiveFeedback(model, s, k)
    const compact = g.w < 560
    const top = figureClaim(
      g,
      'A decision is a replacement rule',
      'A decision is a rule',
      `s ${s.toFixed(2)} · P(FB) ${pfb.toFixed(2)}`,
      `s ${s.toFixed(2)}`,
    )

    const areaH = g.h - top - 16
    const leftW = compact ? g.w : g.w * 0.46
    const urnH = compact ? areaH * 0.56 : areaH
    const urnY = top + 2
    const cx = leftW / 2
    const cy = urnY + urnH * 0.44
    const R = Math.min((leftW - 56) * 0.42, urnH * 0.38)

    sans(g, modelName(model), 16, urnY + 10, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 700)
    sans(g, '● A   ○ B', leftW - 16, urnY + 10, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500)

    /* Vase silhouette: a body with a short neck, not a diagrammatic circle. */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.04, 0.03)
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.beginPath()
    g.ctx.moveTo(cx - R * 0.62, cy - R * 0.95)
    g.ctx.lineTo(cx - R * 0.45, cy - R * 1.12)
    g.ctx.lineTo(cx + R * 0.45, cy - R * 1.12)
    g.ctx.lineTo(cx + R * 0.62, cy - R * 0.95)
    g.ctx.quadraticCurveTo(cx + R * 1.02, cy - R * 0.2, cx + R * 0.8, cy + R * 0.6)
    g.ctx.quadraticCurveTo(cx + R * 0.55, cy + R * 1.02, cx, cy + R * 1.02)
    g.ctx.quadraticCurveTo(cx - R * 0.55, cy + R * 1.02, cx - R * 0.8, cy + R * 0.6)
    g.ctx.quadraticCurveTo(cx - R * 1.02, cy - R * 0.2, cx - R * 0.62, cy - R * 0.95)
    g.ctx.closePath()
    g.ctx.fill()
    g.ctx.stroke()
    g.ctx.restore()

    const aCount = Math.round(s * URN_MARBLES)
    const marbleR = Math.max(3.4, Math.min(7.2, R * 0.085))
    for (let i = 0; i < URN_MARBLES; i += 1) {
      const angle = i * 2.399963
      const radius = Math.sqrt((i + 0.6) / URN_MARBLES) * R * 0.62
      const x = cx + Math.cos(angle) * radius
      const y = cy + 6 + Math.sin(angle) * radius
      const isA = ((i * 7 + 3) % URN_MARBLES) < aCount
      g.ctx.save()
      g.ctx.beginPath()
      g.ctx.arc(x, y, marbleR, 0, TAU)
      if (isA) {
        g.ctx.fillStyle = Plot.COLOR.system
        g.ctx.globalAlpha = 0.8
        g.ctx.fill()
      } else {
        g.ctx.fillStyle = Plot.tint(Plot.COLOR.accent, 0.08, 0.06)
        g.ctx.fill()
        g.ctx.strokeStyle = Plot.COLOR.accent
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.stroke()
      }
      g.ctx.restore()
    }

    /* The drawn marble sits outside the urn, with one arrow out and a rule back. */
    const drawX = Math.min(g.w - 22, cx + R + 30)
    const drawY = cy - R * 0.16
    arrow(g, cx + R * 0.86, drawY, drawX - 11, drawY, Plot.COLOR.tick)
    sans(g, 'draw', (cx + R * 0.9 + drawX) / 2, drawY - 13, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    g.ctx.save()
    g.ctx.beginPath()
    g.ctx.arc(drawX, drawY, marbleR + 2.2, 0, TAU)
    g.ctx.fillStyle = Plot.COLOR.system
    g.ctx.globalAlpha = 0.8
    g.ctx.fill()
    g.ctx.globalAlpha = 1
    g.ctx.strokeStyle = Plot.COLOR.ink
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.stroke()
    g.ctx.restore()

    const rule =
      model === 'ehrenfest'
        ? 'draw A → return B'
        : model === 'eigen'
          ? 'draw A → convert B'
          : 'keep with P(FB), else flip'
    sans(g, rule, cx, cy + R + 24, 'center', Plot.COLOR.ink, Plot.SIZE.tick, 600)
    mathText(
      g,
      model === 'swarm' ? 'P(FB) = k sin(πs)' : model === 'eigen' ? 'P(FB) = 1' : 'P(FB) = 0',
      cx,
      cy + R + 42,
      'center',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      Plot.MONO,
    )

    /* Feedback probability panel */
    const plotX = compact ? 48 : leftW + 34
    const plotY = compact ? top + urnH + 26 : top + 20
    const plotW = g.w - plotX - 18
    const plotH = compact ? g.h - plotY - 30 : g.h - plotY - 44
    if (plotW > 60 && plotH > 40) {
      const p = Plot.axes(g, {
        box: { x: plotX, y: plotY, w: plotW, h: plotH },
        x: [0, 1],
        y: [0, 1],
        xLabel: compact ? '' : 'fraction s in A',
        yLabel: compact ? '' : 'P(FB)',
        grid: true,
        fill: true,
        xTicks: 2,
        yTicks: 2,
      })

      const curve = (fn: (x: number) => number, color: string, width: number, dashed: boolean): void => {
        g.ctx.save()
        g.ctx.strokeStyle = color
        g.ctx.lineWidth = width
        if (dashed) g.ctx.setLineDash([3, 4])
        g.ctx.beginPath()
        for (let i = 0; i <= 160; i += 1) {
          const x = i / 160
          const px = p.x(x)
          const py = p.y(fn(x))
          if (i === 0) g.ctx.moveTo(px, py)
          else g.ctx.lineTo(px, py)
        }
        g.ctx.stroke()
        g.ctx.restore()
      }

      if (model !== 'ehrenfest') curve(() => 0, Plot.COLOR.rule, Plot.LINE.hair, true)
      if (model !== 'eigen') curve(() => 1, Plot.COLOR.rule, Plot.LINE.hair, true)
      if (model !== 'swarm') curve((x) => k * Math.sin(Math.PI * x), Plot.COLOR.rule, Plot.LINE.hair, true)

      const selected = (x: number): number => positiveFeedback(model, x, k)
      curve(selected, Plot.COLOR.system, Plot.LINE.data, false)

      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.signal
      g.ctx.beginPath()
      g.ctx.arc(p.x(s), p.y(pfb), 4.5, 0, TAU)
      g.ctx.fill()
      g.ctx.strokeStyle = Plot.COLOR.stage
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.stroke()
      g.ctx.restore()

      const labelX = Math.min(plotX + plotW - 8, plotX + 10)
      sans(g, modelName(model), labelX, plotY + 12, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 700, true)
      if (model === 'swarm') {
        sans(
          g,
          `k ${k.toFixed(2)}`,
          plotX + plotW - 10,
          plotY + plotH - 12,
          'right',
          Plot.COLOR.muted,
          Plot.SIZE.tick,
          500,
          true,
        )
      }
    }
  },
}

/* ---------------------------------------------------------------------------
   02 — Consensus fraction over time: a seeded run for each rule
--------------------------------------------------------------------------- */

const N_URN = 24
const T_END = 120

const stepEhrenfest = (s: number, u: number): number =>
  u < s ? Math.max(0, s - 1 / N_URN) : Math.min(1, s + 1 / N_URN)

const stepEigen = (s: number, u: number): number => {
  const p = s * (1 - s)
  if (u < p) return Math.min(1, s + 1 / N_URN)
  if (u < 2 * p) return Math.max(0, s - 1 / N_URN)
  return s
}

const stepSwarm = (s: number, u1: number, u2: number, k: number): number => {
  const pfb = k * Math.sin(Math.PI * s)
  return u1 < pfb ? stepEigen(s, u2) : stepEhrenfest(s, u2)
}

/* One seeded run is a fixed array per (model, s0, k): cache it instead of
   replaying the urn from step 0 for every sampled point on every paint. */
const pathCache = new Map<string, ReadonlyArray<number>>()
const pathArray = (model: UrnModel, s0: number, k: number): ReadonlyArray<number> => {
  const key = `${model}|${s0}|${k}`
  let arr = pathCache.get(key)
  if (!arr) {
    if (pathCache.size > 12) pathCache.clear()
    const built: number[] = [clamp01(s0)]
    let s = built[0]!
    for (let i = 0; i < T_END; i += 1) {
      if (model === 'ehrenfest') s = stepEhrenfest(s, pseudoRandom(i, 3))
      else if (model === 'eigen') s = stepEigen(s, pseudoRandom(i, 4))
      else s = stepSwarm(s, pseudoRandom(i, 5), pseudoRandom(i, 12), k)
      built.push(s)
    }
    arr = built
    pathCache.set(key, arr)
  }
  return arr
}

const pathAt = (model: UrnModel, t: number, s0: number, k: number): number => {
  const arr = pathArray(model, s0, k)
  const idx = Math.max(0, Math.min(T_END, Math.floor(t)))
  return arr[idx]!
}

const consensusPath = curveFigure({
  id: 'cr14-consensus-path',
  ambient: true,
  title: 'The fraction over time, one seeded run per rule',
  summary:
    'One run of each replacement rule at N = 24 marbles. Ehrenfest is pulled back to one half; Eigen wanders to an absorbing end; the swarm rule keeps moving without settling. The runs are seeded, not averaged.',
  xLabel: 'drawings (time)',
  yLabel: 'fraction s in A',
  xDomain: [0, T_END],
  yDomain: [0, 1],
  controls: [
    {
      kind: 'Radio',
      name: 'model',
      label: 'Replacement rule',
      options: [
        { value: 'ehrenfest', label: 'Ehrenfest' },
        { value: 'eigen', label: 'Eigen' },
        { value: 'swarm', label: 'Swarm' },
      ],
    },
    { kind: 'Slider', id: 's0', label: 'Initial fraction s0', min: 0, max: 1, step: 0.05, value: 0.5, unit: '' },
    { kind: 'Slider', id: 'k', label: 'Feedback intensity k', min: 0, max: 1, step: 0.05, value: 0.75, unit: '' },
  ],
  frames: [
    {
      caption: 'Ehrenfest from an all-A urn: negative feedback pulls the fraction back toward one half.',
      t: 0,
      params: { model: 'ehrenfest', s0: 1, k: 0.75 },
    },
    {
      caption: 'Eigen from a tie: a fair walk with absorbing ends. This run lands at zero and stays there.',
      t: 0,
      params: { model: 'eigen', s0: 0.5, k: 0.75 },
    },
    {
      caption: 'Swarm from a tie: reinforcement in the middle and correction at the edges keep the run alive.',
      t: 0,
      params: { model: 'swarm', s0: 0.5, k: 0.75 },
    },
  ],
  height: (w) => (w < 560 ? 300 : 316),
  series: (params) => {
    const model = urnModel(strParam(params, 'model', 'swarm'))
    const s0 = clamp01(numParam(params, 's0', 0.5))
    const k = clamp01(numParam(params, 'k', 0.75))
    return [
      {
        label: `${modelName(model)} run`,
        color: 'system',
        fn: (x: number) => pathAt(model, x, s0, k),
      },
      { label: 'tie', color: 'muted', dashed: true, fn: () => 0.5 },
    ]
  },
  readout: (params) => {
    const model = urnModel(strParam(params, 'model', 'swarm'))
    const s0 = clamp01(numParam(params, 's0', 0.5))
    const k = clamp01(numParam(params, 'k', 0.75))
    return {
      wide: `${modelName(model)} · start ${s0.toFixed(2)} · end ${pathAt(model, T_END, s0, k).toFixed(2)}`,
      narrow: `end ${pathAt(model, T_END, s0, k).toFixed(2)}`,
    }
  },
  probe: (x: number, params: FigureParams): string => {
    const model = urnModel(strParam(params, 'model', 'swarm'))
    const s0 = clamp01(numParam(params, 's0', 0.5))
    const k = clamp01(numParam(params, 'k', 0.75))
    return `t ${Math.round(x)} · s ${pathAt(model, x, s0, k).toFixed(2)}`
  },
  annotate: (g: FigureCanvas, p, params) => {
    const model = urnModel(strParam(params, 'model', 'swarm'))
    if (model === 'eigen') {
      sans(g, 'absorbing end', p.box.x + 10, p.box.y + 18, 'left', Plot.COLOR.counter, Plot.SIZE.tick, 600, true)
    }
    if (model === 'ehrenfest') {
      sans(g, 'restoring force', p.box.x + 10, p.box.y + 18, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)
    }
    if (model === 'swarm') {
      sans(g, 'still moving', p.box.x + 10, p.box.y + 18, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)
    }
  },
})

/* ---------------------------------------------------------------------------
   03 — The decision criteria as a bar comparison
--------------------------------------------------------------------------- */

const choiceBars = barsFigure({
  id: 'cr14-choice-bars',
  title: 'Worst case, best case, expected value',
  summary:
    'The lecture’s two actions under three criteria. Worst and best cases do not depend on the state probability; the expected payoff does. The probability slider moves only the bottom pair.',
  unit: '',
  max: 100,
  controls: [
    { kind: 'Slider', id: 'p', label: 'Probability of S1', min: 0, max: 1, step: 0.05, value: 0.5, unit: '' },
  ],
  frames: [
    {
      caption: 'A likely S2: maxmax chases the 100, maxmin stays at 1, and expected utility still prefers A1.',
      t: 0,
      params: { p: 0.1 },
    },
    {
      caption: 'A fair coin: expected utility sits halfway between the two states.',
      t: 0,
      params: { p: 0.5 },
    },
    {
      caption: 'A likely S1: A1’s expectation falls toward its 0 floor and the criteria move closer together.',
      t: 0,
      params: { p: 0.9 },
    },
  ],
  bars: (params) => {
    const p = clamp01(numParam(params, 'p', 0.5))
    return [
      { label: 'maxmin · A1', value: 0, color: 'counter', note: 'floor 0' },
      { label: 'maxmin · A2', value: 1, color: 'system', note: 'floor 1' },
      { label: 'maxmax · A1', value: 100, color: 'counter', note: 'ceiling 100' },
      { label: 'maxmax · A2', value: 1, color: 'system', note: 'ceiling 1' },
      { label: 'expected · A1', value: 100 * p, color: 'counter', note: `100 × ${p.toFixed(2)}` },
      { label: 'expected · A2', value: 1, color: 'system', note: 'flat 1' },
    ]
  },
  readout: (params) => {
    const p = clamp01(numParam(params, 'p', 0.5))
    return {
      wide: `p(S1) ${p.toFixed(2)} · E[A1] ${(100 * p).toFixed(0)} · maxmin A2 · maxmax A1`,
      narrow: `E[A1] ${(100 * p).toFixed(0)}`,
    }
  },
})

export const figures14: ReadonlyArray<FigureSpec> = [urnSpec, consensusPath, choiceBars]
