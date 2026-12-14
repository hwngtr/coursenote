/* Figure set for Lecture 01 — what makes a robot autonomous.
   Everything here is drawn from scratch: no slide layout, no embedded image. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { arrow, box, numParam, sans, strParam } from './plate'
import type { FigureSpec } from './types'

/* ---------------------------------------------------------------------------
   Shared lateral-error model for the hero.

   A robot crosses a straight aisle of width 1 m in six equal legs. Between
   legs it is pushed sideways by a fixed disturbance; at the start of each leg
   it measures its offset and removes a fraction k of it. k = 0 is open loop.
   The numbers are a teaching model, declared as such in the caption.
--------------------------------------------------------------------------- */

const DISTURBANCE = [0.22, -0.34, 0.42, -0.18, 0.3, -0.38] as const

const errorSeries = (gain: number): ReadonlyArray<number> => {
  const out: Array<number> = [0.12]
  let e = 0.12
  for (const d of DISTURBANCE) {
    e = (e + d) * (1 - 0.92 * gain)
    out.push(e)
  }
  return out
}

const peakError = (series: ReadonlyArray<number>): number =>
  series.reduce((m, v) => Math.max(m, Math.abs(v)), 0)

const LOOP_NODES = [
  {
    key: 'sense',
    n: '01',
    title: 'Sense',
    detail: 'Transduce the world into signals. Lectures 02 and 03.',
  },
  {
    key: 'interpret',
    n: '02',
    title: 'Interpret',
    detail: 'Turn signals into features and a belief. Lectures 02, 07, 08.',
  },
  {
    key: 'decide',
    n: '03',
    title: 'Decide',
    detail: 'Choose the next action or the next waypoint. Lectures 04–06, 09–10.',
  },
  {
    key: 'act',
    n: '04',
    title: 'Act',
    detail: 'Command wheels and joints, and change the world. Lectures 04–05.',
  },
] as const

const wrap = (g: { ctx: CanvasRenderingContext2D }, text: string, maxWidth: number): ReadonlyArray<string> => {
  const words = text.split(' ')
  const lines: Array<string> = []
  let line = ''
  for (const word of words) {
    const candidate = line.length === 0 ? word : `${line} ${word}`
    if (g.ctx.measureText(candidate).width > maxWidth && line.length > 0) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line.length > 0) lines.push(line)
  return lines
}

/* ---------------------------------------------------------------------------
   01 — Hero: feedback gain in an aisle
--------------------------------------------------------------------------- */

const hero: FigureSpec = {
  id: 'amr01-feedback-aisle',
  frames: [
    { caption: 'No feedback: the same disturbance adds to every leg, so the offset grows without bound.', t: 0, params: { gain: 0 } },
    { caption: 'A third of the offset removed per station keeps the path inside the aisle.', t: 0, params: { gain: 0.35 } },
    { caption: 'Most of the offset removed at every metre: the path hugs the centre line.', t: 0, params: { gain: 0.9 } },
  ],
  title: 'Correction gain in a one-metre aisle',
  summary:
    'A robot crosses an aisle while a fixed side disturbance pushes it off line. The slider sets how much of the measured offset the controller removes at each correction; at zero the robot is open loop and eventually hits the wall.',
  controls: [
    {
      kind: 'Slider',
      id: 'gain',
      label: 'Correction gain k',
      min: 0,
      max: 1,
      step: 0.05,
      value: 0.35,
      unit: '',
    },
  ],
  moveAndDwell: { morphMs: 750, dwellMs: 250, autoPlay: true },
  height: (w) => (w < 560 ? 300 : 322),
  probe: true,
  draw: (g, params, frame) => {
    const gain = numParam(params, 'gain', 0.35)
    const actual = errorSeries(gain)
    const open = errorSeries(0)
    const peak = peakError(actual)
    const lost = peak > 0.5
    const top = figureClaim(
      g,
      'Autonomy is a closed loop, not a spec sheet',
      'Autonomy is a loop',
      `k = ${gain.toFixed(2)} · peak offset ${peak.toFixed(2)} m`,
      `k = ${gain.toFixed(2)}`,
    )

    const left = 24
    const right = g.w - 24
    const bottom = g.h - 26
    const mid = top + (bottom - top) * 0.5
    const half = Math.max(34, Math.min(88, (bottom - top) * 0.34))
    const yOf = (e: number): number => mid - (e / 0.5) * half
    const xOf = (u: number): number => left + u * (right - left)

    /* Aisle walls */
    for (const wall of [-0.5, 0.5]) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.guide
      g.ctx.beginPath()
      g.ctx.moveTo(left, yOf(wall))
      g.ctx.lineTo(right, yOf(wall))
      g.ctx.stroke()
      g.ctx.restore()
    }
    sans(g, 'wall', right - 4, yOf(0.5) - 10, 'right', Plot.COLOR.tick, Plot.SIZE.tick, 500, true)

    /* Centre line and correction stations */
    g.ctx.save()
    g.ctx.setLineDash([3, 5])
    g.ctx.strokeStyle = Plot.COLOR.grid
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    g.ctx.moveTo(left, mid)
    g.ctx.lineTo(right, mid)
    g.ctx.stroke()
    g.ctx.restore()

    const M = DISTURBANCE.length
    for (let j = 0; j <= M; j += 1) {
      const x = xOf(j / M)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.grid
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(x, bottom - 6)
      g.ctx.lineTo(x, bottom + 2)
      g.ctx.stroke()
      g.ctx.restore()
    }
    sans(g, '0 m', left, bottom + 12, 'left', Plot.COLOR.tick, Plot.SIZE.tick, 500, true)
    sans(g, '6 m', right, bottom + 12, 'right', Plot.COLOR.tick, Plot.SIZE.tick, 500, true)

    const drawPath = (
      series: ReadonlyArray<number>,
      color: string,
      width: number,
      dashed: boolean,
    ): void => {
      g.ctx.save()
      g.ctx.strokeStyle = color
      g.ctx.lineWidth = width
      g.ctx.lineJoin = 'round'
      if (dashed) g.ctx.setLineDash([5, 4])
      g.ctx.beginPath()
      series.forEach((e, index) => {
        const x = xOf(index / M)
        const y = yOf(Math.max(-0.62, Math.min(0.62, e)))
        if (index === 0) g.ctx.moveTo(x, y)
        else g.ctx.lineTo(x, y)
      })
      g.ctx.stroke()
      g.ctx.restore()
    }

    drawPath(open, Plot.COLOR.muted, Plot.LINE.hair, true)
    drawPath(actual, Plot.COLOR.system, Plot.LINE.data, false)

    /* Correction stations: offset measured, drop line to the centre. */
    actual.forEach((e, index) => {
      if (index === 0) return
      const x = xOf(index / M)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.tint(Plot.COLOR.system, 0.4, 0.35)
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(x, mid)
      g.ctx.lineTo(x, yOf(Math.max(-0.62, Math.min(0.62, e))))
      g.ctx.stroke()
      g.ctx.restore()
    })

    /* Wall strikes, if the robot is actually lost. */
    actual.forEach((e, index) => {
      if (Math.abs(e) <= 0.5) return
      const x = xOf(index / M)
      const y = yOf(Math.sign(e) * 0.5)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.counter
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      g.ctx.moveTo(x - 6, y - 6)
      g.ctx.lineTo(x + 6, y + 6)
      g.ctx.moveTo(x + 6, y - 6)
      g.ctx.lineTo(x - 6, y + 6)
      g.ctx.stroke()
      g.ctx.restore()
    })

    /* The robot itself, alive on the loop. */
    const u = Math.max(0, Math.min(1, frame.phase))
    const seg = Math.min(M - 1, Math.floor(u * M))
    const local = u * M - seg
    const eNow =
      (actual[seg] ?? 0) + ((actual[seg + 1] ?? 0) - (actual[seg] ?? 0)) * local
    const rx = xOf(u)
    const ry = yOf(Math.max(-0.62, Math.min(0.62, eNow)))
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.ink
    g.ctx.beginPath()
    g.ctx.arc(rx, ry, 5, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.strokeStyle = Plot.COLOR.signal
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    g.ctx.moveTo(rx, ry)
    g.ctx.lineTo(rx + 11, ry)
    g.ctx.stroke()
    g.ctx.restore()

    /* Station probe: hover the aisle to read the offset and the correction
       that the controller makes at that metre. */
    const pointer = frame.pointer
    if (pointer.inside && pointer.x > left + 6 && pointer.x < xOf((M - 0.5) / M)) {
      const station = Math.max(1, Math.min(M, Math.round(((pointer.x - left) / (right - left)) * M)))
      const offset = actual[station] ?? 0
      const sx = xOf(station / M)
      const sy = yOf(Math.max(-0.62, Math.min(0.62, offset)))
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.globalAlpha = 0.45
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([2, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(sx, top + 4)
      g.ctx.lineTo(sx, bottom - 4)
      g.ctx.stroke()
      g.ctx.restore()
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.ink
      g.ctx.beginPath()
      g.ctx.arc(sx, sy, 3.6, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
      const corner = Math.min(g.w - 12, sx + 66)
      const label = `${station} m · ${offset >= 0 ? '+' : ''}${offset.toFixed(2)} m`
      sans(g, label, corner, sy - 14, 'right', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
    }

    /* Direct labels, parked at the right end of each trajectory: no leader
       lines crossing the aisle, and no text sitting on a path. */
    /* Legend, top-left: end labels sit on a path as soon as the canvas is
       wider than the plate the figure was drawn for. */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.muted
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([5, 4])
    g.ctx.beginPath()
    g.ctx.moveTo(20, top + 6)
    g.ctx.lineTo(44, top + 6)
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'no feedback', 50, top + 6, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)

    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    g.ctx.moveTo(20, top + 24)
    g.ctx.lineTo(44, top + 24)
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'with correction', 50, top + 24, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)

    if (lost) {
      /* Warning goes opposite the legend: at 320 both used to print in the
         same top-left corner. */
      /* Inside the lower plot band, above the axis: out of the legend's row and
         out of the claim's row, on every width. */
      sans(
        g,
        'offset exceeds the aisle',
        right - 4,
        bottom - 8,
        'right',
        Plot.COLOR.counter,
        Plot.SIZE.tick,
        600,
        true,
      )
    }
  },
}

/* ---------------------------------------------------------------------------
   02 — The loop, one station at a time
--------------------------------------------------------------------------- */

const loopStrip: FigureSpec = {
  id: 'amr01-loop-stations',
  frames: [
    { caption: 'Sense: transduce the world into signals.', t: 0, params: { station: 'sense' } },
    { caption: 'Interpret: turn signals into features and a belief about the state.', t: 0, params: { station: 'interpret' } },
    { caption: 'Decide, then act: choose, command the wheels, and change the world — which the next sense reads.', t: 0, params: { station: 'act' } },
  ],
  title: 'The four stations of one autonomy loop',
  summary:
    'A robot repeats sense, interpret, decide and act. Selecting a station shows what it does and which lecture of the course opens that arc.',
  controls: [
    {
      kind: 'Radio',
      name: 'station',
      label: 'Loop station',
      options: [
        { value: 'sense', label: 'Sense' },
        { value: 'interpret', label: 'Interpret' },
        { value: 'decide', label: 'Decide' },
        { value: 'act', label: 'Act' },
      ],
    },
  ],
  height: (w) => (w < 560 ? 246 : 200),
  draw: (g, params) => {
    const focus = strParam(params, 'station', 'sense')
    const selected = LOOP_NODES.find((n) => n.key === focus) ?? LOOP_NODES[0]!
    const compact = g.w < 560
    const top = figureClaim(g, 'Four arcs, one closed loop', 'Four arcs, one loop', selected.title)

    const cols = compact ? 2 : 4
    const rows = compact ? 2 : 1
    const gap = 10
    const margin = 16
    const boxW = (g.w - margin * 2 - gap * (cols - 1)) / cols
    const boxH = compact ? 50 : 66
    const stripTop = top + 8

    const rects = LOOP_NODES.map((node, index) => {
      const c = index % cols
      const r = Math.floor(index / cols)
      return {
        node,
        x: margin + c * (boxW + gap),
        y: stripTop + r * (boxH + gap),
        w: boxW,
        h: boxH,
      }
    })

    rects.forEach((rect) => {
      const active = rect.node.key === selected.key
      g.ctx.save()
      g.ctx.fillStyle = active ? Plot.tint(Plot.COLOR.signal, 0.08, 0.09) : 'transparent'
      if (active) g.ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
      g.ctx.restore()
      box(g, rect.x, rect.y, rect.w, rect.h, active ? Plot.COLOR.signal : Plot.COLOR.rule)
      sans(
        g,
        rect.node.n,
        rect.x + 8,
        rect.y + 13,
        'left',
        active ? Plot.COLOR.signal : Plot.COLOR.tick,
        Plot.SIZE.tick,
        600,
      )
      sans(
        g,
        rect.node.title,
        rect.x + 8,
        rect.y + rect.h - (compact ? 13 : 18),
        'left',
        active ? Plot.COLOR.ink : Plot.COLOR.muted,
        compact ? Plot.SIZE.tick : Plot.SIZE.label,
        active ? 700 : 500,
      )
    })

    /* Forward arrows between neighbours in the same row. */
    if (!compact) {
      for (let i = 0; i < rects.length - 1; i += 1) {
        const a = rects[i]!
        const b = rects[i + 1]!
        arrow(g, a.x + a.w + 2, a.y + a.h / 2, b.x - 2, b.y + b.h / 2, Plot.COLOR.tick)
      }
    }

    /* The return path: the world answers the last station. On a two-column
       plate it runs down the outside lane instead of through the second row. */
    const first = rects[0]!
    const last = rects[rects.length - 1]!
    const returnY = stripTop + rows * boxH + (rows - 1) * gap + 14
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.reference
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.beginPath()
    if (compact) {
      const laneX = 10
      g.ctx.moveTo(last.x + last.w / 2, last.y + last.h)
      g.ctx.lineTo(last.x + last.w / 2, returnY)
      g.ctx.lineTo(laneX, returnY)
      g.ctx.lineTo(laneX, first.y + first.h / 2)
      g.ctx.stroke()
      g.ctx.restore()
      arrow(g, laneX, first.y + first.h / 2, first.x - 2, first.y + first.h / 2, Plot.COLOR.reference)
      sans(g, 'the world answers', g.w - 16, returnY + 12, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    } else {
      const startX = last.x + last.w / 2
      const endX = first.x + first.w / 2
      g.ctx.moveTo(startX, last.y + last.h)
      g.ctx.lineTo(startX, returnY)
      g.ctx.lineTo(endX, returnY)
      g.ctx.stroke()
      g.ctx.restore()
      arrow(g, endX + 4, returnY, endX, first.y + first.h + 2, Plot.COLOR.reference)
      sans(g, 'the world answers', (startX + endX) / 2, returnY + 12, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    }

    /* Selected station, spelled out. */
    g.ctx.save()
    g.ctx.font = `500 ${Plot.SIZE.tick}px ${Plot.FONT}`
    const lines = wrap(g, selected.detail, g.w - margin * 2)
    g.ctx.restore()
    const textTop = returnY + (compact ? 36 : 30)
    lines.forEach((line, index) => {
      sans(
        g,
        line,
        margin,
        textTop + index * 16,
        'left',
        Plot.COLOR.ink,
        Plot.SIZE.tick,
        500,
      )
    })
  },
}

/* ---------------------------------------------------------------------------
   03 — Autonomy is a dial: intervention rate against delegated level
--------------------------------------------------------------------------- */

const MISSION_SECONDS = 600

const interventionTimes = (level: number): ReadonlyArray<number> => {
  const count = Math.round(16 * Math.pow(1 - Math.max(0, Math.min(1, level / 100)), 1.5))
  const out: Array<number> = []
  for (let j = 0; j < 24 && out.length < count; j += 1) {
    const raw = (j * 0.381966 + 0.113) % 1
    out.push(raw * MISSION_SECONDS)
  }
  return out.sort((a, b) => a - b)
}

const autonomyDial: FigureSpec = {
  id: 'amr01-autonomy-dial',
  frames: [
    { caption: 'No delegation: sixteen operator decisions in ten minutes.', t: 0, params: { level: 0 } },
    { caption: 'Six decisions: the operator handles exceptions, not the route.', t: 0, params: { level: 60 } },
    { caption: 'Fully delegated: the robot owns every decision and the operator watches.', t: 0, params: { level: 100 } },
  ],
  title: 'Autonomy as a delegated-decision dial',
  summary:
    'One mission on a ten-minute timeline. The slider sets how many decisions are delegated to the robot, so the operator intervention marks thin out. Automation replaces effort; autonomy replaces decisions.',
  controls: [
    {
      kind: 'Slider',
      id: 'level',
      label: 'Delegated decisions',
      min: 0,
      max: 100,
      step: 5,
      value: 60,
      unit: '%',
    },
  ],
  height: (w) => (w < 560 ? 236 : 238),
  draw: (g, params) => {
    const level = numParam(params, 'level', 60)
    const times = interventionTimes(level)
    const top = figureClaim(
      g,
      'Autonomy is a dial, not a checkbox',
      'Autonomy is a dial',
      `${times.length} interventions / 10 min`,
      `${times.length} per 10 min`,
    )
    /* Symmetric outer margins: the timeline is the figure, so it sits in the
       middle of the plate instead of hugging the right edge. */
    const left = 24
    const right = g.w - 24
    const xOf = (s: number): number => left + (s / MISSION_SECONDS) * (right - left)

    /* Mission track */
    const trackY = top + 12
    const trackH = 26
    g.ctx.save()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.05, 0.05)
    g.ctx.fillRect(left, trackY, right - left, trackH)
    g.ctx.restore()
    box(g, left, trackY, right - left, trackH, Plot.COLOR.rule)

    const phases = [
      { at: 0.0, w: 0.42, label: 'transit' },
      { at: 0.42, w: 0.18, label: 'dock' },
      { at: 0.6, w: 0.24, label: 'scan' },
      { at: 0.84, w: 0.16, label: 'return' },
    ] as const
    phases.forEach((phase, index) => {
      const x0 = left + phase.at * (right - left)
      const x1 = x0 + phase.w * (right - left)
      if (index > 0) {
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.rule
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.beginPath()
        g.ctx.moveTo(x0, trackY)
        g.ctx.lineTo(x0, trackY + trackH)
        g.ctx.stroke()
        g.ctx.restore()
      }
      if (x1 - x0 > (g.w < 560 ? 38 : 54)) {
        sans(g, phase.label, (x0 + x1) / 2, trackY + trackH / 2, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 500)
      }
    })

    /* Rug of interventions. Sixteen marks over one mission land within a few
       pixels of each other, so positions are nudged to a minimum spacing: a
       readable picket instead of blobs where two decisions coincide. */
    const markY = trackY + trackH + 10
    const minGap = 5
    const xs = times.map((t) => xOf(t))
    for (let i = 1; i < xs.length; i += 1) {
      if (xs[i]! - xs[i - 1]! < minGap) xs[i] = xs[i - 1]! + minGap
    }
    const overflow = (xs[xs.length - 1] ?? right) - right
    if (overflow > 0) {
      for (let i = 0; i < xs.length; i += 1) xs[i] = xs[i]! - overflow
      for (let i = xs.length - 2; i >= 0; i -= 1) {
        if (xs[i + 1]! - xs[i]! < minGap) xs[i] = xs[i + 1]! - minGap
      }
    }
    xs.forEach((x) => {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.signal
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      g.ctx.moveTo(x, markY)
      g.ctx.lineTo(x, markY + 11)
      g.ctx.stroke()
      g.ctx.fillStyle = Plot.COLOR.signal
      g.ctx.beginPath()
      g.ctx.arc(x, markY, 2.6, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
    })

    /* The legend lives under the rug, out of the marks' way at every count. */
    sans(
      g,
      times.length === 0 ? 'no intervention' : `operator intervention · ${times.length}`,
      left,
      markY + 26,
      'left',
      Plot.COLOR.signal,
      Plot.SIZE.tick,
      600,
      true,
    )

    /* Time axis */
    const axisY = markY + 44
    for (let s = 0; s <= MISSION_SECONDS; s += 120) {
      const x = xOf(s)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(x, axisY)
      g.ctx.lineTo(x, axisY + 4)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, `${s}`, x, axisY + 14, s === 0 ? 'left' : s === MISSION_SECONDS ? 'right' : 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500)
    }
    sans(g, 'mission time (s)', (left + right) / 2, axisY + 30, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 500)

    /* The distinction the lecture insists on. */
    const footY = Math.min(g.h - 10, axisY + 46)
    if (g.w >= 520) {
      sans(g, 'automation replaces effort', left, footY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
      sans(g, 'autonomy replaces decisions', right, footY, 'right', Plot.COLOR.ink, Plot.SIZE.tick, 600)
    } else {
      sans(g, 'automation: effort · autonomy: decisions', left, footY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    }
  },
}

export const figures01: ReadonlyArray<FigureSpec> = [hero, loopStrip, autonomyDial]
