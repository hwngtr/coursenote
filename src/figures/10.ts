/* Figure set for Lecture 10 — from a three-state controller to a population
   equation, and the sampling gap in between. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { box, hline, mathText, numParam, sans, strParam } from './plate'
import type { FigureSpec } from './types'

/* ---------------------------------------------------------------------------
   Exact majority-rule combinatorics (the arithmetic behind slides 10–13).

   A robot counts its neighbourhood plus itself, m + 1 agents. It switches to A
   when that local fraction reaches the threshold θ. With |N| = m = 2 and
   θ = 0.5 the two expressions below reduce to (1−α)α² and α(1−α)² — the
   lecture's equations (1) and (2).
--------------------------------------------------------------------------- */

const choose = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0
  let r = 1
  for (let i = 1; i <= k; i += 1) r = (r * (n - k + i)) / i
  return r
}

const pmf = (m: number, k: number, a: number): number =>
  choose(m, k) * Math.pow(a, k) * Math.pow(1 - a, m - k)

const probBtoA = (a: number, m: number, theta: number): number => {
  const need = Math.ceil(theta * (m + 1) - 1e-9)
  let s = 0
  for (let k = Math.max(0, need); k <= m; k += 1) s += pmf(m, k, a)
  return (1 - a) * s
}

const probAtoB = (a: number, m: number, theta: number): number => {
  const limit = Math.floor(theta * (m + 1) - 1 + 1e-9)
  let s = 0
  for (let k = 0; k <= Math.min(m, limit); k += 1) s += pmf(m, k, a)
  return a * s
}

const drift = (a: number, m: number, theta: number, n: number): number =>
  m <= 0 ? 0 : (probBtoA(a, m, theta) - probAtoB(a, m, theta)) / n

/* ---------------------------------------------------------------------------
   01 — Hero: the same rule, seen locally and macroscopically
--------------------------------------------------------------------------- */

const SWARM_SIZE = 20

const heroPositions: ReadonlyArray<readonly [number, number]> = Array.from(
  { length: SWARM_SIZE },
  (_, i) => {
    /* Deterministic golden-angle cloud inside the unit square. */
    const a = i * 2.399963
    const r = Math.sqrt((i + 0.5) / SWARM_SIZE) * 0.46
    return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r] as const
  },
)

const microMacro: FigureSpec = {
  id: 'cr10-micro-macro',
  frames: [
    { caption: 'Half the swarm in A and a small radius: the local sample is noisy.', t: 0, params: { alpha: 0.5, radius: 0.15, theta: 0.5 } },
    { caption: 'A larger radius: more neighbours sampled, so the estimate tightens.', t: 0, params: { alpha: 0.5, radius: 0.75, theta: 0.5 } },
    { caption: 'Away from the threshold the drift is decisive: the population runs to A.', t: 0, params: { alpha: 0.8, radius: 0.75, theta: 0.4 } },
  ],
  title: 'Local majority, macroscopic drift',
  summary:
    'Left: a robot sees only its sensing radius, so its estimate of how many neighbours chose A is a sample, not the truth. Right: the expected drift of the whole population under the same rule. The radius changes the sample; the threshold changes the curve.',
  controls: [
    { kind: 'Slider', id: 'alpha', label: 'True fraction α', min: 0, max: 1, step: 0.05, value: 0.55, unit: '' },
    { kind: 'Slider', id: 'radius', label: 'Sensing radius r', min: 0.1, max: 0.85, step: 0.05, value: 0.4, unit: '' },
    { kind: 'Slider', id: 'theta', label: 'Switch threshold θ', min: 0.3, max: 0.8, step: 0.05, value: 0.5, unit: '' },
  ],
  height: (w) => (w < 560 ? 468 : 336),
  probe: true,
  draw: (g, params) => {
    const alpha = numParam(params, 'alpha', 0.55)
    const radius = numParam(params, 'radius', 0.4)
    const theta = numParam(params, 'theta', 0.5)
    const compact = g.w < 560

    const top = figureClaim(
      g,
      'A local rule is not the global state',
      'The rule is not the state',
      `α = ${alpha.toFixed(2)} · θ = ${theta.toFixed(2)}`,
      `α = ${alpha.toFixed(2)}`,
    )

    /* ---- Left panel: one robot's neighbourhood ---- */
    const panelX = 20
    const panelW = compact ? g.w - 40 : Math.min(g.w * 0.44, 300)
    const panelY = top + 10
    const panelH = compact ? (g.h - panelY - 24) * 0.52 : g.h - panelY - 30
    const cx = panelX + panelW / 2
    const cy = panelY + panelH / 2
    const span = Math.min(panelW, panelH)
    const reach = radius * span * 0.5

    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.04, 0.035)
    g.ctx.fillRect(panelX, panelY, panelW, panelH)
    g.ctx.restore()
    box(g, panelX, panelY, panelW, panelH, Plot.COLOR.rule)

    const aCount = Math.round(alpha * SWARM_SIZE)
    const positions = heroPositions.map(([u, v]) => [
      cx + (u - 0.5) * span,
      cy + (v - 0.5) * span,
    ] as const)

    /* Neighbourhood disc */
    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.signal, 0.06, 0.05)
    g.ctx.beginPath()
    g.ctx.arc(cx, cy, reach, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.strokeStyle = Plot.COLOR.signal
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.stroke()
    g.ctx.restore()

    let seen = 0
    let seenA = 0
    positions.forEach(([x, y], index) => {
      const inState = index < aCount
      const isSelf = index === 0
      const dist = Math.hypot(x - cx, y - cy)
      const visible = dist <= reach || isSelf
      if (visible && !isSelf) {
        seen += 1
        if (inState) seenA += 1
      }
      g.ctx.save()
      g.ctx.beginPath()
      g.ctx.arc(x, y, isSelf ? 5 : 4, 0, Math.PI * 2)
      if (inState) {
        g.ctx.fillStyle = visible ? Plot.COLOR.system : Plot.tint(Plot.COLOR.system, 0.2, 0.28)
        g.ctx.fill()
      } else {
        g.ctx.strokeStyle = visible ? Plot.COLOR.reference : Plot.tint(Plot.COLOR.reference, 0.2, 0.3)
        g.ctx.lineWidth = Plot.LINE.guide
        g.ctx.stroke()
      }
      g.ctx.restore()
      if (isSelf) {
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.beginPath()
        g.ctx.arc(x, y, 9, 0, Math.PI * 2)
        g.ctx.stroke()
        g.ctx.restore()
      }
    })

    const selfA = 0 < aCount ? 1 : 0
    const ahat = (seenA + selfA) / (seen + 1)
    sans(g, 'A', panelX + 10, panelY + 14, 'left', Plot.COLOR.system, Plot.SIZE.tick, 700)
    sans(g, 'B', panelX + 26, panelY + 14, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 700)
    mathText(
      g,
      `â = ${ahat.toFixed(2)}  (${seenA + selfA}/${seen + 1})`,
      panelX + 8,
      panelY + panelH - 12,
      'left',
      Plot.COLOR.ink,
      Plot.SIZE.tick,
      Plot.MONO,
      600,
    )

    /* ---- Right panel (below on narrow): expected drift of the population ---- */
    const axX = compact ? 44 : panelX + panelW + 44
    const axW = compact ? g.w - axX - 44 : g.w - axX - 22
    const axY = compact ? panelY + panelH + 34 : top + 16
    const axH = compact ? g.h - axY - 52 : g.h - axY - 54

    const m = seen
    let yMax = 0.0004
    for (let i = 1; i < 100; i += 1) {
      yMax = Math.max(yMax, Math.abs(drift(i / 100, m, theta, SWARM_SIZE)))
    }
    yMax *= 1.18
    const p = Plot.axes(g, {
      box: { x: axX, y: axY, w: axW, h: axH },
      x: [0, 1],
      y: [-yMax, yMax],
      xLabel: compact ? '' : 'fraction α in state A',
      yLabel: compact ? '' : 'Δα per step',
      grid: true,
      fill: true,
      xTicks: 2,
      yTicks: 2,
    })

    hline(g, p.frame.left, p.frame.right, p.y(0), Plot.COLOR.rule)

    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    for (let i = 0; i <= 220; i += 1) {
      const a = i / 220
      const x = p.x(a)
      const y = p.y(drift(a, m, theta, SWARM_SIZE))
      if (i === 0) g.ctx.moveTo(x, y)
      else g.ctx.lineTo(x, y)
    }
    g.ctx.stroke()
    g.ctx.restore()

    /* Numerical equilibria: sign changes of the drift. */
    const roots: Array<number> = []
    let prev = drift(0.002, m, theta, SWARM_SIZE)
    for (let i = 1; i <= 240; i += 1) {
      const a = i / 240
      const cur = drift(a, m, theta, SWARM_SIZE)
      if (prev !== 0 && Math.sign(cur) !== Math.sign(prev) && a > 0.02 && a < 0.98) roots.push(a)
      prev = cur
    }
    for (const root of roots) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([3, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(p.x(root), p.y(-yMax))
      g.ctx.lineTo(p.x(root), p.y(yMax))
      g.ctx.stroke()
      g.ctx.restore()
    }
    if (roots.length > 0 && !compact) {
      const mid = roots[Math.floor(roots.length / 2)]!
      /* Below the zero line: the drift arrow travels along it. */
      sans(g, `α* ${mid.toFixed(2)}`, p.x(mid), p.y(0) + 16, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
    }

    /* Current state and its direction of travel. */
    const dy = drift(alpha, m, theta, SWARM_SIZE)
    const dotX = p.x(alpha)
    const dotY = p.y(dy)
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.signal
    g.ctx.beginPath()
    g.ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.restore()

    const towardA = dy > 0
    const targetX = p.x(towardA ? Math.min(1, alpha + 0.18) : Math.max(0, alpha - 0.18))
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.signal
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    g.ctx.moveTo(dotX, dotY)
    g.ctx.lineTo(targetX, dotY)
    g.ctx.stroke()
    g.ctx.restore()
    const head = towardA ? 1 : -1
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.signal
    g.ctx.beginPath()
    g.ctx.moveTo(targetX, dotY)
    g.ctx.lineTo(targetX - head * 7, dotY - 4)
    g.ctx.lineTo(targetX - head * 7, dotY + 4)
    g.ctx.closePath()
    g.ctx.fill()
    g.ctx.restore()

    /* Keep the drift caption on the plate when α sits at either extreme. */
    const driftText = towardA ? 'drifts to A' : 'drifts to B'
    const driftLabelW = Plot.measure(g.ctx, driftText, Plot.SIZE.tick, 700)
    const onRight = dotX < driftLabelW + 24
    sans(
      g,
      driftText,
      onRight ? dotX + 12 : dotX - 12,
      dotY - 26 < top + 30 ? dotY + 22 : dotY - 26,
      onRight ? 'left' : 'right',
      Plot.COLOR.signal,
      Plot.SIZE.tick,
      700,
      true,
    )

    mathText(
      g,
      compact
        ? `m = ${m} · Δα = Δp / ${SWARM_SIZE}`
        : `neighbours m = ${m} · Δα = (p(B→A) − p(A→B)) / ${SWARM_SIZE}`,
      compact ? 12 : 16,
      g.h - 8,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      Plot.MONO,
    )
  },
}

/* ---------------------------------------------------------------------------
   02 — The three-state controller, and its two live guards
--------------------------------------------------------------------------- */

const curveArrow = (
  g: { ctx: CanvasRenderingContext2D },
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  color: string,
  live: boolean,
): void => {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = live ? Plot.LINE.data : Plot.LINE.hair
  if (!live) ctx.setLineDash([4, 5])
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.quadraticCurveTo(cx, cy, x1, y1)
  ctx.stroke()
  const angle = Math.atan2(y1 - cy, x1 - cx)
  ctx.setLineDash([])
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1 - 8 * Math.cos(angle - 0.4), y1 - 8 * Math.sin(angle - 0.4))
  ctx.lineTo(x1 - 8 * Math.cos(angle + 0.4), y1 - 8 * Math.sin(angle + 0.4))
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

const fsmSpec: FigureSpec = {
  id: 'cr10-fsm',
  frames: [
    { caption: 'Clear road: both guards are false and the robot holds course.', t: 0, params: { situation: 'clear' } },
    { caption: 'Obstacle left: one guard fires and the graph turns right.', t: 0, params: { situation: 'left' } },
    { caption: 'Both sides: two guards are true, so the graph is non-deterministic.', t: 0, params: { situation: 'both' } },
  ],
  title: 'A three-state collision-avoidance controller',
  summary:
    'Forward, turn left, turn right. A guard fires when a side sensor exceeds its threshold, and a timer returns the robot to forward. Change the thresholds or the situation and watch which guards are actually live.',
  controls: [
    {
      kind: 'Radio',
      name: 'situation',
      label: 'Sensors',
      options: [
        { value: 'clear', label: 'Clear' },
        { value: 'left', label: 'Obstacle left' },
        { value: 'right', label: 'Obstacle right' },
        { value: 'both', label: 'Both sides' },
      ],
    },
    { kind: 'Slider', id: 'left', label: 'Left threshold θl', min: 0.2, max: 0.9, step: 0.05, value: 0.5, unit: '' },
    { kind: 'Slider', id: 'right', label: 'Right threshold θr', min: 0.2, max: 0.9, step: 0.05, value: 0.5, unit: '' },
  ],
  height: (w) => (w < 560 ? 300 : 316),
  draw: (g, params) => {
    const situation = strParam(params, 'situation', 'clear')
    const thetaL = numParam(params, 'left', 0.5)
    const thetaR = numParam(params, 'right', 0.5)
    const sensorL = situation === 'left' || situation === 'both' ? 0.82 : 0.16
    const sensorR = situation === 'right' || situation === 'both' ? 0.82 : 0.16
    const guardL = sensorL > thetaL
    const guardR = sensorR > thetaR
    const both = guardL && guardR
    const top = figureClaim(
      g,
      'A controller is a graph, not a list of if-statements',
      'A controller is a graph',
      `sl ${sensorL.toFixed(2)} · sr ${sensorR.toFixed(2)}`,
      `sl ${sensorL.toFixed(2)}`,
    )

    const midX = g.w / 2
    const nodeR = Math.min(34, g.w * 0.07)
    const topY = top + 34
    const lowY = Math.min(g.h - 62, topY + 118)
    const offset = Math.min(g.w * 0.28, 190)

    const forward = { x: midX, y: topY }
    const turnL = { x: midX - offset, y: lowY }
    const turnR = { x: midX + offset, y: lowY }

    const active = !guardL && !guardR ? 'forward' : guardL && !guardR ? 'turnR' : guardR && !guardL ? 'turnL' : 'both'

    const node = (pos: { x: number; y: number }, label: string, key: string): void => {
      const isActive = active === key || (key === 'turnL' && active === 'both') || (key === 'turnR' && active === 'both')
      g.ctx.save()
      g.ctx.beginPath()
      g.ctx.arc(pos.x, pos.y, nodeR * (g.w < 420 ? 0.72 : 0.86), 0, Math.PI * 2)
      g.ctx.fillStyle = isActive ? Plot.COLOR.reference : Plot.tint(Plot.COLOR.reference, 0.05, 0.06)
      g.ctx.fill()
      g.ctx.restore()
      sans(
        g,
        label,
        pos.x,
        pos.y,
        'center',
        isActive ? Plot.COLOR.stage : Plot.COLOR.muted,
        Plot.SIZE.tick,
        isActive ? 700 : 500,
      )
    }

    /* Start arrow */
    curveArrow(g, midX - 74, topY - 44, midX - 42, topY - 52, forward.x - nodeR * 0.7, forward.y - nodeR * 0.7, Plot.COLOR.tick, false)
    sans(g, 'start', midX - 92, topY - 46, 'right', Plot.COLOR.tick, Plot.SIZE.tick, 500)

    /* forward -> turn right (left sensor) */
    curveArrow(
      g,
      forward.x + nodeR * 0.55,
      forward.y + 14,
      midX + 84,
      topY + 66,
      turnR.x - 10,
      turnR.y - nodeR * 0.6,
      guardL ? Plot.COLOR.counter : Plot.COLOR.rule,
      guardL,
    )
    sans(g, 'sl > θl', Math.min(midX + 118, g.w - 64), topY + 38, 'left', guardL ? Plot.COLOR.counter : Plot.COLOR.tick, Plot.SIZE.tick, 600, true)

    /* forward -> turn left (right sensor) */
    curveArrow(
      g,
      forward.x - nodeR * 0.55,
      forward.y + 14,
      midX - 84,
      topY + 66,
      turnL.x + 10,
      turnL.y - nodeR * 0.6,
      guardR ? Plot.COLOR.counter : Plot.COLOR.rule,
      guardR,
    )
    sans(g, 'sr > θr', Math.max(midX - 118, 64), topY + 38, 'right', guardR ? Plot.COLOR.counter : Plot.COLOR.tick, Plot.SIZE.tick, 600, true)

    /* timer returns */
    curveArrow(
      g,
      turnL.x + nodeR * 0.7,
      turnL.y - 6,
      midX - 42,
      topY + 92,
      forward.x - nodeR * 0.72,
      forward.y + 18,
      Plot.COLOR.tick,
      true,
    )
    curveArrow(
      g,
      turnR.x - nodeR * 0.7,
      turnR.y - 6,
      midX + 42,
      topY + 92,
      forward.x + nodeR * 0.72,
      forward.y + 18,
      Plot.COLOR.tick,
      true,
    )
    sans(g, 'timer', midX - 54, topY + 96, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    sans(g, 'timer', midX + 54, topY + 96, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)

    const narrow = g.w < 560
    node(forward, narrow ? 'fwd' : 'forward', 'forward')
    node(turnL, narrow ? 'left' : 'turn left', 'turnL')
    node(turnR, narrow ? 'right' : 'turn right', 'turnR')

    /* Sensor gauges: the reading, the threshold, and whether the guard fires. */
    const barW = Math.min(190, g.w * 0.38)
    const barX = Math.max(46, Math.min(g.w * 0.3, 150))
    const gaugeTop = Math.min(g.h - 68, lowY + nodeR + 20)
    const gauge = (row: number, label: string, value: number, threshold: number, live: boolean): void => {
      const y = gaugeTop + row * 18
      mathText(g, label, 16, y, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO)
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.grid
      g.ctx.fillRect(barX, y - 4, barW, 8)
      g.ctx.fillStyle = Plot.tint(live ? Plot.COLOR.counter : Plot.COLOR.system, 0.5, live ? 0.75 : 0.35)
      g.ctx.fillRect(barX, y - 4, barW * Math.max(0, Math.min(1, value)), 8)
      g.ctx.strokeStyle = live ? Plot.COLOR.counter : Plot.COLOR.tick
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      g.ctx.moveTo(barX + barW * threshold, y - 9)
      g.ctx.lineTo(barX + barW * threshold, y + 9)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, `${value.toFixed(2)}`, barX + barW + 8, y, 'left', live ? Plot.COLOR.counter : Plot.COLOR.muted, Plot.SIZE.tick, 600)
    }
    gauge(0, 'sl', sensorL, thetaL, guardL)
    gauge(1, 'sr', sensorR, thetaR, guardR)
    sans(
      g,
      'bar = reading · tick = threshold',
      Math.min(barX, g.w - 210),
      gaugeTop + 36,
      'left',
      Plot.COLOR.tick,
      Plot.SIZE.tick,
      500,
    )

    if (both) {
      sans(
        g,
        'both guards true: the graph is non-deterministic',
        g.w / 2,
        g.h - 12,
        'center',
        Plot.COLOR.counter,
        Plot.SIZE.tick,
        700,
      )
    } else {
      sans(
        g,
        active === 'forward' ? 'guards quiet, hold course' : 'one guard fires, turn once',
        g.w / 2,
        g.h - 12,
        'center',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        500,
      )
    }
  },
}

/* ---------------------------------------------------------------------------
   03 — Where the lecture's two curves come from
--------------------------------------------------------------------------- */

const combinatorics: FigureSpec = {
  id: 'cr10-combinatorics',
  frames: [
    { caption: 'Two neighbours at half threshold: the lecture case, with peaks of 4/27.', t: 0, params: { m: 2, theta: 0.5 } },
    { caption: 'Four neighbours: the same rule, a sharper pair of curves.', t: 0, params: { m: 4, theta: 0.5 } },
    { caption: 'Eight neighbours at 0.4: switching is almost deterministic near the threshold.', t: 0, params: { m: 8, theta: 0.4 } },
  ],
  probe: true,
  title: 'Switch probabilities against neighbourhood size',
  summary:
    'For a fixed threshold of one half, the probability that a robot in B flips to A, and the symmetric one, for neighbourhoods of different size. At m = 2 these are exactly the lecture’s (1−α)α² and α(1−α)²; larger neighbourhoods make the curves steeper.',
  controls: [
    { kind: 'Slider', id: 'm', label: 'Neighbourhood size', min: 1, max: 8, step: 1, value: 2, unit: '' },
    { kind: 'Slider', id: 'theta', label: 'Threshold θ', min: 0.3, max: 0.7, step: 0.05, value: 0.5, unit: '' },
  ],
  height: (w) => (w < 560 ? 288 : 300),
  draw: (g, params, _frame) => {
    const m = Math.round(numParam(params, 'm', 2))
    const theta = numParam(params, 'theta', 0.5)
    const lectureCase = m === 2 && Math.abs(theta - 0.5) < 1e-9
    const top = figureClaim(
      g,
      'Bigger neighbourhoods make the same rule sharper',
      'The same rule, sharper',
      `m = ${m} · θ = ${theta.toFixed(2)}${lectureCase ? ' · lecture case' : ''}`,
      `m = ${m}`,
    )

    /* The domain follows the data: with eight neighbours and a low threshold the
       curves peak well above a quarter, and a fixed 0.28 ceiling cut their tops. */
    let yTop = 0.06
    for (let i = 0; i <= 60; i += 1) {
      const a = i / 60
      yTop = Math.max(yTop, probBtoA(a, m, theta), probAtoB(a, m, theta))
    }
    yTop *= 1.16

    const p = Plot.axes(g, {
      box: { x: 58, y: top + 8, w: g.w - 116, h: g.h - top - 52 },
      x: [0, 1],
      y: [0, yTop],
      xLabel: 'fraction α in state A',
      yLabel: g.w < 560 ? '' : 'switch probability',
      grid: true,
      fill: true,
      xTicks: 2,
      yTicks: 2,
    })

    const drawCurve = (fn: (a: number) => number, color: string): void => {
      g.ctx.save()
      g.ctx.strokeStyle = color
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      for (let i = 0; i <= 260; i += 1) {
        const a = i / 260
        const x = p.x(a)
        const y = p.y(fn(a))
        if (i === 0) g.ctx.moveTo(x, y)
        else g.ctx.lineTo(x, y)
      }
      g.ctx.stroke()
      g.ctx.restore()
    }

    drawCurve((a) => probBtoA(a, m, theta), Plot.COLOR.system)
    drawCurve((a) => probAtoB(a, m, theta), Plot.COLOR.accent)

    const peakBA = probBtoA((m + 1) / (m + 2), m, theta)
    const peakAB = probAtoB(1 / (m + 2), m, theta)

    /* Curve labels sit on the baseline at the two ends, each with its own
       swatch. Deterministic positions: they cannot collide with the peak
       readout at the top, with each other, or with the plate edge. */
    const curveLabel = (x: number, text: string, color: string, side: 'left' | 'right'): void => {
      const swatchX = side === 'left' ? x : x - 3
      g.ctx.save()
      g.ctx.fillStyle = color
      g.ctx.fillRect(swatchX, p.y(0) - 14, 3, 9)
      g.ctx.restore()
      sans(g, text, side === 'left' ? x + 8 : x - 8, p.y(0) - 9, side, color, Plot.SIZE.tick, 600, true)
    }
    curveLabel(p.box.x + 10, 'p(A→B)', Plot.COLOR.accent, 'left')
    curveLabel(p.box.x + p.box.w - 10, 'p(B→A)', Plot.COLOR.system, 'right')

    mathText(
      g,
      `peak ${peakBA.toFixed(3)} / ${peakAB.toFixed(3)}`,
      p.box.x + 10,
      p.box.y + 12,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      Plot.MONO,
    )

  },
}

export const figures10: ReadonlyArray<FigureSpec> = [microMacro, fsmSpec, combinatorics]
