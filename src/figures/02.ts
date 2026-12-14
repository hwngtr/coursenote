/* Figure set for Lecture 02 — perception, sensors, and what a measurement
   actually pins down. Redrawn from scratch. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { arrow, box, hline, haloedLeader, mathText, numParam, sans, strParam } from './plate'
import type { FigureSpec } from './types'

const DEG = Math.PI / 180

/* ---------------------------------------------------------------------------
   01 — Hero: a range reading is an arc, not a point
--------------------------------------------------------------------------- */

const rangeBeam: FigureSpec = {
  id: 'amr02-range-beam',
  frames: [
    { caption: 'A four degree beam at five metres: 0.35 m of arc, so the reading nearly names a point.', t: 0, params: { kind: 'sonar', distance: 5, beam: 4 } },
    { caption: 'The same range at eighteen degrees: 1.57 m of arc, and the object could be anywhere on it.', t: 0, params: { kind: 'sonar', distance: 5, beam: 18 } },
    { caption: 'A laser narrows the beam, which is why lidar maps look like points and sonar maps look like arcs.', t: 0, params: { kind: 'lidar', distance: 5, beam: 4 } },
  ],
  title: 'What one range reading constrains',
  summary:
    'A time-of-flight sensor reports a distance. Because the beam has a finite opening angle, the object can be anywhere on a whole arc at that distance. Widen the beam and the arc grows.',
  controls: [
    {
      kind: 'Radio',
      name: 'kind',
      label: 'Sensor',
      options: [
        { value: 'sonar', label: 'Ultrasonic' },
        { value: 'lidar', label: 'Laser' },
      ],
    },
    { kind: 'Slider', id: 'distance', label: 'Measured range d', min: 1, max: 12, step: 0.1, value: 5, unit: 'm' },
    { kind: 'Slider', id: 'beam', label: 'Beam opening θ', min: 4, max: 40, step: 1, value: 18, unit: '°' },
  ],
  height: (w) => (w < 560 ? 288 : 306),
  probe: true,
  draw: (g, params, frame) => {
    const kind = strParam(params, 'kind', 'sonar')
    const d = numParam(params, 'distance', 5)
    const theta = numParam(params, 'beam', 18) * DEG
    const arc = d * theta
    const top = figureClaim(
      g,
      'One reading is an arc of possible positions',
      'One reading is an arc',
      `arc ${arc.toFixed(2)} m at ${d.toFixed(1)} m`,
      `arc ${arc.toFixed(2)} m`,
    )

    const left = 34
    const right = g.w - 26
    const bottom = g.h - 40
    const mid = top + (bottom - top) * 0.52
    const originX = left + 10
    /* The arc must fit the plate at every slider position: a wide beam at long
       range used to leave the top of the canvas. Fit both axes, then let the
       ruler show only the metres that actually fit. */
    /* The equation/flight-time/note block owns the top-left band. The cone must
       be fitted below it (plotTop), never merely inside the plate: at 12 m /
       40° the upper edge otherwise strikes straight through the note text. */
    const plotTop = g.w >= 520 ? top + 56 : top + 30
    const denom = Math.max(0.4, d * Math.sin(Math.max(theta / 2, 0.001)))
    const scaleH = (right - originX - 10) / 13
    const scaleV = Math.min((mid - plotTop - 8) / denom, (bottom - 8 - mid) / denom)
    const scale = Math.max(6, Math.min(scaleH, scaleV))
    const yOf = (metres: number): number => mid + metres * scale
    const xOf = (metres: number): number => originX + metres * scale

    /* Beam cone (clipped to the plot region as a belt-and-braces guard) */
    const reach = Math.min(12.8, d)
    g.ctx.save()
    g.ctx.beginPath()
    g.ctx.rect(0, plotTop - 4, g.w, bottom - plotTop + 12)
    g.ctx.clip()
    g.ctx.fillStyle = Plot.tint(Plot.COLOR.accent, 0.08, 0.07)
    g.ctx.beginPath()
    g.ctx.moveTo(originX, mid)
    g.ctx.lineTo(xOf(reach * Math.cos(theta / 2)), yOf(-reach * Math.sin(theta / 2)))
    g.ctx.lineTo(xOf(reach * Math.cos(theta / 2)), yOf(reach * Math.sin(theta / 2)))
    g.ctx.closePath()
    g.ctx.fill()
    g.ctx.restore()

    for (const sign of [-1, 1]) {
      g.ctx.save()
      g.ctx.beginPath()
      g.ctx.rect(0, plotTop - 4, g.w, bottom - plotTop + 12)
      g.ctx.clip()
      g.ctx.strokeStyle = Plot.COLOR.accent
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([4, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(originX, mid)
      g.ctx.lineTo(xOf(reach * Math.cos(theta / 2)), yOf(sign * reach * Math.sin(theta / 2)))
      g.ctx.stroke()
      g.ctx.restore()
    }

    /* Emitter */
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.reference
    g.ctx.beginPath()
    g.ctx.arc(originX, mid, 6, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.restore()
    sans(g, 'sensor', originX, mid - 16, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)

    /* The arc of ambiguity at the measured distance */
    const radius = d * scale
    g.ctx.save()
    g.ctx.beginPath()
    g.ctx.rect(0, plotTop - 4, g.w, bottom - plotTop + 12)
    g.ctx.clip()
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.halo
    g.ctx.beginPath()
    g.ctx.arc(originX, mid, radius, -theta / 2, theta / 2)
    g.ctx.stroke()
    g.ctx.restore()

    /* Object sits on the arc, on the axis */
    const ox = originX + radius
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.counter
    g.ctx.beginPath()
    g.ctx.arc(ox, mid, 6.5, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.restore()
    const objectW = Plot.measure(g.ctx, 'object', Plot.SIZE.tick, 600)
    sans(g, 'object', Math.min(ox + 10, g.w - 8 - objectW), mid - 12, 'left', Plot.COLOR.counter, Plot.SIZE.tick, 600, true)

    /* Arc extent leaders */
    const tipY = mid - radius * Math.sin(theta / 2)
    haloedLeader(
      g,
      ox + 4,
      mid + 16,
      originX + radius * Math.cos(theta / 2),
      mid + radius * Math.sin(theta / 2),
    )
    const arcW = Plot.measure(g.ctx, 'anywhere on this arc', Plot.SIZE.tick, 600)
    sans(
      g,
      'anywhere on this arc',
      Math.min(ox + 8, g.w - 8 - arcW),
      mid + 24,
      'left',
      Plot.COLOR.system,
      Plot.SIZE.tick,
      600,
      true,
    )

    if (theta > 0.12 && tipY > top + 22) {
      /* Push the half-angle label along the ray and clear of the sensor caption;
         on a 320 plate the two used to print on top of each other. */
      const along = g.w < 420 ? 0.72 : 0.46
      const rayX = originX + radius * along * Math.cos(theta / 2)
      const rayY = mid - radius * along * Math.sin(theta / 2)
      const clear = Math.hypot(rayX - originX, rayY - (mid - 16))
      if (clear > 52) {
        sans(g, 'θ/2', rayX - 4, rayY - 12, 'right', Plot.COLOR.accent, Plot.SIZE.tick, 500, true)
      }
    }

    /* Bearing probe: the pointer names the bearing it is pointing at, and the
       lateral offset that bearing implies inside the beam. */
    const pointer = frame.pointer
    if (pointer.inside && pointer.x > originX + 12) {
      const angle = Math.atan2(pointer.y - mid, pointer.x - originX)
      const clamped = Math.max(-theta / 2, Math.min(theta / 2, angle))
      const px = originX + radius * Math.cos(clamped)
      const py = mid + radius * Math.sin(clamped)
      const degrees = (clamped * 180) / Math.PI
      const lateral = radius * Math.sin(clamped) / scale
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.globalAlpha = 0.5
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([2, 3])
      g.ctx.beginPath()
      g.ctx.moveTo(originX, mid)
      g.ctx.lineTo(px, py)
      g.ctx.stroke()
      g.ctx.restore()
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.ink
      g.ctx.beginPath()
      g.ctx.arc(px, py, 4, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
      const chip = `${degrees >= 0 ? '+' : ''}${degrees.toFixed(1)}° · lateral ${Math.abs(lateral).toFixed(2)} m`
      const chipY = py <= mid ? py - 18 : py + 20
      const chipX = Math.min(g.w - 10, px + 14)
      sans(g, chip, chipX, chipY, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
    }

    /* Range ruler */
    const rulerY = bottom + 6
    const maxM = Math.max(4, Math.min(12, (right - originX) / scale))
    hline(g, originX, xOf(maxM), rulerY)
    for (let m = 0; m <= maxM; m += 2) {
      const x = xOf(m)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.tick
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(x, rulerY - 3)
      g.ctx.lineTo(x, rulerY + 3)
      g.ctx.stroke()
      g.ctx.restore()
      if (g.w >= 460 || m % 4 === 0) {
        const last = m + 2 > maxM
        sans(g, `${m}${last ? ' m' : ''}`, x, rulerY + 13, 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500)
      }
    }

    /* Time of flight, the number the sensor actually measures. */
    const speed = kind === 'sonar' ? 343 : 299792458
    const flight = (2 * d) / speed
    const flightText =
      kind === 'sonar' ? `${(flight * 1e3).toFixed(1)} ms` : `${(flight * 1e9).toFixed(0)} ns`
    mathText(g, 'd = v t / 2', 16, top + 4, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO)
    sans(g, `flight time ${flightText}`, 16, top + 22, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600)

    const note =
      kind === 'sonar'
        ? 'sound spreads: the echo could come from anywhere in the cone'
        : 'light is fast: the phase of a modulated beam is measured instead'
    if (g.w >= 520) {
      sans(g, note, 16, top + 40, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    }
  },
}

/* ---------------------------------------------------------------------------
   02 — Accuracy and precision are different budgets
--------------------------------------------------------------------------- */

const pseudo = (index: number, salt: number): number => {
  const v = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453
  return v - Math.floor(v)
}

const gaussian = (index: number, salt: number): number => {
  const u1 = Math.max(1e-6, pseudo(index, salt))
  const u2 = pseudo(index, salt + 1)
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

const accuracyPrecision: FigureSpec = {
  id: 'amr02-accuracy-precision',
  frames: [
    { caption: 'Low bias, low noise: the shots cluster on the true value.', t: 0, params: { bias: 0, noise: 4 } },
    { caption: 'A bias of 14 mm: precise, and still off target.', t: 0, params: { bias: 14, noise: 6 } },
    { caption: 'Noise of 40 mm: unbiased on average, unusable from one reading.', t: 0, params: { bias: 0, noise: 40 } },
  ],
  title: 'Bias, scatter, and the two error budgets',
  summary:
    'Twelve shots at a fixed target. The bias slider moves the mean away from the true centre, which costs accuracy. The noise slider widens the cloud around the mean, which costs precision. A sensor can fail either test independently.',
  controls: [
    { kind: 'Slider', id: 'bias', label: 'Bias', min: -40, max: 40, step: 5, value: 14, unit: 'mm' },
    { kind: 'Slider', id: 'noise', label: 'Noise σ', min: 0, max: 40, step: 1, value: 9, unit: 'mm' },
  ],
  height: (w) => (w < 560 ? 344 : 340),
  probe: true,
  draw: (g, params, frame) => {
    const bias = numParam(params, 'bias', 14)
    const sigma = numParam(params, 'noise', 9)
    const shots = 12
    const top = figureClaim(
      g,
      'Accuracy and precision are separate budgets',
      'Two separate budgets',
      `|bias| ${Math.abs(bias).toFixed(0)} mm · σ ${sigma.toFixed(0)} mm`,
      `bias ${Math.abs(bias).toFixed(0)} · σ ${sigma.toFixed(0)}`,
    )

    const verdictW = g.w >= 560 ? 132 : 0
    const bottomBand = g.w >= 560 ? 30 : 54
    const size = Math.min(g.h - top - bottomBand, g.w - verdictW - 72)
    const groupW = size + verdictW
    const cx = (g.w - groupW) / 2 + size / 2
    const cy = top + (g.h - top - bottomBand) / 2 - 2
    const radius = size / 2
    /* Fixed scale, sized for the worst case the sliders can produce (40mm bias
       plus 40mm sigma), so the cloud never leaves the plate and the rings mean
       the same thing at every setting. */
    const mm = radius / 84

    /* Target rings at 20 and 40 mm */
    for (const ring of [20, 40, 60]) {
      g.ctx.save()
      g.ctx.strokeStyle = ring === 60 ? Plot.COLOR.rule : Plot.COLOR.grid
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.arc(cx, cy, ring * mm, 0, Math.PI * 2)
      g.ctx.stroke()
      g.ctx.restore()
    }
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    g.ctx.moveTo(cx - 60 * mm, cy)
    g.ctx.lineTo(cx + 60 * mm, cy)
    g.ctx.moveTo(cx, cy - 60 * mm)
    g.ctx.lineTo(cx, cy + 60 * mm)
    g.ctx.stroke()
    g.ctx.restore()

    /* True value */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.reference
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.beginPath()
    g.ctx.moveTo(cx - 7, cy - 7)
    g.ctx.lineTo(cx + 7, cy + 7)
    g.ctx.moveTo(cx + 7, cy - 7)
    g.ctx.lineTo(cx - 7, cy + 7)
    g.ctx.stroke()
    g.ctx.restore()

    /* Mean sits at a fixed bearing so the bias is visible as a displacement */
    const bearing = -0.6
    const meanX = cx + Math.cos(bearing) * bias * mm
    const meanY = cy + Math.sin(bearing) * bias * mm

    /* Shots around the mean */
    let sumSq = 0
    for (let j = 0; j < shots; j += 1) {
      const dx = gaussian(j, 1) * sigma
      const dy = gaussian(j, 2) * sigma
      sumSq += dx * dx + dy * dy
      /* A Gaussian has tails: at σ = 40 mm a shot can land past the plate. Pull
         the drawn point to the plate edge and dim it, so the reader sees "far
         outside" rather than a dot sliced in half by the bezel. */
      let sx = meanX + dx * mm
      let sy = meanY + dy * mm
      const inset = 5
      const minX = inset
      const maxX = g.w - inset
      const minY = top + inset
      const maxY = g.h - inset
      let clipped = false
      if (sx < minX || sx > maxX || sy < minY || sy > maxY) {
        clipped = true
        const cxr = sx - meanX
        const cyr = sy - meanY
        let k = 1
        if (sx < minX) k = Math.min(k, (minX - meanX) / cxr)
        if (sx > maxX) k = Math.min(k, (maxX - meanX) / cxr)
        if (sy < minY) k = Math.min(k, (minY - meanY) / cyr)
        if (sy > maxY) k = Math.min(k, (maxY - meanY) / cyr)
        if (Number.isFinite(k) && k > 0 && k < 1) {
          sx = meanX + cxr * k
          sy = meanY + cyr * k
        } else {
          sx = Math.max(minX, Math.min(maxX, sx))
          sy = Math.max(minY, Math.min(maxY, sy))
        }
      }
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.counter, 0.4, clipped ? 0.22 : 0.5)
      g.ctx.beginPath()
      g.ctx.arc(sx, sy, 3.4, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
    }
    const rms = Math.sqrt(sumSq / shots)

    /* Mean marker */
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.ink
    g.ctx.beginPath()
    g.ctx.arc(meanX, meanY, 4.6, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.restore()

    /* Bias vector */
    if (Math.abs(bias) > 2) {
      arrow(g, cx, cy, meanX, meanY, Plot.COLOR.reference)
      sans(
        g,
        'bias',
        meanX + Math.cos(bearing) * 10 - Math.sin(bearing) * 15,
        meanY + Math.sin(bearing) * 10 + Math.cos(bearing) * 15,
        'left',
        Plot.COLOR.reference,
        Plot.SIZE.tick,
        600,
        true,
      )
    }

    /* Precision ring: one sigma around the mean */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([4, 3])
    g.ctx.beginPath()
    g.ctx.arc(meanX, meanY, Math.max(2, sigma * mm), 0, Math.PI * 2)
    g.ctx.stroke()
    g.ctx.restore()

    /* Radial probe: the pointer reports its own distance from truth, which is
       the number the two budgets are arguing about. */
    const pointer = frame.pointer
    if (pointer.inside) {
      const pxr = pointer.x - cx
      const pyr = pointer.y - cy
      const r = Math.hypot(pxr, pyr) / mm
      if (r > 2 && r < 90) {
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.globalAlpha = 0.55
        g.ctx.lineWidth = Plot.LINE.hair
        g.ctx.setLineDash([2, 4])
        g.ctx.beginPath()
        g.ctx.arc(cx, cy, r * mm, 0, Math.PI * 2)
        g.ctx.stroke()
        g.ctx.restore()
        const label = `r ${r.toFixed(0)} mm`
        const lx = Math.min(g.w - 10, cx + r * mm + 8)
        const ly = Math.max(top + 12, Math.min(g.h - 12, cy - r * mm - 6))
        sans(g, label, lx, ly, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
      }
    }

    /* Verdict column */
    const verdictX = cx + radius + 12
    if (g.w >= 560) {
      sans(g, 'accuracy', verdictX, cy - 22, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 700)
      sans(g, `${Math.abs(bias).toFixed(0)} mm`, verdictX, cy - 6, 'left', Plot.COLOR.ink, Plot.SIZE.label, 600)
      sans(g, 'precision', verdictX, cy + 18, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 700)
      sans(g, `${rms.toFixed(0)} mm`, verdictX, cy + 34, 'left', Plot.COLOR.ink, Plot.SIZE.label, 600)
    }
    sans(g, 'true value', cx, cy + radius + 16, 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500, true)
    if (g.w < 560) {
      const stats = `accuracy ${Math.abs(bias).toFixed(0)} mm · precision ${rms.toFixed(0)} mm`
      sans(
        g,
        stats,
        g.w / 2,
        Math.min(g.h - 16, cy + radius + 36),
        'center',
        Plot.COLOR.ink,
        Plot.SIZE.tick,
        600,
      )
    }
    hline(g, cx - radius + 6, cx - radius + 6 + 20 * mm, cy - radius + 8, Plot.COLOR.tick)
    sans(g, '20 mm', cx - radius + 10 + 20 * mm, cy - radius + 8, 'left', Plot.COLOR.tick, Plot.SIZE.tick, 500)
  },
}

/* ---------------------------------------------------------------------------
   03 — Grid resolution is a trade, not a setting
--------------------------------------------------------------------------- */

const ROOM_W = 8
const ROOM_H = 5

type Segment = Readonly<{ x0: number; y0: number; x1: number; y1: number }>

const SCENE: ReadonlyArray<Segment> = [
  { x0: 0, y0: 0, x1: ROOM_W, y1: 0 },
  { x0: ROOM_W, y0: 0, x1: ROOM_W, y1: ROOM_H },
  { x0: ROOM_W, y0: ROOM_H, x1: 0, y1: ROOM_H },
  { x0: 0, y0: ROOM_H, x1: 0, y1: 0 },
  { x0: 2.1, y0: 0.3, x1: 5.3, y1: 3.5 },
  { x0: 1.0, y0: 3.4, x1: 1.0, y1: 4.7 },
]

const sampleScene = (step: number): ReadonlyArray<readonly [number, number]> => {
  const points: Array<readonly [number, number]> = []
  for (const seg of SCENE) {
    const length = Math.hypot(seg.x1 - seg.x0, seg.y1 - seg.y0)
    const n = Math.max(2, Math.ceil(length / step))
    for (let i = 0; i <= n; i += 1) {
      const t = i / n
      points.push([seg.x0 + (seg.x1 - seg.x0) * t, seg.y0 + (seg.y1 - seg.y0) * t])
    }
  }
  /* Pillar: a discrete object that gets coarser, never bigger. */
  const pillarX = 6.5
  const pillarY = 3.5
  const pillarR = 0.22
  for (let i = 0; i < 28; i += 1) {
    const a = (i / 28) * Math.PI * 2
    points.push([pillarX + Math.cos(a) * pillarR, pillarY + Math.sin(a) * pillarR])
  }
  return points
}

const gridResolution: FigureSpec = {
  id: 'amr02-grid-resolution',
  frames: [
    { caption: 'Coarse cells: 0.6 m, cheap in memory and wrong by up to half a metre.', t: 0, params: { cell: 0.6 } },
    { caption: '0.25 m: the diagonal survives as a staircase.', t: 0, params: { cell: 0.25 } },
    { caption: '0.1 m: geometry kept, memory spent.', t: 0, params: { cell: 0.1 } },
  ],
  title: 'Occupancy cells at three resolutions',
  summary:
    'One laser scan of a room, its diagonal wall and a pillar, rasterised into square cells. Finer cells keep the geometry and cost memory; coarser cells are cheap and misplace the wall by up to a cell diagonal. The slider is the whole trade.',
  controls: [
    { kind: 'Slider', id: 'cell', label: 'Cell size', min: 0.1, max: 1.0, step: 0.05, value: 0.25, unit: 'm' },
  ],
  height: (w) => (w < 560 ? 300 : 324),
  probe: true,
  draw: (g, params, frame) => {
    const cell = numParam(params, 'cell', 0.25)
    const points = sampleScene(0.02)
    const occupied = new Set<string>()
    for (const [x, y] of points) {
      const cx = Math.floor(Math.min(ROOM_W - 1e-6, Math.max(0, x)) / cell)
      const cy = Math.floor(Math.min(ROOM_H - 1e-6, Math.max(0, y)) / cell)
      occupied.add(`${cx}:${cy}`)
    }
    const top = figureClaim(
      g,
      'Finer cells buy geometry with memory',
      'Finer cells, more memory',
      `${occupied.size} cells · offset ≤ ${(cell * 0.7071).toFixed(2)} m`,
      `${occupied.size} cells`,
    )

    const pad = 16
    const availW = g.w - pad * 2
    const availH = g.h - top - 42
    const scale = Math.min(availW / ROOM_W, availH / ROOM_H)
    const drawW = ROOM_W * scale
    const drawH = ROOM_H * scale
    const ox = pad + (availW - drawW) / 2
    const oy = top + (availH - drawH) / 2
    const px = (x: number): number => ox + x * scale
    const py = (y: number): number => oy + drawH - y * scale

    const cols = Math.round(ROOM_W / cell)
    const rows = Math.round(ROOM_H / cell)
    const cw = drawW / cols
    const ch = drawH / rows

    occupied.forEach((key) => {
      const [cxRaw, cyRaw] = key.split(':')
      const cx = Number(cxRaw)
      const cy = Number(cyRaw)
      g.ctx.save()
      g.ctx.fillStyle = Plot.tint(Plot.COLOR.system, 0.3, 0.28)
      g.ctx.fillRect(px(cx * cell) + 0.4, py((cy + 1) * cell) + 0.4, cw - 0.8, ch - 0.8)
      g.ctx.restore()
    })

    /* True geometry, hairline, so the quantisation is visible. */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.tint(Plot.COLOR.ink, 0.4, 0.28)
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.beginPath()
    for (const seg of SCENE) {
      g.ctx.moveTo(px(seg.x0), py(seg.y0))
      g.ctx.lineTo(px(seg.x1), py(seg.y1))
    }
    g.ctx.arc(px(6.5), py(3.5), 0.22 * scale, 0, Math.PI * 2)
    g.ctx.stroke()
    g.ctx.restore()

    /* Pillar callout, only when there is room for it. */
    if (g.w >= 520) {
      haloedLeader(g, px(6.5) + 40, py(3.5) - 34, px(6.5), py(3.5))
      sans(g, 'pillar', px(6.5) + 44, py(3.5) - 34, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600)
    }
    /* Dimension bracket under the room: a tick at each end and one label. */
    const dimY = py(0) + 13
    hline(g, px(0), px(ROOM_W), dimY, Plot.COLOR.tick)
    hline(g, px(0), px(0), dimY - 4, Plot.COLOR.tick)
    hline(g, px(ROOM_W), px(ROOM_W), dimY - 4, Plot.COLOR.tick)
    sans(g, `${ROOM_W} m`, px(ROOM_W / 2), dimY + 12, 'center', Plot.COLOR.tick, Plot.SIZE.tick, 500)

    /* Cell probe: point at a cell to see what the robot actually stores. */
    const pointer = frame.pointer
    if (pointer.inside) {
      const gx = Math.floor((pointer.x - ox) / (scale * cell))
      const gy = Math.floor((ROOM_H - (pointer.y - oy) / scale) / cell)
      if (gx >= 0 && gy >= 0 && gx < cols && gy < rows) {
        const key = `${gx}:${gy}`
        const filled = occupied.has(key)
        g.ctx.save()
        g.ctx.strokeStyle = Plot.COLOR.ink
        g.ctx.lineWidth = Plot.LINE.guide
        g.ctx.strokeRect(px(gx * cell) + 0.5, py((gy + 1) * cell) + 0.5, cw - 1, ch - 1)
        g.ctx.restore()
        const label = `cell ${gx},${gy} · ${filled ? 'occupied' : 'free'} · ${cell.toFixed(2)} m`
        const lx = Math.min(g.w - 10, px(gx * cell) + cw + 10)
        const ly = Math.max(top + 10, py((gy + 1) * cell) - 8)
        sans(g, label, lx, ly, 'left', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
      }
    }
  },
}

/* ---------------------------------------------------------------------------
   04 — The perception loop, frame by frame
--------------------------------------------------------------------------- */

const PERCEPTION_STAGES = [
  { key: 'sense', label: 'Sensing', note: 'raw measurements arrive' },
  { key: 'feature', label: 'Features', note: 'the data are summarised' },
  { key: 'match', label: 'Match', note: 'predictions meet features' },
  { key: 'update', label: 'Update', note: 'the belief is corrected' },
  { key: 'model', label: 'Belief', note: 'a state is carried forward' },
] as const

const perceptionLoop: FigureSpec = {
  id: 'amr02-perception-loop',
  title: 'Perception as a predict–measure–correct loop',
  summary:
    'Sensing, feature extraction, matching against a prediction, updating the belief, and predicting forward again. Step through the three frames to see where the loop closes.',
  controls: [],
  frames: [
    { caption: 'Raw measurements enter and are summarised into features.', t: 0 },
    { caption: 'Features are matched against what the model expected to see.', t: 0.5 },
    { caption: 'The residual updates the belief, and the model predicts the next observation.', t: 1 },
  ],
  height: (w) => (w < 560 ? 248 : 186),
  draw: (g, _params, frame) => {
    const compact = g.w < 480
    const top = figureClaim(
      g,
      'A measurement only matters against a prediction',
      'Only against a prediction',
      'predict · measure · correct',
      'three frames',
    )
    const marginLeft = compact ? 34 : 16
    const margin = compact ? 34 : 16
    const gap = 10
    const cols = compact ? 2 : 5
    const rows = compact ? 3 : 1
    const boxW = (g.w - marginLeft - margin - gap * (cols - 1)) / cols
    const boxH = compact ? 42 : 58
    const stripTop = top + 6

    const focus = frame.t < 0.25 ? 1 : frame.t < 0.75 ? 2 : 3
    const litUpTo = frame.t < 0.75 ? focus : 4

    const rects = PERCEPTION_STAGES.map((stage, index) => {
      const c = index % cols
      const r = Math.floor(index / cols)
      return {
        stage,
        index,
        x: marginLeft + c * (boxW + gap),
        y: stripTop + r * (boxH + gap),
        w: boxW,
        h: boxH,
      }
    })

    rects.forEach((rect) => {
      const live = rect.index <= litUpTo
      const fixing = rect.index === focus && (frame.t > 0.25 || focus > 1)
      g.ctx.save()
      if (fixing) {
        g.ctx.fillStyle = Plot.tint(Plot.COLOR.signal, 0.1, 0.1)
        g.ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
      }
      g.ctx.restore()
      box(
        g,
        rect.x,
        rect.y,
        rect.w,
        rect.h,
        fixing ? Plot.COLOR.signal : live ? Plot.COLOR.rule : Plot.COLOR.grid,
      )
      sans(
        g,
        rect.stage.label,
        rect.x + rect.w / 2,
        rect.y + rect.h / 2 - (compact ? 0 : 6),
        'center',
        live ? Plot.COLOR.ink : Plot.COLOR.tick,
        Plot.SIZE.tick,
        live ? 700 : 500,
      )
      if (!compact) {
        /* Only print the note if the card can hold it: five columns at tablet
           width are narrower than some of these sentences. */
        const noteW = Plot.measure(g.ctx, rect.stage.note, Plot.SIZE.tick, 500)
        if (noteW <= rect.w - 10) {
          sans(g, rect.stage.note, rect.x + rect.w / 2, rect.y + rect.h / 2 + 11, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 500)
        }
      }
    })

    if (!compact) {
      for (let i = 0; i < rects.length - 1; i += 1) {
        const a = rects[i]!
        const b = rects[i + 1]!
        arrow(g, a.x + a.w + 2, a.y + a.h / 2, b.x - 2, b.y + b.h / 2, i < litUpTo ? Plot.COLOR.ink : Plot.COLOR.rule)
      }
    }

    /* Prediction return: under the row on wide plates, down the left lane on
       narrow ones, where "under the row" would run off the canvas. */
    const first = rects[0]!
    const last = rects[rects.length - 1]!
    const matchRect = rects[2] ?? first
    const live = frame.t > 0.75 ? Plot.COLOR.system : Plot.COLOR.rule
    g.ctx.save()
    g.ctx.strokeStyle = live
    g.ctx.lineWidth = Plot.LINE.guide
    g.ctx.setLineDash(frame.t > 0.75 ? [] : [4, 4])
    g.ctx.beginPath()
    if (compact) {
      const laneX = marginLeft - 18
      const fromY = last.y + last.h / 2
      const toY = matchRect.y + matchRect.h / 2
      g.ctx.moveTo(last.x, fromY)
      g.ctx.lineTo(laneX, fromY)
      g.ctx.lineTo(laneX, toY)
      g.ctx.stroke()
      g.ctx.restore()
      arrow(g, laneX, toY, matchRect.x - 2, toY, live)
      g.ctx.save()
      g.ctx.translate(laneX - 5, (fromY + toY) / 2)
      g.ctx.rotate(-Math.PI / 2)
      sans(g, 'prediction', 0, 0, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600)
      g.ctx.restore()
    } else {
      const arcY = stripTop + rows * boxH + (rows - 1) * gap + 18
      g.ctx.moveTo(last.x + last.w / 2, last.y + last.h)
      g.ctx.lineTo(last.x + last.w / 2, arcY)
      g.ctx.lineTo(matchRect.x + matchRect.w / 2, arcY)
      g.ctx.stroke()
      g.ctx.restore()
      arrow(
        g,
        matchRect.x + matchRect.w / 2 + 4,
        arcY,
        matchRect.x + matchRect.w / 2,
        matchRect.y + matchRect.h + 2,
        live,
      )
      sans(
        g,
        'prediction',
        (last.x + last.w / 2 + matchRect.x + matchRect.w / 2) / 2,
        arcY + 12,
        'center',
        Plot.COLOR.muted,
        Plot.SIZE.tick,
        600,
        true,
      )
    }
  },
}

export const figures02: ReadonlyArray<FigureSpec> = [
  rangeBeam,
  accuracyPrecision,
  gridResolution,
  perceptionLoop,
]
