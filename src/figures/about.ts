/* The one figure on the About note: the sixteen lecture slots, two tracks,
   and which of them this edition actually publishes. */

import { Plot } from './kernel'
import { box, claimStrip, sans, strParam } from './plate'
import type { FigureSpec } from './types'

const TRACKS = [
  { id: 'amr', label: 'Autonomous Mobile Robots', from: 1, to: 8, prefix: 'AMR' },
  { id: 'cr', label: 'Collective Robotics', from: 9, to: 16, prefix: 'CR' },
] as const

const PUBLISHED = new Set(
  Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0')),
)

export const aboutMap: FigureSpec = {
  id: 'about-course-map',
  frames: [
    { caption: 'Both tracks: all sixteen lecture slots are published.', t: 0, params: { track: 'both' } },
    { caption: 'The AMR half: eight reports, lectures 01 to 08.', t: 0, params: { track: 'amr' } },
    { caption: 'The CR half: eight reports, lectures 09 to 16.', t: 0, params: { track: 'cr' } },
  ],
  title: 'The sixteen lecture slots and what is published',
  summary:
    'Two rows of eight lecture slots, one row per track. Filled slots are published reports in this edition; hollow slots are lectures the reader has not covered yet.',
  controls: [
    {
      kind: 'Radio',
      name: 'track',
      label: 'Track',
      options: [
        { value: 'both', label: 'Both' },
        { value: 'amr', label: 'AMR' },
        { value: 'cr', label: 'CR' },
      ],
    },
  ],
  height: (w) => (w < 560 ? 236 : 234),
  draw: (g, params) => {
    const track = strParam(params, 'track', 'both')
    const published = TRACKS.reduce(
      (total, t) =>
        total +
        Array.from({ length: t.to - t.from + 1 }, (_, i) => String(t.from + i).padStart(2, '0')).filter(
          (n) => PUBLISHED.has(n),
        ).length,
      0,
    )
    const top = claimStrip(g, 'Sixteen lectures, one reader', `${published} of 16 published`)

    const margin = 16
    const labelW = g.w < 560 ? 34 : 164
    const cols = 8
    const gap = 6
    /* Leave 2px of air on the right: a cell whose border sits exactly on the
       canvas edge loses its stroke on a phone. */
    const cellW = (g.w - margin * 2 - labelW - gap * (cols - 1) - 2) / cols
    const cellH = Math.min(46, (g.h - top - 26) / 2 - 18)
    const startY = top + 16

    TRACKS.forEach((t, row) => {
      const dim = track !== 'both' && track !== t.id
      const y = startY + row * (cellH + 30)

      sans(
        g,
        t.prefix,
        margin,
        y + cellH / 2,
        'left',
        dim ? Plot.COLOR.tick : Plot.COLOR.ink,
        Plot.SIZE.tick,
        700,
      )
      if (g.w >= 560) {
        sans(
          g,
          t.label,
          margin,
          y + cellH / 2 + 15,
          'left',
          dim ? Plot.COLOR.tick : Plot.COLOR.muted,
          Plot.SIZE.tick,
          500,
        )
      }

      for (let i = 0; i < cols; i += 1) {
        const number = String(t.from + i).padStart(2, '0')
        const done = PUBLISHED.has(number)
        const x = margin + labelW + i * (cellW + gap)
        g.ctx.save()
        if (done) {
          g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, dim ? 0.15 : 0.55, dim ? 0.12 : 0.42)
          g.ctx.fillRect(x, y, cellW, cellH)
        }
        g.ctx.restore()
        box(g, x, y, cellW, cellH, done ? Plot.COLOR.system : Plot.COLOR.rule, !done)
        sans(
          g,
          number,
          x + cellW / 2,
          y + cellH / 2,
          'center',
          done ? (dim ? Plot.COLOR.muted : Plot.COLOR.ink) : Plot.COLOR.tick,
          Plot.SIZE.tick,
          done ? 700 : 500,
        )
      }
    })

    const footY = startY + 2 * (cellH + 30) + 2
    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.55, 0.42)
    g.ctx.fillRect(margin, footY - 5, 10, 10)
    g.ctx.restore()
    sans(g, 'published', margin + 16, footY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    if (PUBLISHED.size < 16) {
      box(g, margin + 86, footY - 5, 10, 10, Plot.COLOR.rule, true)
      sans(g, 'planned', margin + 102, footY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    } else {
      sans(g, 'all sixteen lectures', margin + 86, footY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    }
  },
}
