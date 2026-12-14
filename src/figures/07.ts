/* Figure set for Lecture 07 — Kalman filter localisation.
 *
 * Three plates: a one-dimensional Gaussian belief that predicts and corrects,
 * a covariance ellipse cut by a range-bearing fix, and the error curve that
 * shows where the measurement floor sits. All geometry is hand-written.
 */

import { Plot } from './kernel'
import { hline, mathText, numParam, sans, strParam } from './plate'
import { curveFigure, figureClaim, gaussianSample } from './archetypes'
import type { FigureCanvas, FigureSpec } from './types'

const TAU = Math.PI * 2

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value))

const swatch = (
  g: FigureCanvas,
  x: number,
  y: number,
  color: string,
  dashed: boolean,
): void => {
  g.ctx.save()
  g.ctx.strokeStyle = color
  g.ctx.lineWidth = Plot.LINE.data
  if (dashed) g.ctx.setLineDash([4, 4])
  g.ctx.beginPath()
  g.ctx.moveTo(x, y)
  g.ctx.lineTo(x + 16, y)
  g.ctx.stroke()
  g.ctx.restore()
}

/* ---------------------------------------------------------------------------
   Hero — a 1-D belief, its prediction, and its correction
--------------------------------------------------------------------------- */

const priorMean = 3.4
const priorSigma = 1.5

const gaussianBelief: FigureSpec = {
  id: 'amr07-gaussian-belief',
  title: 'One dimension of belief, before and after a fix',
  summary:
    'A one-dimensional Gaussian belief. The prior is wide, motion shifts the mean and adds variance, and a range measurement multiplies the prediction by a likelihood. The posterior is the product, and the Kalman gain sets how far the mean moves.',
  controls: [
    { kind: 'Slider', id: 'move', label: 'Driven distance Δx', min: 0, max: 2.4, step: 0.1, value: 1.4, unit: 'm' },
    { kind: 'Slider', id: 'z', label: 'Measured position z', min: 2, max: 8, step: 0.1, value: 5.6, unit: 'm' },
    { kind: 'Slider', id: 'sigma', label: 'Sensor noise σ', min: 0.2, max: 1.6, step: 0.1, value: 0.8, unit: 'm' },
  ],
  frames: [
    {
      caption: 'Before the robot moves: the prior is a Gaussian around the last fix, with σ = 1.5 m.',
      t: 0,
      params: { move: 0, z: 5.4, sigma: 0.8 },
    },
    {
      caption: 'Motion shifts the mean and adds process noise, so the predicted curve is wider than the prior.',
      t: 0.5,
      params: { move: 1.4, z: 5.4, sigma: 0.8 },
    },
    {
      caption: 'The measurement multiplies the prediction by a narrow likelihood: the posterior contracts and the mean moves toward z.',
      t: 1,
      params: { move: 1.4, z: 5.6, sigma: 0.35 },
    },
  ],
  height: (w) => (w < 560 ? 272 : 306),
  probe: true,
  draw: (g, params, frame) => {
    const move = numParam(params, 'move', 1.4)
    const z = numParam(params, 'z', 5.6)
    const sensor = numParam(params, 'sigma', 0.8)

    const predMean = priorMean + move
    const process = 0.35 + 0.15 * move
    const predSigma = Math.hypot(priorSigma, process)
    const gain = (predSigma * predSigma) / (predSigma * predSigma + sensor * sensor)
    const postSigma = Math.sqrt((1 - gain) * predSigma * predSigma)
    const postMean = predMean + gain * (z - predMean)

    const top = figureClaim(
      g,
      'A belief is a curve; a measurement is a second curve',
      'A belief is a curve',
      frame.t < 0.25
        ? `prior σ ${priorSigma.toFixed(2)} m`
        : frame.t < 0.75
          ? `predicted σ ${predSigma.toFixed(2)} m`
          : `posterior σ ${postSigma.toFixed(2)} m · K ${gain.toFixed(2)}`,
      frame.t < 0.25
        ? `prior σ ${priorSigma.toFixed(2)} m`
        : frame.t < 0.75
          ? `σ ${predSigma.toFixed(2)} m`
          : `σ ${postSigma.toFixed(2)} m`,
    )

    const left = 42
    const right = g.w - 26
    const baseline = g.h - 38
    const plotTop = top + 32
    const plotH = Math.max(60, baseline - plotTop)
    const xOf = (x: number): number => left + (x / 10) * (right - left)
    const yOf = (density: number): number => baseline - density * plotH * 0.86

    /* Meter grid and baseline */
    for (let m = 0; m <= 10; m += 1) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.grid
      g.ctx.lineWidth = Plot.LINE.contour
      g.ctx.beginPath()
      g.ctx.moveTo(xOf(m), plotTop)
      g.ctx.lineTo(xOf(m), baseline)
      g.ctx.stroke()
      g.ctx.restore()
    }
    hline(g, left, right, baseline, Plot.COLOR.rule)
    for (let m = 0; m <= 10; m += 2) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.tick
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(xOf(m), baseline)
      g.ctx.lineTo(xOf(m), baseline + 4)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, `${m}`, xOf(m), baseline + 13, 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500)
    }
    sans(g, 'position x (m)', left, baseline + 28, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)

    const revealPred = clamp01((frame.t - 0.04) / 0.42)
    const revealLike = clamp01((frame.t - 0.38) / 0.3)
    const revealPost = clamp01((frame.t - 0.72) / 0.28)

    const curve = (
      mu: number,
      sigma: number,
      color: string,
      dashed: boolean,
      alpha: number,
      fill: boolean,
      heightScale = 1,
    ): void => {
      if (alpha <= 0.01) return
      g.ctx.save()
      g.ctx.globalAlpha = alpha
      g.ctx.strokeStyle = color
      g.ctx.lineWidth = dashed ? Plot.LINE.guide : Plot.LINE.data
      if (dashed) g.ctx.setLineDash([5, 4])
      g.ctx.beginPath()
      for (let i = 0; i <= 180; i += 1) {
        const x = (10 * i) / 180
        const density = Math.exp(-0.5 * ((x - mu) / sigma) ** 2) * heightScale
        const px = xOf(x)
        const py = yOf(density)
        if (i === 0) g.ctx.moveTo(px, py)
        else g.ctx.lineTo(px, py)
      }
      g.ctx.stroke()
      if (fill) {
        g.ctx.lineTo(xOf(10), baseline)
        g.ctx.lineTo(xOf(0), baseline)
        g.ctx.closePath()
        g.ctx.fillStyle = Plot.tint(color, 0.3, 0.15)
        g.ctx.fill()
      }
      g.ctx.restore()
    }

    /* Prior, always present */
    curve(priorMean, priorSigma, Plot.COLOR.muted, true, 0.85, false)
    /* Prediction */
    curve(predMean, predSigma, Plot.COLOR.accent, true, revealPred, false)
    /* Likelihood of the measurement, scaled so it sits below the belief */
    curve(z, sensor, Plot.COLOR.counter, true, revealLike * 0.95, false, 0.56)
    if (revealLike > 0.1 && revealPost < 0.4) {
      sans(g, 'likelihood', xOf(z), yOf(0.56) - 10, 'center', Plot.COLOR.counter, Plot.SIZE.tick, 600, true)
    }
    /* Posterior */
    curve(postMean, postSigma, Plot.COLOR.system, false, revealPost, true)

    /* Peaks and their means */
    const peak = (mu: number, color: string, alpha: number, label: string): void => {
      if (alpha <= 0.01) return
      const px = xOf(mu)
      const py = yOf(1)
      g.ctx.save()
      g.ctx.globalAlpha = alpha
      g.ctx.fillStyle = color
      g.ctx.beginPath()
      g.ctx.arc(px, py, 3.2, 0, TAU)
      g.ctx.fill()
      g.ctx.restore()
      if (label.length > 0) sans(g, label, px, py + 15, 'center', color, Plot.SIZE.tick, 600, true)
    }
    peak(priorMean, Plot.COLOR.muted, 0.85, 'prior')
    peak(predMean, Plot.COLOR.accent, revealPred, '')
    peak(postMean, Plot.COLOR.system, revealPost, '')

    /* Measurement marker */
    if (revealLike > 0.02) {
      const mx = xOf(z)
      g.ctx.save()
      g.ctx.globalAlpha = revealLike * 0.8
      g.ctx.strokeStyle = Plot.COLOR.counter
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([2, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(mx, baseline)
      g.ctx.lineTo(mx, plotTop + 6)
      g.ctx.stroke()
      g.ctx.restore()
      g.ctx.save()
      g.ctx.globalAlpha = revealLike
      g.ctx.fillStyle = Plot.COLOR.counter
      g.ctx.beginPath()
      g.ctx.moveTo(mx, baseline - 7)
      g.ctx.lineTo(mx - 4, baseline)
      g.ctx.lineTo(mx + 4, baseline)
      g.ctx.closePath()
      g.ctx.fill()
      g.ctx.restore()
      sans(g, `z ${z.toFixed(1)}`, mx + 6, baseline - 20, 'left', Plot.COLOR.counter, Plot.SIZE.tick, 600, true)
    }

    /* Legend, top-left inside the plate */
    const narrow = g.w < 520
    const entries: Array<readonly [string, string, boolean]> = [
      ['prior', Plot.COLOR.muted, true],
    ]
    if (revealPred > 0.05) entries.push([narrow ? 'motion' : 'after motion', Plot.COLOR.accent, true])
    if (revealPost > 0.05) entries.push([narrow ? 'posterior' : 'after measurement', Plot.COLOR.system, false])
    let lx = left - 26
    const ly = top + 12
    entries.forEach(([label, color, dashed]) => {
      swatch(g, lx, ly, color, dashed)
      sans(g, label, lx + 21, ly, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
      lx += 21 + Plot.measure(g.ctx, label, Plot.SIZE.tick, 500) + 18
    })

    /* The gain, as a number on the plate, only once the correction is shown */
    if (revealPost > 0.2) {
      mathText(g, `K = ${gain.toFixed(2)}`, right, baseline - 12, 'right', Plot.COLOR.ink, Plot.SIZE.tick, Plot.MONO, 600)
    }

    /* Probe: the height of the visible belief at the pointer */
    if (frame.pointer.inside && frame.pointer.x >= left && frame.pointer.x <= right) {
      const x = ((frame.pointer.x - left) / (right - left)) * 10
      const probeMu = revealPost > 0.2 ? postMean : revealPred > 0.2 ? predMean : priorMean
      const probeSigma = revealPost > 0.2 ? postSigma : revealPred > 0.2 ? predSigma : priorSigma
      const probeColor = revealPost > 0.2 ? Plot.COLOR.system : revealPred > 0.2 ? Plot.COLOR.accent : Plot.COLOR.muted
      const density = Math.exp(-0.5 * ((x - probeMu) / probeSigma) ** 2)
      const px = xOf(x)
      const py = yOf(density)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.globalAlpha = 0.45
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([2, 3])
      g.ctx.beginPath()
      g.ctx.moveTo(px, plotTop)
      g.ctx.lineTo(px, baseline)
      g.ctx.stroke()
      g.ctx.restore()
      g.ctx.save()
      g.ctx.fillStyle = probeColor
      g.ctx.beginPath()
      g.ctx.arc(px, py, 3.4, 0, TAU)
      g.ctx.fill()
      g.ctx.restore()
      const label = `x ${x.toFixed(1)} m · ${density.toFixed(2)} of peak`
      const labelW = Plot.measure(g.ctx, label, Plot.SIZE.tick, 600)
      const labelX = Math.min(right - labelW, Math.max(left + 4, px + 10))
      sans(g, label, labelX, plotTop + 4, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
    }
  },
}

/* ---------------------------------------------------------------------------
   A range-bearing fix cuts the covariance ellipse
--------------------------------------------------------------------------- */

type Cov2 = Readonly<{ a: number; b: number; c: number }>

const covFromAxes = (major: number, minor: number, phi: number): Cov2 => {
  const cos = Math.cos(phi)
  const sin = Math.sin(phi)
  return {
    a: major * major * cos * cos + minor * minor * sin * sin,
    b: (major * major - minor * minor) * sin * cos,
    c: major * major * sin * sin + minor * minor * cos * cos,
  }
}

const eig2 = (p: Cov2): Readonly<{ l1: number; l2: number; angle: number }> => {
  const mean = (p.a + p.c) / 2
  const half = (p.a - p.c) / 2
  const disc = Math.hypot(half, p.b)
  return {
    l1: mean + disc,
    l2: Math.max(1e-6, mean - disc),
    angle: 0.5 * Math.atan2(2 * p.b, p.a - p.c),
  }
}

const det2 = (p: Cov2): number => Math.max(1e-9, p.a * p.c - p.b * p.b)

const sigmaAlong = (p: Cov2, ux: number, uy: number): number =>
  Math.sqrt(Math.max(0, ux * ux * p.a + 2 * ux * uy * p.b + uy * uy * p.c))

const covarianceFix: FigureSpec = {
  id: 'amr07-covariance-fix',
  title: 'A range-bearing fix cuts the ellipse across the bearing',
  summary:
    'A top view of a robot whose pose covariance is long along the aisle after a drive. A range-bearing measurement to a known pillar shrinks the ellipse, most sharply along the range direction and least sharply across it. Scatter points show the samples behind the ellipse.',
  controls: [
    {
      kind: 'Radio',
      name: 'show',
      label: 'Covariance',
      options: [
        { value: 'prior', label: 'Prior' },
        { value: 'both', label: 'Both' },
        { value: 'posterior', label: 'Posterior' },
      ],
    },
    { kind: 'Slider', id: 'sigmaR', label: 'Range σ', min: 0.1, max: 1.2, step: 0.05, value: 0.5, unit: 'm' },
    { kind: 'Slider', id: 'sigmaB', label: 'Bearing σ', min: 1, max: 15, step: 0.5, value: 5, unit: '°' },
  ],
  frames: [
    {
      caption: 'After the drive the 1σ ellipse is long along the aisle: position across the aisle is known much better than position along it.',
      t: 0,
      params: { show: 'prior', sigmaR: 0.9, sigmaB: 10 },
    },
    {
      caption: 'The range-bearing fix is a second constraint. The dashed ray is the direction the sensor measured; the ellipse must shrink around it.',
      t: 0,
      params: { show: 'both', sigmaR: 0.3, sigmaB: 8 },
    },
    {
      caption: 'The posterior is small and tilted: sharp along the range, weaker across the bearing. The fix is not equally informative in every direction.',
      t: 0,
      params: { show: 'posterior', sigmaR: 0.15, sigmaB: 6 },
    },
  ],
  height: (w) => (w < 560 ? 220 : 344),
  probe: true,
  draw: (g, params, frame) => {
    const show = strParam(params, 'show', 'both')
    const sigmaR = numParam(params, 'sigmaR', 0.5)
    const sigmaB = (numParam(params, 'sigmaB', 5) * Math.PI) / 180

    const worldW = 18
    const worldH = 6
    const robot = { x: 5.2, y: 2.5 }
    const landmark = { x: 14.0, y: 4.3 }

    const dxh = landmark.x - robot.x
    const dyh = landmark.y - robot.y
    const range = Math.hypot(dxh, dyh)
    const hx = dxh / range
    const hy = dyh / range

    const prior = covFromAxes(1.8, 0.45, -0.08)

    /* EKF-style linearised range-bearing update, state [x, y]. */
    const hbx = -dyh / (range * range)
    const hby = dxh / (range * range)
    const hp11 = hx * prior.a + hy * prior.b
    const hp12 = hx * prior.b + hy * prior.c
    const hp21 = hbx * prior.a + hby * prior.b
    const hp22 = hbx * prior.b + hby * prior.c
    const s11 = hp11 * hx + hp12 * hy + sigmaR * sigmaR
    const s12 = hp11 * hbx + hp12 * hby
    const s22 = hp21 * hbx + hp22 * hby + sigmaB * sigmaB
    const detS = s11 * s22 - s12 * s12
    const pht11 = prior.a * hx + prior.b * hy
    const pht12 = prior.a * hbx + prior.b * hby
    const pht21 = prior.b * hx + prior.c * hy
    const pht22 = prior.b * hbx + prior.c * hby
    const k11 = (pht11 * s22 - pht12 * s12) / detS
    const k12 = (-pht11 * s12 + pht12 * s11) / detS
    const k21 = (pht21 * s22 - pht22 * s12) / detS
    const k22 = (-pht21 * s12 + pht22 * s11) / detS
    const kh11 = k11 * hx + k12 * hbx
    const kh12 = k11 * hy + k12 * hby
    const kh21 = k21 * hx + k22 * hbx
    const kh22 = k21 * hy + k22 * hby
    const post: Cov2 = {
      a: (1 - kh11) * prior.a - kh12 * prior.b,
      b: 0.5 * ((1 - kh11) * prior.b - kh12 * prior.c + (1 - kh22) * prior.b - kh21 * prior.a),
      c: (1 - kh22) * prior.c - kh21 * prior.b,
    }
    const postSafe: Cov2 = (() => {
      const a = Math.max(1e-4, post.a)
      const c = Math.max(1e-4, post.c)
      const limit = 0.999 * Math.sqrt(a * c)
      return { a, b: Math.max(-limit, Math.min(limit, post.b)), c }
    })()

    const areaPrior = Math.PI * Math.sqrt(det2(prior))
    const areaPost = Math.PI * Math.sqrt(det2(postSafe))
    const areaReadout =
      show === 'prior'
        ? `prior 1σ area ${areaPrior.toFixed(2)} m²`
        : show === 'posterior'
          ? `posterior 1σ area ${areaPost.toFixed(2)} m²`
          : `1σ area ${areaPrior.toFixed(2)} → ${areaPost.toFixed(2)} m²`

    const top = figureClaim(
      g,
      'A fix cuts the ellipse across the bearing',
      'A fix cuts the ellipse',
      areaReadout,
      show === 'prior'
        ? `area ${areaPrior.toFixed(2)} m²`
        : show === 'posterior'
          ? `area ${areaPost.toFixed(2)} m²`
          : `area ${areaPrior.toFixed(2)} → ${areaPost.toFixed(2)} m²`,
    )

    const boxLeft = 30
    const boxRight = g.w - 30
    const boxTop = top + 24
    const boxBottom = g.h - 30
    const scale = Math.max(8, Math.min((boxRight - boxLeft) / worldW, (boxBottom - boxTop) / worldH))
    const drawW = worldW * scale
    const drawH = worldH * scale
    const ox = boxLeft + (boxRight - boxLeft - drawW) / 2
    const oy = boxTop + (boxBottom - boxTop - drawH) / 2
    const px = (x: number): number => ox + x * scale
    const py = (y: number): number => oy + drawH - y * scale

    /* Aisle walls and floor grid */
    for (let m = 0; m <= worldW; m += 2) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.grid
      g.ctx.lineWidth = Plot.LINE.contour
      g.ctx.beginPath()
      g.ctx.moveTo(px(m), py(0))
      g.ctx.lineTo(px(m), py(worldH))
      g.ctx.stroke()
      g.ctx.restore()
    }
    hline(g, px(0), px(worldW), py(1.0), Plot.COLOR.rule)
    hline(g, px(0), px(worldW), py(5.0), Plot.COLOR.rule)
    sans(g, 'aisle wall', px(0) + 4, py(5.0) - 9, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)

    /* Measurement ray */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.counter
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([4, 5])
    g.ctx.beginPath()
    g.ctx.moveTo(px(robot.x), py(robot.y))
    g.ctx.lineTo(px(landmark.x), py(landmark.y))
    g.ctx.stroke()
    g.ctx.restore()

    /* Landmark */
    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.reference, 0.5, 0.4)
    g.ctx.strokeStyle = Plot.COLOR.reference
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    g.ctx.arc(px(landmark.x), py(landmark.y), 7, 0, TAU)
    g.ctx.fill()
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'landmark', px(landmark.x) + 11, py(landmark.y) - 10, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)

    /* Scatter samples from the prior and the posterior */
    const scatter = (p: Cov2, count: number, color: string, alpha: number): void => {
      const eig = eig2(p)
      const cos = Math.cos(eig.angle)
      const sin = Math.sin(eig.angle)
      for (let i = 0; i < count; i += 1) {
        const g1 = gaussianSample(i, 7)
        const g2 = gaussianSample(i, 11)
        const wx = robot.x + g1 * Math.sqrt(eig.l1) * cos - g2 * Math.sqrt(eig.l2) * sin
        const wy = robot.y + g1 * Math.sqrt(eig.l1) * sin + g2 * Math.sqrt(eig.l2) * cos
        if (wx < 0 || wx > worldW || wy < 0.6 || wy > 5.4) continue
        g.ctx.save()
        g.ctx.fillStyle = Plot.tint(color, 0.5, alpha)
        g.ctx.beginPath()
        g.ctx.arc(px(wx), py(wy), 2.1, 0, TAU)
        g.ctx.fill()
        g.ctx.restore()
      }
    }

    /* 1σ ellipse */
    const ellipse = (p: Cov2, color: string, dashed: boolean, fill: boolean, alpha: number): void => {
      const eig = eig2(p)
      const rx = Math.max(1.4, 2 * Math.sqrt(eig.l1) * scale)
      const ry = Math.max(1.4, 2 * Math.sqrt(eig.l2) * scale)
      g.ctx.save()
      g.ctx.globalAlpha = alpha
      g.ctx.strokeStyle = color
      g.ctx.lineWidth = dashed ? Plot.LINE.guide : Plot.LINE.data
      if (dashed) g.ctx.setLineDash([5, 4])
      g.ctx.beginPath()
      g.ctx.ellipse(px(robot.x), py(robot.y), rx, ry, -eig.angle, 0, TAU)
      if (fill) {
        g.ctx.fillStyle = Plot.tint(color, 0.25, 0.13)
        g.ctx.fill()
      }
      g.ctx.stroke()
      g.ctx.restore()
    }

    const showPrior = show !== 'posterior'
    const showPost = show !== 'prior'

    if (showPrior) {
      scatter(prior, 80, Plot.COLOR.muted, 0.5)
      ellipse(prior, Plot.COLOR.muted, true, false, 0.95)
    }
    if (showPost) {
      scatter(postSafe, 70, Plot.COLOR.system, 0.45)
      ellipse(postSafe, Plot.COLOR.system, false, true, 1)
    }

    /* Robot */
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.ink
    g.ctx.beginPath()
    g.ctx.arc(px(robot.x), py(robot.y), 5, 0, TAU)
    g.ctx.fill()
    g.ctx.restore()
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.ink
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.beginPath()
    g.ctx.moveTo(px(robot.x), py(robot.y))
    g.ctx.lineTo(px(robot.x + Math.cos(0.15) * 0.9), py(robot.y + Math.sin(0.15) * 0.9))
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'robot', px(robot.x) - 9, py(robot.y) - 15, 'right', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)

    /* Legend */
    const legendY = top + 12
    let lx = 16
    if (showPrior) {
      swatch(g, lx, legendY, Plot.COLOR.muted, true)
      sans(g, 'prior 1σ', lx + 21, legendY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
      lx += 21 + Plot.measure(g.ctx, 'prior 1σ', Plot.SIZE.tick, 500) + 16
    }
    if (showPost) {
      swatch(g, lx, legendY, Plot.COLOR.system, false)
      sans(g, 'posterior 1σ', lx + 21, legendY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    }

    /* Probe: the 2σ extent along whatever direction the pointer names. */
    if (frame.pointer.inside) {
      const wx = (frame.pointer.x - ox) / scale
      const wy = worldH - (frame.pointer.y - oy) / scale
      if (wx >= 0 && wx <= worldW && wy >= 0 && wy <= worldH) {
        const ux = wx - robot.x
        const uy = wy - robot.y
        const len = Math.hypot(ux, uy)
        if (len > 0.3) {
          const sigma = sigmaAlong(showPost ? postSafe : prior, ux / len, uy / len)
          const reach = 2 * sigma
          g.ctx.save()
          g.ctx.strokeStyle = Plot.COLOR.ink
          g.ctx.lineWidth = Plot.LINE.hair
          g.ctx.setLineDash([3, 3])
          g.ctx.beginPath()
          g.ctx.moveTo(px(robot.x - (ux / len) * reach), py(robot.y - (uy / len) * reach))
          g.ctx.lineTo(px(robot.x + (ux / len) * reach), py(robot.y + (uy / len) * reach))
          g.ctx.stroke()
          g.ctx.restore()
          const probeLabel = `2σ ${reach.toFixed(2)} m along this bearing`
          const probeWidth = Plot.measure(g.ctx, probeLabel, Plot.SIZE.tick, 600)
          const lxProbe = Math.min(g.w - probeWidth - 4, Math.max(10, frame.pointer.x + 12))
          const lyProbe = Math.max(top + 24, Math.min(g.h - 12, frame.pointer.y - 10))
          sans(
            g,
            probeLabel,
            lxProbe,
            lyProbe,
            'left',
            Plot.COLOR.ink,
            Plot.SIZE.tick,
            600,
            true,
          )
        }
      }
    }
  },
}

/* ---------------------------------------------------------------------------
   Convergence — error falls until the model sets the floor
--------------------------------------------------------------------------- */

const convergence = curveFigure({
  id: 'amr07-convergence',
  ambient: true,
  title: 'Error falls to a model floor',
  summary:
    'Position error over filter steps. Dead reckoning grows without bound. The Kalman filter falls toward a steady floor set by the process and measurement noise, and a biased EKF settles above it. The floor moves with the process-noise slider.',
  xLabel: 'filter step',
  yLabel: 'position error (m)',
  xDomain: [0, 60],
  yDomain: [0, 2.4],
  controls: [
    { kind: 'Slider', id: 'q', label: 'Process noise q', min: 0.002, max: 0.08, step: 0.002, value: 0.012, unit: 'm²' },
  ],
  series: (params) => {
    const q = numParam(params, 'q', 0.012)
    const floor = 0.06 + 6 * q
    return [
      {
        label: 'odometry only',
        color: 'muted',
        dashed: true,
        fn: (x) => 0.62 + 0.028 * x,
      },
      {
        label: 'Kalman',
        color: 'system',
        fn: (x) => floor + 1.15 / Math.sqrt(1 + 0.16 * x),
      },
      {
        label: 'EKF, biased model',
        color: 'counter',
        fn: (x) => floor * 1.15 + 0.28 + 1.15 / Math.sqrt(1 + 0.16 * x),
      },
    ]
  },
  readout: (params) => {
    const q = numParam(params, 'q', 0.012)
    const floor = 0.06 + 6 * q
    return { wide: `steady floor ${floor.toFixed(2)} m · q ${q.toFixed(3)} m²`, narrow: `floor ${floor.toFixed(2)} m` }
  },
  probe: (x, params) => {
    const q = numParam(params, 'q', 0.012)
    const floor = 0.06 + 6 * q
    const error = floor + 1.15 / Math.sqrt(1 + 0.16 * x)
    return `step ${Math.round(x)} · ${error.toFixed(2)} m`
  },
  frames: [
    {
      caption: 'With little process noise the filter trusts its model and settles low — until the model is wrong.',
      t: 0,
      params: { q: 0.004 },
    },
    {
      caption: 'More process noise admits that the wheels slip. The floor rises, and the filter follows the sensor more closely.',
      t: 0,
      params: { q: 0.02 },
    },
    {
      caption: 'At q = 0.07 the error is dominated by the model rather than by the number of measurements.',
      t: 0,
      params: { q: 0.07 },
    },
  ],
})

export const figures07: ReadonlyArray<FigureSpec> = [gaussianBelief, covarianceFix, convergence]
