/* Figure set for Lecture 16 — cyborg swarms and mixed societies.
   The shelter plate is a deterministic schematic of the Halloy experiment:
   two shelters, a group of 24 cockroaches, and a minority of robots whose
   preference can be inverted. The loop plate names the four stages that
   every case in the lecture shares. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { arrow, box, numParam, sans, strParam } from './plate'
import { curveFigure } from './archetypes'
import type { FigureParams, FigureSpec } from './types'

const TAU = Math.PI * 2

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value))

const ease = (t: number): number => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}

const COCKROACHES = 24

type CaseKind = 'beetle' | 'bees' | 'cockroach' | 'chicken'

const caseOf = (value: string): CaseKind =>
  value === 'bees' || value === 'cockroach' || value === 'chicken' ? value : 'beetle'

const darkShare = (robots: number, preference: number): number => {
  const pull = (0.5 - clamp01(preference)) * (Math.max(0, Math.min(8, robots)) / 8) * 1.25
  return Math.max(0.08, Math.min(0.95, 0.78 + pull))
}

/* ---------------------------------------------------------------------------
   01 — Hero: two shelters, a mixed group
--------------------------------------------------------------------------- */

const mixedShelter: FigureSpec = {
  id: 'cr16-mixed-shelter',
  frames: [
    {
      caption: 'Cockroaches only: the group settles under the darker shelter, about 78 per cent.',
      t: 1,
      params: { robots: 0, pref: 0.2 },
    },
    {
      caption: 'Six robots share the dark preference: the same choice is amplified, and the dark share rises.',
      t: 1,
      params: { robots: 6, pref: 0.2 },
    },
    {
      caption: 'Six robots prefer the light shelter: the minority pulls the group across the tie.',
      t: 1,
      params: { robots: 6, pref: 0.9 },
    },
  ],
  title: 'A minority can reverse the shelter',
  summary:
    'A round arena with two shelters. Cockroaches are small dots; robots are open squares. The robot-count and robot-preference sliders change the target occupancy, and the frames move the group from the open floor into the shelters.',
  controls: [
    { kind: 'Slider', id: 'robots', label: 'Robots in the group', min: 0, max: 8, step: 1, value: 6, unit: '' },
    { kind: 'Slider', id: 'pref', label: 'Robot preference for light', min: 0, max: 1, step: 0.05, value: 0.9, unit: '' },
  ],
  height: (w) => (w < 560 ? 372 : 384),
  draw: (g, params, frame) => {
    const robotCount = Math.round(numParam(params, 'robots', 6))
    const preference = clamp01(numParam(params, 'pref', 0.9))
    const target = darkShare(robotCount, preference)
    const mix = ease(frame.t)
    const share = 0.5 + (target - 0.5) * mix
    const sharePct = Math.round(share * 100)
    const flipped = target < 0.5
    const top = figureClaim(
      g,
      flipped ? 'A robot minority has reversed the shelter' : 'The dark shelter holds the group',
      flipped ? 'The minority flipped it' : 'The dark shelter holds',
      `dark ${sharePct}% · light ${100 - sharePct}%`,
      `${sharePct}% dark`,
    )

    const cx = g.w / 2
    const traceH = 64
    const cy = top + (g.h - top - traceH - 46) / 2
    const rx = Math.min(g.w * 0.42, 360)
    const ry = Math.min((g.h - top - traceH - 46) * 0.46, 150)

    const shelterW = rx * 0.4
    const shelterH = ry * 0.34
    const shelterY = cy - ry * 0.62
    const leftX = cx - rx * 0.46 - shelterW / 2
    const rightX = cx + rx * 0.46 - shelterW / 2

    const shelter = (x: number, dark: boolean): void => {
      const scx = x + shelterW / 2
      const scy = shelterY + shelterH / 2
      g.ctx.save()
      g.ctx.strokeStyle = dark ? Plot.COLOR.muted : Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([3, 4])
      g.ctx.beginPath()
      g.ctx.ellipse(scx, scy, shelterW / 2 + 8, shelterH / 2 + 8, 0, 0, TAU)
      g.ctx.stroke()
      g.ctx.setLineDash([])
      g.ctx.fillStyle = Plot.COLOR.ink
      g.ctx.beginPath()
      g.ctx.arc(scx, scy, 2.5, 0, TAU)
      g.ctx.fill()
      g.ctx.restore()
      sans(
        g,
        dark ? 'dark' : 'light',
        scx,
        shelterY - 14,
        'center',
        dark ? Plot.COLOR.ink : Plot.COLOR.muted,
        Plot.SIZE.tick,
        600,
        true,
      )
    }

    const rows = 4
    const cols = 6
    const cellW = (shelterW - 16) / cols
    const cellH = (shelterH - 10) / rows
    const inside = (x: number, y: number, index: number): readonly [number, number] => {
      const col = index % cols
      const row = Math.floor(index / cols) % rows
      return [x + 8 + cellW * (col + 0.5), y + 6 + cellH * (row + 0.5)] as const
    }

    /* Deterministic agent positions (same placement as before), computed first
       so every combined layer below reads one shared state. Mouse scatter is
       a display offset only — the underlying share never changes. */
    type Dot = { x: number; y: number; robot: boolean; gx: number; gy: number; gx2: number; gy2: number }
    const dots: Array<Dot> = []
    const scatter = (x: number, y: number): readonly [number, number] => {
      if (!frame.pointer.inside) return [x, y]
      const dx = x - frame.pointer.x
      const dy = y - frame.pointer.y
      const d = Math.hypot(dx, dy)
      if (d < 1 || d > 90) return [x, y]
      const push = (1 - d / 90) * 16
      return [x + (dx / d) * push, y + (dy / d) * push]
    }
    const darkCount = Math.round(share * COCKROACHES)
    for (let i = 0; i < COCKROACHES; i += 1) {
      const isDark = i < darkCount
      const localIndex = isDark ? i : i - darkCount
      const [fx, fy] = inside(isDark ? leftX : rightX, shelterY, localIndex)
      const angle = i * 2.399963
      const startX = cx + Math.cos(angle) * rx * 0.22
      const startY = cy + ry * 0.34 + Math.sin(angle) * ry * 0.1
      const at = (m: number): readonly [number, number] =>
        scatter(startX + (fx - startX) * m, startY + (fy - startY) * m)
      const [x, y] = at(mix)
      const [gx, gy] = at(Math.max(0, mix - 0.18))
      const [gx2, gy2] = at(Math.max(0, mix - 0.36))
      dots.push({ x, y, robot: false, gx, gy, gx2, gy2 })
    }
    for (let i = 0; i < robotCount; i += 1) {
      const goesLight = i < Math.round(preference * robotCount)
      const shelterIndex = goesLight ? i : i - Math.round(preference * robotCount)
      const baseX = goesLight ? rightX : leftX
      const fx = baseX + shelterW * 0.5 + (shelterIndex - (robotCount - 1) / 2) * 8
      const fy = shelterY + shelterH + 7
      const angle = i * 2.1 + 0.7
      const startX = cx + Math.cos(angle) * rx * 0.3
      const startY = cy + ry * 0.5 + Math.sin(angle) * ry * 0.08
      const at = (m: number): readonly [number, number] =>
        scatter(startX + (fx - startX) * m, startY + (fy - startY) * m)
      const [x, y] = at(mix)
      const [gx, gy] = at(Math.max(0, mix - 0.18))
      const [gx2, gy2] = at(Math.max(0, mix - 0.36))
      dots.push({ x, y, robot: true, gx, gy, gx2, gy2 })
    }

    /* Arena: a clean hairline rectangle (demo BEECLUST pattern). Agents are
       uniform circles — solid while moving, hollow dashed rings once settled
       in a shelter. Counts and legend live in the readout row below the
       arena, never inside the collision field. */
    const arenaX = cx - rx
    const arenaY = cy - ry
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.strokeRect(arenaX, arenaY, rx * 2, ry * 2)
    g.ctx.restore()

    shelter(leftX, true)
    shelter(rightX, false)

    const shelterCenters = [
      { x: leftX + shelterW / 2, y: shelterY + shelterH / 2, rx: shelterW / 2 + 8, ry: shelterH / 2 + 8 },
      { x: rightX + shelterW / 2, y: shelterY + shelterH / 2, rx: shelterW / 2 + 8, ry: shelterH / 2 + 8 },
    ]
    let settledCount = 0
    let movingCount = 0
    for (const d of dots) {
      const settled =
        mix > 0.85 &&
        shelterCenters.some((c) => ((d.x - c.x) / c.rx) ** 2 + ((d.y - c.y) / c.ry) ** 2 < 1)
      if (settled) settledCount += 1
      else movingCount += 1
      const x = d.x
      const y = d.y
      g.ctx.save()
      if (settled) {
        g.ctx.fillStyle = Plot.COLOR.stage
        g.ctx.beginPath()
        g.ctx.arc(x, y, d.robot ? 4.5 : 3.6, 0, TAU)
        g.ctx.fill()
        g.ctx.strokeStyle = d.robot ? Plot.COLOR.system : Plot.COLOR.ink
        g.ctx.lineWidth = Plot.LINE.data
        g.ctx.setLineDash([3, 2])
        g.ctx.stroke()
        g.ctx.setLineDash([])
      } else {
        g.ctx.fillStyle = d.robot ? Plot.COLOR.system : Plot.COLOR.ink
        g.ctx.beginPath()
        g.ctx.arc(x, y, d.robot ? 4 : 2.6, 0, TAU)
        g.ctx.fill()
      }
      g.ctx.restore()
    }

    /* Readout row: counts left, species legend right — outside the arena. */
    const readY = cy + ry + 20
    sans(
      g,
      `settled ${settledCount} · moving ${movingCount}`,
      arenaX,
      readY,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
      true,
    )
    {
      const legendR = arenaX + rx * 2
      const robotW = Plot.measure(g.ctx, 'robot', Plot.SIZE.tick, 600)
      const roachW = Plot.measure(g.ctx, 'cockroach', Plot.SIZE.tick, 500)
      const gap = 18
      const total = 8 + roachW + gap + 22 + robotW
      const readW = Plot.measure(g.ctx, `settled ${settledCount} · moving ${movingCount}`, Plot.SIZE.tick, 500)
      const stacked = readW + gap + total > rx * 2
      const legendY = stacked ? readY + 16 : readY
      let lx = stacked ? arenaX : legendR - total
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.ink
      g.ctx.beginPath(); g.ctx.arc(lx, legendY, 2.6, 0, TAU); g.ctx.fill()
      g.ctx.restore()
      sans(g, 'cockroach', lx + 8, legendY, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
      lx += 8 + roachW + gap
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.system
      g.ctx.beginPath(); g.ctx.arc(lx + 11, legendY, 3.4, 0, TAU); g.ctx.fill()
      g.ctx.restore()
      sans(g, 'robot', lx + 22, legendY, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)
    }

    /* V8 share oscilloscope: dark share over time along the bottom strip.
       The trace is the deterministic approach from an even split to the
       current share; the endpoint is exactly the labelled percentage. */
    const traceTop = g.h - traceH - 14
    const traceX0 = Math.max(16, cx - rx)
    const traceX1 = Math.min(g.w - 16, cx + rx)
    const traceY0 = traceTop + 16
    const traceY1 = traceTop + traceH - 6
    const histAt = (u: number): number => target + (0.5 - target) * Math.exp(-u * 4)
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    g.ctx.moveTo(traceX0, traceY1)
    g.ctx.lineTo(traceX1, traceY1)
    g.ctx.stroke()
    g.ctx.setLineDash([2, 4])
    g.ctx.beginPath()
    const tieY = traceY1 - 0.5 * (traceY1 - traceY0)
    g.ctx.moveTo(traceX0, tieY)
    g.ctx.lineTo(traceX1, tieY)
    g.ctx.stroke()
    g.ctx.setLineDash([])
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    for (let i = 0; i <= 90; i += 1) {
      const u = i / 90
      const x = traceX0 + u * (traceX1 - traceX0)
      const y = traceY1 - histAt(u) * (traceY1 - traceY0)
      if (i === 0) g.ctx.moveTo(x, y)
      else g.ctx.lineTo(x, y)
    }
    g.ctx.stroke()
    g.ctx.restore()
    sans(g, 'dark share over time', traceX0, traceTop + 6, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    sans(
      g,
      `dark ${sharePct}%`,
      traceX1,
      traceTop + 6,
      'right',
      Plot.COLOR.ink,
      Plot.SIZE.tick,
      600,
      true,
    )
  },
}

/* ---------------------------------------------------------------------------
   02 — Shelter occupancy over time
--------------------------------------------------------------------------- */

type ShelterCase = 'none' | 'dark' | 'light'

const shelterCaseOf = (value: string): ShelterCase =>
  value === 'dark' || value === 'light' ? value : 'none'

const shelterTarget = (kind: ShelterCase, influence: number): number => {
  if (kind === 'none') return 0.78
  if (kind === 'dark') return Math.min(0.96, 0.78 + 0.18 * clamp01(influence))
  return Math.max(0.06, 0.78 - 0.4 * clamp01(influence))
}

const shelterCurve = curveFigure({
  id: 'cr16-shelter-curve',
  ambient: true,
  title: 'The shelter choice is a trajectory',
  summary:
    'Fraction of the group under the darker shelter over an hour. Cockroaches alone settle near 78 per cent; robots with the same preference raise it; robots with the opposite preference pull it below the tie. The curves are schematic integrations of the rate model.',
  xLabel: 'time (min)',
  yLabel: 'fraction under dark shelter',
  xDomain: [0, 60],
  yDomain: [0, 1],
  controls: [
    {
      kind: 'Radio',
      name: 'society',
      label: 'Society',
      options: [
        { value: 'none', label: 'Cockroaches' },
        { value: 'dark', label: 'Robots prefer dark' },
        { value: 'light', label: 'Robots prefer light' },
      ],
    },
    { kind: 'Slider', id: 'influence', label: 'Robot influence', min: 0, max: 1, step: 0.05, value: 0.9, unit: '' },
  ],
  frames: [
    {
      caption: 'Cockroaches alone: the dark preference is amplified to a stable share near 78 per cent.',
      t: 0,
      params: { society: 'none', influence: 0.2 },
    },
    {
      caption: 'Robots with the same preference: the same feedback pushes the share higher.',
      t: 0,
      params: { society: 'dark', influence: 0.9 },
    },
    {
      caption: 'Robots with the opposite preference: the share crosses the tie and settles below it.',
      t: 0,
      params: { society: 'light', influence: 0.9 },
    },
  ],
  height: (w) => (w < 560 ? 300 : 316),
  series: (params) => {
    const kind = shelterCaseOf(strParam(params, 'society', 'none'))
    const influence = numParam(params, 'influence', 0.9)
    const target = shelterTarget(kind, influence)
    return [
      {
        label: kind === 'none' ? 'cockroaches' : kind === 'dark' ? 'robots prefer dark' : 'robots prefer light',
        color: kind === 'light' ? 'counter' : 'system',
        fn: (x: number) => target + (0.78 - target) * Math.exp(-x / 12),
      },
      { label: 'tie', color: 'muted', dashed: true, fn: () => 0.5 },
    ]
  },
  readout: (params) => {
    const kind = shelterCaseOf(strParam(params, 'society', 'none'))
    const target = shelterTarget(kind, numParam(params, 'influence', 0.9))
    const darkPct = Math.round(target * 100)
    return {
      wide: `dark ${darkPct}% · light ${100 - darkPct}%`,
      narrow: `${darkPct}% dark`,
    }
  },
  probe: (x: number, params: FigureParams): string => {
    const kind = shelterCaseOf(strParam(params, 'society', 'none'))
    const target = shelterTarget(kind, numParam(params, 'influence', 0.9))
    const value = target + (0.78 - target) * Math.exp(-x / 12)
    return `t ${Math.round(x)} min · dark ${(value * 100).toFixed(0)}%`
  },
  annotate: (g, p, params) => {
    const kind = shelterCaseOf(strParam(params, 'society', 'none'))
    const target = shelterTarget(kind, numParam(params, 'influence', 0.9))
    const y = p.y(target)
    sans(
      g,
      kind === 'light' ? 'light wins' : kind === 'dark' ? 'dark amplified' : 'dark holds',
      p.box.x + 10,
      Math.min(p.box.y + p.box.h - 10, Math.max(p.box.y + 14, y - 10)),
      'left',
      kind === 'light' ? Plot.COLOR.counter : Plot.COLOR.system,
      Plot.SIZE.tick,
      600,
      true,
    )
  },
})

/* ---------------------------------------------------------------------------
   03 — The Assisi / cyborg loop
--------------------------------------------------------------------------- */

type LoopStage = Readonly<{ label: string; note: string }>

const LOOPS: Readonly<Record<CaseKind, Readonly<{ name: string; stages: ReadonlyArray<LoopStage> }>>> = {
  beetle: {
    name: 'cyborg beetle',
    stages: [
      { label: 'cue', note: 'flight muscle' },
      { label: 'sense', note: 'neural probe' },
      { label: 'act', note: 'pulse polarity' },
      { label: 'respond', note: 'wingbeat on/off' },
    ],
  },
  bees: {
    name: 'Assisi · bees',
    stages: [
      { label: 'cue', note: 'hive heat' },
      { label: 'sense', note: 'thermal array' },
      { label: 'act', note: 'heat + vibration' },
      { label: 'respond', note: 'bees cluster' },
    ],
  },
  cockroach: {
    name: 'cockroaches',
    stages: [
      { label: 'cue', note: 'shelter odour' },
      { label: 'sense', note: 'coated robot' },
      { label: 'act', note: 'choose light' },
      { label: 'respond', note: 'group follows' },
    ],
  },
  chicken: {
    name: 'chicken robot',
    stages: [
      { label: 'cue', note: 'chick call' },
      { label: 'sense', note: '16 mics' },
      { label: 'act', note: 'LED + speaker' },
      { label: 'respond', note: 'imprinting' },
    ],
  },
}

const cyborgLoop: FigureSpec = {
  id: 'cr16-loop',
  frames: [
    {
      caption: 'The beetle: an electrode drives a flight muscle. The loop is open on the animal side.',
      t: 0,
      params: { case: 'beetle' },
    },
    {
      caption: 'Assisi bees: the robot senses hive heat and acts with heat and vibration; the bees answer.',
      t: 0,
      params: { case: 'bees' },
    },
    {
      caption: 'Cockroaches: the robot is accepted by a chemical cue, then shifts the shelter choice.',
      t: 0,
      params: { case: 'cockroach' },
    },
  ],
  title: 'The mixed-society loop',
  summary:
    'Four stages shared by every case in the lecture: an animal cue, a robot sense, a robot action, and an animal response. The case radio changes the labels; the feedback path is what turns a stimulus into a society.',
  controls: [
    {
      kind: 'Radio',
      name: 'case',
      label: 'Case',
      options: [
        { value: 'beetle', label: 'Beetle' },
        { value: 'bees', label: 'Bees' },
        { value: 'cockroach', label: 'Cockroaches' },
        { value: 'chicken', label: 'Chicken' },
      ],
    },
  ],
  height: (w) => (w < 560 ? 330 : 290),
  draw: (g, params) => {
    const kind = caseOf(strParam(params, 'case', 'beetle'))
    const loop = LOOPS[kind]
    const compact = g.w < 560
    const top = figureClaim(
      g,
      'The loop closes through the animal',
      'The loop closes',
      loop.name,
      loop.name,
    )

    const cols = compact ? 2 : 4
    const rows = compact ? 2 : 1
    const margin = 18
    const gapX = compact ? 12 : 18
    const gapY = compact ? 64 : 0
    const boxW = (g.w - margin * 2 - gapX * (cols - 1)) / cols
    const boxH = compact ? 56 : 76
    const gridH = boxH * rows + gapY * (rows - 1)
    const gridTop = top + 8 + Math.max(0, (g.h - 52 - (top + 8) - gridH) / 2)

    const rects = loop.stages.map((stage, index) => {
      /* Compact uses a clockwise 2 × 2 grid: TL, TR, BR, BL, so the arrows
         follow the loop instead of cutting across it. */
      const c = compact ? (index === 0 || index === 3 ? 0 : 1) : index
      const r = compact ? (index < 2 ? 0 : 1) : 0
      return {
        stage,
        index,
        x: margin + c * (boxW + gapX),
        y: gridTop + r * (boxH + gapY),
        w: boxW,
        h: boxH,
      }
    })

    rects.forEach((rect) => {
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.05, 0.035)
      g.ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
      g.ctx.restore()
      box(g, rect.x, rect.y, rect.w, rect.h, Plot.COLOR.rule)
      sans(
        g,
        `${rect.index + 1} · ${rect.stage.label}`,
        rect.x + 8,
        rect.y + 16,
        'left',
        Plot.COLOR.ink,
        Plot.SIZE.tick,
        700,
      )
      sans(
        g,
        rect.stage.note,
        rect.x + 8,
        rect.y + 36,
        'left',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        500,
      )
    })

    for (let i = 0; i < rects.length - 1; i += 1) {
      const a = rects[i]!
      const b = rects[i + 1]!
      if (compact && i === 1) {
        arrow(g, a.x + a.w / 2, a.y + a.h + 2, b.x + b.w / 2, b.y - 2, Plot.COLOR.tick)
      } else if (compact && i === 2) {
        arrow(g, a.x - 2, a.y + a.h / 2, b.x + b.w + 2, b.y + b.h / 2, Plot.COLOR.tick)
      } else {
        arrow(g, a.x + a.w + 2, a.y + a.h / 2, b.x - 2, b.y + b.h / 2, Plot.COLOR.tick)
      }
    }

    /* Return path: the response becomes the next cue. */
    const first = rects[0]!
    const last = rects[3]!
    const bottomY = compact ? last.y + last.h + 20 : last.y + last.h + 26
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.signal
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([5, 4])
    g.ctx.beginPath()
    if (compact) {
      /* Route around the outside of the 2 × 2 grid, not through the lower box. */
      g.ctx.moveTo(last.x + last.w / 2, last.y + last.h)
      g.ctx.lineTo(last.x + last.w / 2, bottomY)
      g.ctx.lineTo(margin - 8, bottomY)
      g.ctx.lineTo(margin - 8, first.y + first.h / 2)
      g.ctx.lineTo(first.x, first.y + first.h / 2)
    } else {
      g.ctx.moveTo(last.x + last.w / 2, last.y + last.h)
      g.ctx.lineTo(last.x + last.w / 2, bottomY)
      g.ctx.lineTo(first.x + first.w / 2, bottomY)
      g.ctx.lineTo(first.x + first.w / 2, first.y + first.h)
    }
    g.ctx.stroke()
    g.ctx.restore()
    if (compact) {
      arrow(g, margin - 8, first.y + first.h / 2, first.x - 2, first.y + first.h / 2, Plot.COLOR.signal)
    } else {
      arrow(g, first.x + first.w / 2, bottomY, first.x + first.w / 2, first.y + first.h - 2, Plot.COLOR.signal)
    }
    sans(
      g,
      'feedback',
      (first.x + first.w / 2 + last.x + last.w / 2) / 2,
      bottomY + 12,
      'center',
      Plot.COLOR.signal,
      Plot.SIZE.tick,
      600,
      true,
    )
    sans(
      g,
      Plot.ellipsis(g.ctx, 'the animal responds, and that response is the next cue', g.w - 32, Plot.SIZE.tick, 500),
      margin,
      g.h - 8,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      500,
    )
    if (!compact) {
      const note =
        kind === 'beetle'
          ? 'open loop · the animal never chooses the pulse'
          : kind === 'chicken'
            ? 'imprinting loop · the response is a developmental lock'
            : 'closed loop · the response changes the next cue'
      sans(
        g,
        note,
        g.w / 2,
        g.h - 28,
        'center',
        kind === 'beetle' ? Plot.COLOR.counter : Plot.COLOR.system,
        Plot.SIZE.tick,
        600,
        true,
      )
    }
  },
}

export const figures16: ReadonlyArray<FigureSpec> = [mixedShelter, shelterCurve, cyborgLoop]
