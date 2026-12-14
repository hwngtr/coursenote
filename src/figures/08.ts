/* Figure set for Lecture 08 — Monte Carlo localisation.
 *
 * Three plates: a weighted particle cloud, a one-dimensional corridor with
 * doors and a particle histogram, and the error curve that trades particles
 * for accuracy. All geometry is hand-written.
 */

import { Plot } from './kernel'
import { hline, numParam, sans } from './plate'
import { curveFigure, figureClaim, gaussianSample, particleFigure } from './archetypes'
import type { FigureSpec } from './types'

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value))

/* ---------------------------------------------------------------------------
   Hero — the cloud of weighted hypotheses
--------------------------------------------------------------------------- */

const particleCloud = particleFigure({
  id: 'amr08-particle-cloud',
  title: 'A cloud of weighted hypotheses',
  summary:
    'A two-dimensional particle cloud. The count slider changes how finely the belief is sampled; the spread slider changes how uncertain it is. A broad cloud after motion contracts after a measurement and a resample.',
  count: { kind: 'Slider', id: 'count', label: 'Particles N', min: 80, max: 900, step: 20, value: 600, unit: '' },
  spread: { kind: 'Slider', id: 'spread', label: 'Cloud spread', min: 0.15, max: 1.5, step: 0.05, value: 1.2, unit: '×' },
  frames: [
    {
      caption: 'No prior: the particles cover the aisle, and every hypothesis starts with the same weight.',
      t: 0,
      params: { count: 700, spread: 1.2 },
    },
    {
      caption: 'After motion every particle is pushed through the motion model, so the cloud broadens around the same estimate.',
      t: 0,
      params: { count: 700, spread: 1.45 },
    },
    {
      caption: 'After the door measurement and a resample, the cloud contracts onto the hypotheses that predicted the door.',
      t: 0,
      params: { count: 700, spread: 0.32 },
    },
  ],
  height: (w) => (w < 560 ? 290 : 318),
  center: () => [0.5, 0.5],
  readout: (params) => {
    const count = Math.round(numParam(params, 'count', 600))
    const spread = numParam(params, 'spread', 1.2)
    return {
      wide: `${count} particles · spread ×${spread.toFixed(2)}`,
      narrow: `${count} · ×${spread.toFixed(2)}`,
    }
  },
})

/* ---------------------------------------------------------------------------
   The corridor — a histogram of particles, reweighted and resampled
--------------------------------------------------------------------------- */

const DOORS = [4, 8, 12, 16] as const
const TRUE_X = 9.9
const DOOR_RANGE = 2.1
const CORRIDOR = 20
const BINS = 56

const likelihoodAt = (x: number, sigma: number): number => {
  let sum = 0
  for (const door of DOORS) {
    const peak = door - DOOR_RANGE
    sum += Math.exp(-0.5 * ((x - peak) / sigma) ** 2)
  }
  return sum
}

const particleSet = (count: number): ReadonlyArray<number> => {
  const xs: Array<number> = []
  for (let i = 0; i < count; i += 1) {
    const x = 9.9 + 1.2 * gaussianSample(i, 3)
    xs.push(Math.max(0.35, Math.min(19.65, x)))
  }
  return xs
}

const normalisedWeights = (xs: ReadonlyArray<number>, sigma: number): ReadonlyArray<number> => {
  const raw = xs.map((x) => likelihoodAt(x, sigma) + 1e-6)
  const total = raw.reduce((sum, w) => sum + w, 0)
  return raw.map((w) => w / total)
}

const resample = (xs: ReadonlyArray<number>, weights: ReadonlyArray<number>): ReadonlyArray<number> => {
  const out: Array<number> = []
  let index = 0
  let cumulative = weights[0] ?? 0
  for (let k = 0; k < xs.length; k += 1) {
    const u = (k + 0.5) / xs.length
    while (u > cumulative && index < xs.length - 1) {
      index += 1
      cumulative += weights[index] ?? 0
    }
    out.push(xs[index] ?? 0)
  }
  return out
}

const meanAndSd = (xs: ReadonlyArray<number>, weights?: ReadonlyArray<number>): Readonly<{ mean: number; sd: number }> => {
  const n = xs.length
  let mean = 0
  for (let i = 0; i < n; i += 1) {
    const w = weights ? (weights[i] ?? 0) : 1 / n
    mean += w * (xs[i] ?? 0)
  }
  let variance = 0
  for (let i = 0; i < n; i += 1) {
    const w = weights ? (weights[i] ?? 0) : 1 / n
    const d = (xs[i] ?? 0) - mean
    variance += w * d * d
  }
  return { mean, sd: Math.sqrt(Math.max(0, variance)) }
}

const effectiveSampleSize = (weights: ReadonlyArray<number>): number =>
  1 / Math.max(1e-9, weights.reduce((sum, w) => sum + w * w, 0))

const histogram = (xs: ReadonlyArray<number>, weights?: ReadonlyArray<number>): ReadonlyArray<number> => {
  const bins = new Array<number>(BINS).fill(0)
  const n = xs.length
  for (let i = 0; i < n; i += 1) {
    const x = xs[i] ?? 0
    const b = Math.min(BINS - 1, Math.max(0, Math.floor((x / CORRIDOR) * BINS)))
    const w = weights ? (weights[i] ?? 0) : 1 / n
    bins[b] = (bins[b] ?? 0) + w
  }
  return bins
}

const corridor: FigureSpec = {
  id: 'amr08-corridor',
  title: 'Doors decide which particles survive',
  summary:
    'A one-dimensional corridor with four doors. Particles are drawn as a histogram along the corridor. The red curve is the likelihood of the measured door range; its peaks sit at fixed offsets before each door. Reweighting and resampling leave the cluster that the prior already favoured.',
  controls: [
    { kind: 'Slider', id: 'count', label: 'Particles N', min: 60, max: 600, step: 20, value: 420, unit: '' },
    { kind: 'Slider', id: 'sigma', label: 'Range σ', min: 0.2, max: 2, step: 0.1, value: 0.7, unit: 'm' },
  ],
  frames: [
    {
      caption: 'After motion the belief is broad: several door offsets are still plausible, and the histogram is smooth.',
      t: 0,
      params: { count: 420, sigma: 1.4 },
    },
    {
      caption: 'The range reading reweights every particle. Peaks appear where a door would produce this reading; the prior decides which peak is heaviest.',
      t: 0.5,
      params: { count: 420, sigma: 0.7 },
    },
    {
      caption: 'Resampling copies the heavy particles and drops the rest: one cluster at 9.9 m survives, with the 5.9 m hypothesis nearly erased.',
      t: 1,
      params: { count: 420, sigma: 0.7 },
    },
  ],
  height: (w) => (w < 560 ? 300 : 332),
  probe: true,
  draw: (g, params, frame) => {
    const count = Math.round(numParam(params, 'count', 420))
    const sigma = numParam(params, 'sigma', 0.7)
    const xs = particleSet(count)
    const weights = normalisedWeights(xs, sigma)
    const resampled = resample(xs, weights)
    const useResampled = frame.t > 0.7
    const showLike = clamp01((frame.t - 0.18) / 0.28)
    const uniform = 1 / Math.max(1, count)
    const activeWeights = xs.map((_, index) => (1 - showLike) * uniform + showLike * (weights[index] ?? 0))

    const activeXs = useResampled ? resampled : xs
    const stats = useResampled ? meanAndSd(activeXs) : meanAndSd(xs, activeWeights)
    const ess = effectiveSampleSize(activeWeights)

    const top = figureClaim(
      g,
      'Doors decide which particles survive',
      'Doors decide who survives',
      useResampled
        ? `N ${count} · posterior σ ${stats.sd.toFixed(2)} m`
        : `N ${count} · ESS ${ess.toFixed(0)} of ${count}`,
      useResampled ? `σ ${stats.sd.toFixed(2)} m` : `ESS ${ess.toFixed(0)}`,
    )

    const left = 22
    const right = g.w - 22
    const ceiling = top + 20
    const floor = g.h - 42
    const xOf = (x: number): number => left + (x / CORRIDOR) * (right - left)

    /* Corridor ceiling and floor */
    hline(g, left, right, ceiling, Plot.COLOR.rule)

    /* Door lines and labels */
    for (const door of DOORS) {
      const x = xOf(door)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([3, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(x, ceiling)
      g.ctx.lineTo(x, floor)
      g.ctx.stroke()
      g.ctx.restore()
      if (g.w >= 340) {
        sans(g, `D${DOORS.indexOf(door) + 1}`, x, ceiling - 10, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
      }
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.muted
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(x - 3, ceiling)
      g.ctx.lineTo(x + 3, ceiling)
      g.ctx.stroke()
      g.ctx.restore()
    }

    /* Histogram inside the corridor */
    const weightsForBins = useResampled ? undefined : activeWeights
    const bins = histogram(activeXs, weightsForBins)
    const maxMass = Math.max(1e-9, ...bins)
    const barMax = (floor - ceiling) * 0.74
    const binWidth = (right - left) / BINS
    bins.forEach((mass, index) => {
      const h = (mass / maxMass) * barMax
      if (h < 0.4) return
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(useResampled ? Plot.COLOR.accent : Plot.COLOR.system, 0.5, useResampled ? 0.42 : 0.36)
      g.ctx.fillRect(left + index * binWidth + 0.5, floor - h, Math.max(1, binWidth - 1), h)
      g.ctx.restore()
    })

    /* Individual ticks at the floor, so the histogram still reads as particles */
    const stride = Math.max(1, Math.floor(activeXs.length / 80))
    for (let i = 0; i < activeXs.length; i += stride) {
      const x = xOf(activeXs[i] ?? 0)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.tint(Plot.COLOR.ink, 0.35, 0.4)
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(x, floor - 3)
      g.ctx.lineTo(x, floor + 2)
      g.ctx.stroke()
      g.ctx.restore()
    }

    /* Likelihood curve */
    if (showLike > 0.02) {
      let peak = 1
      for (let x = 0; x <= CORRIDOR; x += 0.05) peak = Math.max(peak, likelihoodAt(x, sigma))
      g.ctx.save()
      g.ctx.globalAlpha = showLike
      g.ctx.strokeStyle = Plot.COLOR.counter
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.setLineDash([5, 4])
      g.ctx.beginPath()
      for (let i = 0; i <= 320; i += 1) {
        const x = (CORRIDOR * i) / 320
        const y = floor - (likelihoodAt(x, sigma) / peak) * (floor - ceiling) * 0.52
        if (i === 0) g.ctx.moveTo(xOf(x), y)
        else g.ctx.lineTo(xOf(x), y)
      }
      g.ctx.stroke()
      g.ctx.restore()
      sans(
        g,
        g.w < 620 ? 'p(z|x)' : 'p(z|x) · peaks 2.1 m before each door',
        16,
        g.w < 620 ? 30 : 16,
        'left',
        Plot.COLOR.counter,
        Plot.SIZE.tick,
        600,
        true,
      )
    }

    /* Floor and ruler */
    hline(g, left, right, floor, Plot.COLOR.rule)
    for (let m = 0; m <= CORRIDOR; m += 4) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.tick
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(xOf(m), floor)
      g.ctx.lineTo(xOf(m), floor + 4)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, m === CORRIDOR ? `${m} m` : `${m}`, xOf(m), floor + 24, 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500)
    }

    /* Robot at the true pose, between the doors */
    const rx = xOf(TRUE_X)
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.counter
    g.ctx.beginPath()
    g.ctx.moveTo(rx, floor - 11)
    g.ctx.lineTo(rx - 5, floor - 1)
    g.ctx.lineTo(rx + 5, floor - 1)
    g.ctx.closePath()
    g.ctx.fill()
    g.ctx.restore()
    sans(
      g,
      g.w < 420 ? 'R' : 'robot',
      rx + (g.w < 420 ? 7 : 9),
      floor - 8,
      'left',
      Plot.COLOR.counter,
      Plot.SIZE.tick,
      600,
      true,
    )

    /* Probe: the position under the pointer, its bin count and likelihood */
    if (frame.pointer.inside && frame.pointer.x >= left && frame.pointer.x <= right) {
      const x = ((frame.pointer.x - left) / (right - left)) * CORRIDOR
      const bin = Math.min(BINS - 1, Math.max(0, Math.floor((x / CORRIDOR) * BINS)))
      const mass = bins[bin] ?? 0
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.globalAlpha = 0.45
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([2, 3])
      g.ctx.beginPath()
      g.ctx.moveTo(xOf(x), ceiling)
      g.ctx.lineTo(xOf(x), floor)
      g.ctx.stroke()
      g.ctx.restore()
      const like = showLike > 0.05 ? ` · p ${(likelihoodAt(x, sigma) / Math.max(1e-6, likelihoodAt(TRUE_X, sigma))).toFixed(2)}` : ''
      const label = `x ${x.toFixed(1)} m · mass ${(mass * 100).toFixed(0)}%${like}`
      const labelW = Plot.measure(g.ctx, label, Plot.SIZE.tick, 600)
      const labelX = Math.min(right - labelW, Math.max(left + 4, xOf(x) + 10))
      sans(g, label, labelX, ceiling + 28, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
    }
  },
}

/* ---------------------------------------------------------------------------
   Error against particle count
--------------------------------------------------------------------------- */

const errorParticles = curveFigure({
  id: 'amr08-error-particles',
  title: 'Error falls as 1 over root N',
  summary:
    'Position error against the number of particles on a logarithmic axis. Both curves fall as 1 over the square root of N until they reach a floor set by the sensor noise. A two-dimensional hall needs more particles than a one-dimensional corridor for the same error.',
  xLabel: 'log₁₀ particles N',
  yLabel: 'position error (m)',
  xDomain: [1.7, 4.7],
  yDomain: [0, 2.2],
  controls: [
    { kind: 'Slider', id: 'sigma', label: 'Sensor σ', min: 0.2, max: 1.6, step: 0.1, value: 0.6, unit: 'm' },
  ],
  series: (params) => {
    const sigma = numParam(params, 'sigma', 0.6)
    const floor = 0.04 + 0.45 * sigma
    return [
      {
        label: '1-D corridor',
        color: 'system',
        fn: (x) => floor + 3.0 / Math.sqrt(10 ** x),
      },
      {
        label: '2-D hall',
        color: 'counter',
        fn: (x) => floor + 8.0 / Math.sqrt(10 ** x),
      },
    ]
  },
  readout: (params) => {
    const sigma = numParam(params, 'sigma', 0.6)
    return { wide: `sensor floor ${(0.04 + 0.45 * sigma).toFixed(2)} m`, narrow: `floor ${(0.04 + 0.45 * sigma).toFixed(2)} m` }
  },
  probe: (x, params) => {
    const sigma = numParam(params, 'sigma', 0.6)
    const floor = 0.04 + 0.45 * sigma
    const n = 10 ** x
    const label = n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n)}`
    return `N ${label} · corridor ${(floor + 3.0 / Math.sqrt(n)).toFixed(2)} m`
  },
  frames: [
    {
      caption: 'A good sensor sets a low floor: adding particles past a few thousand buys almost nothing.',
      t: 0,
      params: { sigma: 0.3 },
    },
    {
      caption: 'A noisier sensor raises the floor. The curves flatten sooner because the measurement, not the sampling, is the limit.',
      t: 0,
      params: { sigma: 0.8 },
    },
    {
      caption: 'At σ = 1.6 m the floor dominates the whole practical range: more particles cannot recover what the sensor never measured.',
      t: 0,
      params: { sigma: 1.6 },
    },
  ],
})

export const figures08: ReadonlyArray<FigureSpec> = [particleCloud, corridor, errorParticles]
