/* Figure set for Lecture 12 — local sampling: Buffon's needle, the width of a
   binomial interval, and the 1936 straw poll that mistook reach for truth. */

import { curveFigure } from './archetypes'
import { figureClaim } from './claim'
import { Plot } from './kernel'
import { box, hline, mathText, numParam, sans, strParam } from './plate'
import type { FigureSpec } from './types'

const pseudo = (i: number, salt: number): number => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return v - Math.floor(v)
}

/* ---------------------------------------------------------------------------
   01 — Hero: Buffon's needle
--------------------------------------------------------------------------- */

const NEEDLES = 48

type Dropped = Readonly<{
  cx: number
  cy: number
  angle: number
  crosses: boolean
}>

const buffonPlate: FigureSpec = {
  id: 'cr12-buffon',
  frames: [
    { caption: 'A needle as long as the line spacing: theory says better than one drop in two crosses.', t: 0, params: { b: 1, s: 1 } },
    { caption: 'The deck’s ratio of 0.7 gives P = 0.446; its 25 drops showed 14 crossings, which is high but not impossible.', t: 0, params: { b: 0.7, s: 1 } },
    { caption: 'A short needle on wide lines: crossings are rare, and the same formula still holds.', t: 0, params: { b: 0.35, s: 1.6 } },
  ],
  title: 'Buffon’s needle: geometry without a ruler',
  summary:
    'Needles of length b dropped on parallel lines spaced s apart. The crossing probability is 2b/(πs) while b is at most s. Drag either slider and watch the empirical count move around the theoretical value; hover a needle to inspect its angle.',
  controls: [
    { kind: 'Slider', id: 'b', label: 'Needle length b', min: 0.2, max: 1, step: 0.05, value: 0.7, unit: '' },
    { kind: 'Slider', id: 's', label: 'Line spacing s', min: 1, max: 2, step: 0.05, value: 1, unit: '' },
  ],
  height: (w) => (w < 560 ? 400 : 388),
  probe: true,
  draw: (g, params, frame) => {
    const b = numParam(params, 'b', 0.7)
    const s = numParam(params, 's', 1)
    const theory = (2 * b) / (Math.PI * s)
    const top = figureClaim(
      g,
      'A crossing count turns geometry into a number',
      'Count crossings, get a ratio',
      `P ${theory.toFixed(3)} · b/s ${(b / s).toFixed(2)}`,
      `P ${theory.toFixed(2)}`,
    )

    const pad = 18
    const plotX = pad
    const plotY = top + 6
    const plotW = g.w - pad * 2
    const plotH = g.h - plotY - 56
    const unit = plotH / 4.4
    const gap = unit * s
    const length = unit * b

    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.03, 0.025)
    g.ctx.fillRect(plotX, plotY, plotW, plotH)
    g.ctx.restore()
    box(g, plotX, plotY, plotW, plotH, Plot.COLOR.rule)

    const lines: Array<number> = []
    const count = Math.max(2, Math.floor(plotH / gap))
    for (let k = 0; k < count; k += 1) {
      lines.push(plotY + gap * (k + 0.5))
    }
    for (const y of lines) {
      hline(g, plotX, plotX + plotW, y, Plot.tint(Plot.COLOR.rule, 0.6, 0.9))
    }

    const dropped: Array<Dropped> = []
    let hits = 0
    for (let i = 0; i < NEEDLES; i += 1) {
      const cx = plotX + 10 + pseudo(i, 1) * (plotW - 20)
      const cy = plotY + 10 + pseudo(i, 2) * (plotH - 20)
      const angle = pseudo(i, 3) * Math.PI
      const half = (length / 2) * Math.abs(Math.sin(angle))
      let crosses = false
      for (const y of lines) {
        if (Math.abs(cy - y) <= half) {
          crosses = true
          break
        }
      }
      if (crosses) hits += 1
      dropped.push({ cx, cy, angle, crosses })
    }

    /* Clip to the plot box: long needles at frame 0 used to draw through the
       claim strip and the plate edges. */
    g.ctx.save()
    g.ctx.beginPath()
    g.ctx.rect(plotX, plotY, plotW, plotH)
    g.ctx.clip()
    for (const needle of dropped) {
      const dx = (Math.cos(needle.angle) * length) / 2
      const dy = (Math.sin(needle.angle) * length) / 2
      g.ctx.save()
      g.ctx.strokeStyle = needle.crosses
        ? Plot.tint(Plot.COLOR.system, 0.9, 0.95)
        : Plot.tint(Plot.COLOR.muted, 0.6, 0.55)
      g.ctx.lineWidth = needle.crosses ? Plot.LINE.data : Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(needle.cx - dx, needle.cy - dy)
      g.ctx.lineTo(needle.cx + dx, needle.cy + dy)
      g.ctx.stroke()
      g.ctx.restore()
    }
    g.ctx.restore()

    const sample = hits / NEEDLES
    sans(g, 'crossing', plotX + 10, plotY + 12, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)
    sans(g, 'missing', plotX + 84, plotY + 12, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)

    if (frame.pointer.inside) {
      let best = -1
      let bestD = 34
      dropped.forEach((needle, index) => {
        const d = Math.hypot(frame.pointer.x - needle.cx, frame.pointer.y - needle.cy)
        if (d < bestD) {
          bestD = d
          best = index
        }
      })
      if (best >= 0) {
        const needle = dropped[best]!
        const deg = (needle.angle * 180) / Math.PI
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.counter
        g.ctx.lineWidth = Plot.LINE.data
        g.ctx.beginPath()
        g.ctx.arc(needle.cx, needle.cy, 9, 0, Math.PI * 2)
        g.ctx.stroke()
        g.ctx.restore()
        const nearRight = needle.cx > plotX + plotW * 0.7
        sans(
          g,
          `θ ${deg.toFixed(0)}° · ${needle.crosses ? 'crosses' : 'misses'}`,
          nearRight ? needle.cx - 14 : needle.cx + 14,
          Math.max(plotY + 30, needle.cy - 14),
          nearRight ? 'right' : 'left',
          Plot.COLOR.counter,
          Plot.SIZE.tick,
          700,
          true,
        )
      }
    }

    mathText(
      g,
      `P = 2b / (πs) = ${theory.toFixed(3)} · sample ${hits}/${NEEDLES} = ${sample.toFixed(2)}`,
      16,
      g.h - 12,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      Plot.MONO,
    )
  },
}

/* ---------------------------------------------------------------------------
   02 — The binomial interval: width against trials
--------------------------------------------------------------------------- */

const ciCurve = curveFigure({
  id: 'cr12-interval',
  title: 'Precision grows as the square root of effort',
  summary:
    'The 95% half-width of a binomial estimate, 1.96 times the standard error, against the number of trials. Quadrupling the sample halves the interval; the curve is steep where samples are cheap and flat where they are not.',
  xLabel: 'trials n',
  yLabel: '95% half-width',
  xDomain: [20, 1000],
  yDomain: 'auto',
  series: (params) => {
    const p = numParam(params, 'p', 0.5)
    return [
      {
        label: '95% half-width',
        color: 'system',
        fn: (n: number) => 1.96 * Math.sqrt((p * (1 - p)) / n),
      },
    ]
  },
  controls: [
    { kind: 'Slider', id: 'p', label: 'Observed proportion p', min: 0.05, max: 0.95, step: 0.01, value: 0.5, unit: '' },
    { kind: 'Slider', id: 'n', label: 'Trials n', min: 20, max: 1000, step: 10, value: 100, unit: '' },
  ],
  frames: [
    { caption: 'Twenty-five drops and p = 0.5: the interval is about 20 points wide on each side.', t: 0, params: { p: 0.5, n: 25 } },
    { caption: 'A hundred trials: the half-width falls by half, not by a factor of four.', t: 0, params: { p: 0.5, n: 100 } },
    { caption: 'A thousand trials: three points, and the deck’s 0.446 sits comfortably inside the 0.56 sample.', t: 0, params: { p: 0.56, n: 1000 } },
  ],
  probe: (x, params) => {
    const p = numParam(params, 'p', 0.5)
    return `n ${Math.round(x)} · ±${(1.96 * Math.sqrt((p * (1 - p)) / x) * 100).toFixed(1)} pp`
  },
  annotate: (g, p, params) => {
    const n = numParam(params, 'n', 100)
    const prob = numParam(params, 'p', 0.5)
    const width = 1.96 * Math.sqrt((prob * (1 - prob)) / n)
    const x = p.x(n)
    const y = p.y(width)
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
    g.ctx.arc(x, y, 4, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.restore()
    const nearRight = x > p.box.x + p.box.w * 0.72
    sans(
      g,
      `±${(width * 100).toFixed(1)} pp`,
      nearRight ? x - 12 : Math.min(g.w - 14, x + 12),
      Math.max(p.box.y + 18, y - 18),
      nearRight ? 'right' : 'left',
      Plot.COLOR.signal,
      Plot.SIZE.tick,
      700,
      true,
    )
  },
  readout: (params) => {
    const n = numParam(params, 'n', 100)
    const p = numParam(params, 'p', 0.5)
    const width = 1.96 * Math.sqrt((p * (1 - p)) / n)
    return {
      wide: `n = ${Math.round(n)} · ±${(width * 100).toFixed(1)} pp`,
      narrow: `±${(width * 100).toFixed(1)} pp`,
    }
  },
  height: (w) => (w < 560 ? 310 : 326),
})

/* ---------------------------------------------------------------------------
   03 — The 1936 poll: reach against error
--------------------------------------------------------------------------- */

const pollBars: FigureSpec = {
  id: 'cr12-poll',
  frames: [
    { caption: 'Error in the share of the candidate each poll called the winner.', t: 0, params: { metric: 'error' } },
    { caption: 'The same two polls judged by reach: the Literary Digest had forty-eight times the replies.', t: 0, params: { metric: 'reach' } },
  ],
  title: 'More replies, worse forecast',
  summary:
    'The Literary Digest poll of 1936 and the Gallup poll of the same election, compared twice: once by the error in the winner’s share, once by the number of replies. Reach and accuracy point in opposite directions.',
  controls: [
    {
      kind: 'Radio',
      name: 'metric',
      label: 'Compare by',
      options: [
        { value: 'error', label: 'Error' },
        { value: 'reach', label: 'Replies' },
      ],
    },
  ],
  height: (w) => (w < 560 ? 260 : 274),
  draw: (g, params) => {
    const metric = strParam(params, 'metric', 'error')
    const error = metric === 'error'
    const values = error ? [23.5, 5.1] : [2400, 50]
    const max = Math.max(...values) * 1.18
    const top = figureClaim(
      g,
      error ? 'A bigger sample did not buy a better forecast' : 'Reach is not representativeness',
      error ? 'Bigger was worse' : 'Reach is not truth',
      error ? '23.5 pp vs 5.1 pp' : '2.4 M vs 50 k replies',
      error ? '23.5 vs 5.1 pp' : '2.4 M vs 50 k',
    )

    const rows = [
      { label: 'Literary Digest', value: values[0]!, note: error ? '2.4 M replies · self-selected' : 'mailed 10 M · 2.4 M replied' },
      { label: 'Gallup', value: values[1]!, note: error ? '≈50 k replies · quota sample' : '≈50 k replies · quota sample' },
    ]

    const labelW = Math.min(170, g.w * 0.34)
    const barX = 16 + labelW
    const barW = g.w - barX - 96
    const rowH = (g.h - top - 30) / rows.length

    rows.forEach((row, index) => {
      const y = top + 12 + index * rowH
      const mid = y + 22
      sans(g, Plot.ellipsis(g.ctx, row.label, labelW - 8, Plot.SIZE.label, 600), 16, mid, 'left', Plot.COLOR.ink, Plot.SIZE.label, 600)
      sans(g, Plot.ellipsis(g.ctx, row.note, labelW + 8, Plot.SIZE.tick, 500), 16, mid + 18, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.grid
      g.ctx.fillRect(barX, mid - 7, barW, 14)
      g.ctx.fillStyle = index === 0 ? Plot.COLOR.counter : Plot.COLOR.system
      const w = Math.max(2, (row.value / max) * barW)
      g.ctx.fillRect(barX, mid - 7, w, 14)
      g.ctx.restore()
      const text = error ? `${row.value.toFixed(1)} pp` : `${row.value.toFixed(0)} k`
      sans(g, text, g.w - 16, mid, 'right', index === 0 ? Plot.COLOR.counter : Plot.COLOR.system, Plot.SIZE.label, 700)
    })

    sans(
      g,
      error
        ? 'the larger sample missed by 4.6 times as much'
        : 'replies are cheap; representativeness is not',
      16,
      g.h - 12,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
    )
  },
}

export const figures12: ReadonlyArray<FigureSpec> = [buffonPlate, ciCurve, pollBars]
