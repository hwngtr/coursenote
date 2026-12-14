/* Figure set for Lecture 04 — differential-drive kinematics, the instantaneous
   centre of rotation, and what the wheel constraints leave controllable. */

import { Plot } from './kernel'
import { mathText, sans } from './plate'
import { barsFigure, curveFigure, figureClaim, numParam, strParam } from './archetypes'
import type { FigureCanvas, FigureParams, FigureSpec, FrameState } from './types'


/* ---------------------------------------------------------------------------
   Hero — two wheel speeds and the centre they imply
--------------------------------------------------------------------------- */

type HeroPose = Readonly<{ x: number; y: number; th: number }>

const HERO_STEPS = 180
const HERO_DT = 0.06
const HERO_T = HERO_STEPS * HERO_DT

const heroRollout = (vel: number, om: number): ReadonlyArray<HeroPose> => {
  let x = 0
  let y = 0
  let th = 0
  const pts: HeroPose[] = [{ x, y, th }]
  for (let i = 0; i < HERO_STEPS; i += 1) {
    if (Math.abs(om) < 1e-9) {
      x += vel * HERO_DT * Math.cos(th)
      y += vel * HERO_DT * Math.sin(th)
    } else {
      const rd = vel / om
      const nth = th + om * HERO_DT
      x += rd * (Math.sin(nth) - Math.sin(th))
      y += -rd * (Math.cos(nth) - Math.cos(th))
      th = nth
    }
    pts.push({ x, y, th })
  }
  return pts
}

/* Scrub state: the playhead advances on the host ambient clock (ping-pong with
   eased turnarounds), pauses while dragged, and carries flick inertia on
   release. The host already gates the loop on visibility and reduced motion
   (ambient stays 0 then, so the playhead simply holds still). */
type HeroScrubState = {
  u: number
  phase: number
  dir: number
  inertiaVel: number
  scrubVel: number
  lastScrubT: number
  lastScrubU: number
  dragging: boolean
  lastAmbient: number
  lastG: FigureCanvas | null
  lastParams: FigureParams | null
  lastFrame: FrameState | null
  rollKey: string
  rollPts: ReadonlyArray<HeroPose> | null
  rollBounds: Readonly<{ mnX: number; mxX: number; mnY: number; mxY: number }> | null
}

const heroScrubByCanvas = new WeakMap<HTMLCanvasElement, HeroScrubState>()
const heroScrubFor = (canvas: HTMLCanvasElement): HeroScrubState => {
  let st = heroScrubByCanvas.get(canvas)
  if (!st) {
    st = {
      u: 0.18,
      phase: 0.18,
      dir: 1,
      inertiaVel: 0,
      scrubVel: 0,
      lastScrubT: 0,
      lastScrubU: 0.18,
      dragging: false,
      lastAmbient: 0,
      lastG: null,
      lastParams: null,
      lastFrame: null,
      rollKey: '',
      rollPts: null,
      rollBounds: null,
    }
    heroScrubByCanvas.set(canvas, st)
  }
  return st
}
const heroScrubWired = new WeakSet<HTMLCanvasElement>()

/* Inverse of the smootherstep used for autoplay turnarounds, so re-basing the
   phase after a manual scrub does not jump the playhead. */
const invSmootherstep = (u: number): number => {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2
    const v = mid * mid * mid * (mid * (mid * 6 - 15) + 10)
    if (v < u) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

const scrubTrackOf = (w: number, h: number): Readonly<{ x0: number; x1: number; y: number }> => ({
  x0: w < 440 ? 40 : 48,
  x1: w < 440 ? w - 40 : w - 48,
  y: h - 26,
})

const redrawHeroScrub = (canvas: HTMLCanvasElement): void => {
  const st = heroScrubFor(canvas)
  if (st.lastG && st.lastParams && st.lastFrame) drawTimeScrub(st.lastG, st.lastParams, st.lastFrame)
}

const wireHeroScrub = (canvas: HTMLCanvasElement): void => {
  if (heroScrubWired.has(canvas)) return
  heroScrubWired.add(canvas)
  const st = heroScrubFor(canvas)
  canvas.setAttribute('tabindex', '0')
  canvas.setAttribute(
    'aria-label',
    'Time scrubber for the run. Drag the time bar at the bottom, or focus here and use the left and right arrow keys; hold Shift to step further.',
  )
  const pos = (e: PointerEvent): Readonly<{ x: number; y: number; w: number; h: number }> => {
    const r = canvas.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }
  }
  const applyU = (x: number, w: number): void => {
    const tr = scrubTrackOf(w, 0)
    const nu = Math.max(0, Math.min(1, (x - tr.x0) / Math.max(1, tr.x1 - tr.x0)))
    const now = performance.now()
    if (st.lastScrubT > 0 && now > st.lastScrubT) {
      const inst = Math.max(-3, Math.min(3, (nu - st.lastScrubU) / ((now - st.lastScrubT) / 1000)))
      st.scrubVel = st.scrubVel * 0.7 + inst * 0.3
    }
    st.lastScrubT = now
    st.lastScrubU = nu
    st.u = nu
    st.phase = invSmootherstep(nu)
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (st.dragging || e.isPrimary === false) return
    const p = pos(e)
    if (p.y < p.h - 56) return
    st.dragging = true
    st.inertiaVel = 0
    st.scrubVel = 0
    st.lastScrubT = 0
    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {
      /* pointer already released; the move/up handlers still track it */
    }
    applyU(p.x, p.w)
    redrawHeroScrub(canvas)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!st.dragging || e.isPrimary === false) return
    const p = pos(e)
    applyU(p.x, p.w)
    redrawHeroScrub(canvas)
  })
  const release = (e: PointerEvent, flick: boolean): void => {
    if (e.isPrimary === false) return
    st.dragging = false
    st.inertiaVel = flick && Math.abs(st.scrubVel) > 0.25 ? st.scrubVel : 0
    if (st.inertiaVel !== 0) st.dir = Math.sign(st.inertiaVel)
    st.scrubVel = 0
    st.lastScrubT = 0
  }
  canvas.addEventListener('pointerup', (e) => release(e, true))
  canvas.addEventListener('pointercancel', (e) => release(e, false))
  canvas.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const step = (e.shiftKey ? 0.1 : 0.02) * (e.key === 'ArrowRight' ? 1 : -1)
    st.u = Math.max(0, Math.min(1, st.u + step))
    st.phase = invSmootherstep(st.u)
    st.inertiaVel = 0
    redrawHeroScrub(canvas)
  })
}

function drawTimeScrub(g: FigureCanvas, params: FigureParams, frame: FrameState): void {
  const st = heroScrubFor(g.canvas)
  st.lastG = g
  st.lastParams = params
  st.lastFrame = frame
  wireHeroScrub(g.canvas)

  const vL = numParam(params, 'vL', 0.15)
  const vR = numParam(params, 'vR', 0.45)
  const track = numParam(params, 'track', 0.4)
  const l = track / 2
  const vel = (vL + vR) / 2
  const om = (vR - vL) / (2 * l)
  const straight = Math.abs(vR - vL) < 0.015
  const R = straight ? Infinity : (l * (vR + vL)) / (vR - vL)
  const radiusText = Number.isFinite(R) ? `${Math.abs(R).toFixed(2)} m` : '∞'

  /* Advance the playhead on the ambient clock: ping-pong through a smootherstep
     so speed passes through zero at both ends instead of reversing abruptly. */
  const dtRaw = frame.ambient - st.lastAmbient
  st.lastAmbient = frame.ambient
  const dt = dtRaw > 0 && dtRaw < 0.1 ? dtRaw : 0
  if (dt > 0 && !st.dragging) {
    if (st.inertiaVel !== 0) {
      st.u += st.inertiaVel * dt
      if (st.u > 1) {
        st.u = 2 - st.u
        st.inertiaVel *= -0.4
        st.dir = -1
      } else if (st.u < 0) {
        st.u = -st.u
        st.inertiaVel *= -0.4
        st.dir = 1
      }
      st.inertiaVel *= Math.exp(-3.2 * dt)
      if (Math.abs(st.inertiaVel) < 0.03) {
        st.inertiaVel = 0
        st.phase = st.dir >= 0 ? invSmootherstep(st.u) : 2 - invSmootherstep(st.u)
      }
    } else {
      st.phase = (st.phase + dt / 6.5) % 2
      const tri = st.phase < 1 ? st.phase : 2 - st.phase
      st.u = tri * tri * tri * (tri * (tri * 6 - 15) + 10)
    }
  }
  const u = st.u
  const tNow = u * HERO_T

  const top = figureClaim(
    g,
    'The same run at every moment, stamped along its path',
    'Every moment of the run',
    `R ${radiusText} · ω ${om.toFixed(2)} rad/s`,
    `R ${radiusText} · ω ${om.toFixed(2)}`,
  )

  if (g.w >= 560) {
    mathText(g, 'R = (track/2)(v_R + v_L)/(v_R - v_L)', 16, top + 8, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO, 500)
    mathText(g, 'ω = (v_R - v_L) / track', 16, top + 26, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO, 500)
  }

  const rollKey = `${vel}|${om}`
  if (st.rollKey !== rollKey || !st.rollPts || !st.rollBounds) {
    const rolled = heroRollout(vel, om)
    let mnX = Infinity
    let mxX = -Infinity
    let mnY = Infinity
    let mxY = -Infinity
    for (const p of rolled) {
      mnX = Math.min(mnX, p.x)
      mxX = Math.max(mxX, p.x)
      mnY = Math.min(mnY, p.y)
      mxY = Math.max(mxY, p.y)
    }
    st.rollKey = rollKey
    st.rollPts = rolled
    st.rollBounds = { mnX, mxX, mnY, mxY }
  }
  const pts = st.rollPts
  const fi = u * (pts.length - 1)
  const i0 = Math.max(0, Math.min(pts.length - 2, Math.floor(fi)))
  const fr = fi - i0
  const pa = pts[i0]!
  const pb = pts[i0 + 1]!
  const pose: HeroPose = {
    x: pa.x + (pb.x - pa.x) * fr,
    y: pa.y + (pb.y - pa.y) * fr,
    th: pa.th + (pb.th - pa.th) * fr,
  }
  const deg = (((pose.th * 180) / Math.PI) % 360 + 360) % 360

  const small = g.w < 440
  if (small) {
    mathText(g, `t ${tNow.toFixed(1)} s · θ ${deg.toFixed(0)}°`, 16, top + 20, 'left', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO, 500)
  } else {
    const lines = [
      `t ${tNow.toFixed(1)} s`,
      `x ${pose.x.toFixed(2)} · y ${pose.y.toFixed(2)} m`,
      `θ ${deg.toFixed(0)}°`,
      `v ${vel.toFixed(2)} · ω ${om.toFixed(2)}`,
    ]
    lines.forEach((s, i) =>
      mathText(g, s, g.w - 16, top + 24 + i * 17, 'right', Plot.COLOR.muted, Plot.SIZE.tick, Plot.MONO, 500),
    )
    sans(g, 'stamps = the same run, earlier', g.w - 16, top + 94, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
  }

  /* Fit the whole run into the field beside the readouts. */
  const { mnX, mxX, mnY, mxY } = st.rollBounds!
  const aL = small ? 46 : 52
  const areaW = Math.max(90, g.w - aL - (small ? 16 : g.w * 0.34))
  const areaTop = top + (small ? 44 : 46)
  const areaBottom = g.h - 58
  const areaH = Math.max(60, areaBottom - areaTop)
  let Sf = 300
  if (mxX - mnX > 1e-6) Sf = Math.min(Sf, areaW / (mxX - mnX))
  if (mxY - mnY > 1e-6) Sf = Math.min(Sf, areaH / (mxY - mnY))
  if (mxX - mnX < 1e-6 && mxY - mnY < 1e-6) Sf = 92
  Sf = Math.max(40, Math.min(300, Sf))
  const ox = aL + areaW / 2 - ((mnX + mxX) / 2) * Sf
  const oy = areaTop + areaH / 2 + ((mnY + mxY) / 2) * Sf
  const P = (p: Readonly<{ x: number; y: number }>): Readonly<{ x: number; y: number }> => ({
    x: ox + p.x * Sf,
    y: oy - p.y * Sf,
  })
  const posePx = P(pose)

  /* Full run faint, travelled portion solid. */
  g.ctx.save()
  g.ctx.strokeStyle = Plot.tint(Plot.COLOR.system, 0.5, 0.55)
  g.ctx.lineWidth = Plot.LINE.data
  g.ctx.beginPath()
  pts.forEach((p, i) => {
    const s = P(p)
    if (i === 0) g.ctx.moveTo(s.x, s.y)
    else g.ctx.lineTo(s.x, s.y)
  })
  g.ctx.stroke()
  g.ctx.strokeStyle = Plot.COLOR.system
  g.ctx.lineWidth = Plot.LINE.data + 0.5
  g.ctx.beginPath()
  for (let i = 0; i <= i0; i += 1) {
    const s = P(pts[i]!)
    if (i === 0) g.ctx.moveTo(s.x, s.y)
    else g.ctx.lineTo(s.x, s.y)
  }
  g.ctx.lineTo(posePx.x, posePx.y)
  g.ctx.stroke()
  g.ctx.restore()

  /* Pose stamps along the run; a pure spin collapses them onto one point, so
     there the stamps become heading ticks on a sweep circle. */
  const spinning = mxX - mnX < 0.02 && mxY - mnY < 0.02 && Math.abs(om) > 0.05
  if (spinning) {
    const c0 = P(pts[0]!)
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([3, 4])
    g.ctx.beginPath()
    g.ctx.arc(c0.x, c0.y, 50, 0, Math.PI * 2)
    g.ctx.stroke()
    g.ctx.setLineDash([])
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.data + 0.5
    g.ctx.beginPath()
    g.ctx.arc(c0.x, c0.y, 50, 0, -pose.th, pose.th > 0)
    g.ctx.stroke()
    g.ctx.strokeStyle = Plot.COLOR.muted
    g.ctx.lineWidth = Plot.LINE.data
    for (let i = 0; i < pts.length; i += 15) {
      const a = pts[i]!.th
      g.ctx.beginPath()
      g.ctx.moveTo(c0.x + 42 * Math.cos(a), c0.y - 42 * Math.sin(a))
      g.ctx.lineTo(c0.x + 58 * Math.cos(a), c0.y - 58 * Math.sin(a))
      g.ctx.stroke()
    }
    g.ctx.restore()
  } else {
    for (let i = 0; i < pts.length; i += 15) {
      const stamp = pts[i]!
      const s = P(stamp)
      g.ctx.save()
      g.ctx.translate(s.x, s.y)
      g.ctx.rotate(-stamp.th)
      g.ctx.globalAlpha = 0.55
      g.ctx.strokeStyle = Plot.COLOR.muted
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.strokeRect(-11, -6, 22, 12)
      g.ctx.beginPath()
      g.ctx.moveTo(11, -3)
      g.ctx.lineTo(16, 0)
      g.ctx.lineTo(11, 3)
      g.ctx.closePath()
      g.ctx.stroke()
      g.ctx.restore()
    }
  }

  /* The instantaneous centre: where the fitted circle is centred. */
  if (Number.isFinite(R) && Math.abs(R) > 0.001) {
    const ip = P({ x: 0, y: R })
    if (ip.x > 24 && ip.x < g.w - 24 && ip.y > areaTop - 6 && ip.y < areaBottom + 6) {
      const start = P({ x: 0, y: 0 })
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.rule
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([3, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(start.x, start.y)
      g.ctx.lineTo(ip.x, ip.y)
      g.ctx.stroke()
      g.ctx.setLineDash([])
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      g.ctx.moveTo(ip.x - 7, ip.y)
      g.ctx.lineTo(ip.x + 7, ip.y)
      g.ctx.moveTo(ip.x, ip.y - 7)
      g.ctx.lineTo(ip.x, ip.y + 7)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, 'ICR', ip.x + 11, ip.y - 10, 'left', Plot.COLOR.system, Plot.SIZE.tick, 700, true)
    }
  } else if (straight) {
    sans(g, 'ICR at infinity', aL + 2, areaTop + 14, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
  }

  /* The playhead robot, with wheel spokes turned by distance travelled. */
  const trackPx = Math.max(22, track * 92)
  g.ctx.save()
  g.ctx.translate(posePx.x, posePx.y)
  g.ctx.rotate(-pose.th)
  g.ctx.fillStyle = Plot.COLOR.stage
  g.ctx.strokeStyle = Plot.COLOR.ink
  g.ctx.lineWidth = Plot.LINE.data
  g.ctx.fillRect(-34, -trackPx / 2 - 5, 68, trackPx + 10)
  g.ctx.strokeRect(-34, -trackPx / 2 - 5, 68, trackPx + 10)
  g.ctx.fillStyle = Plot.COLOR.ink
  g.ctx.beginPath()
  g.ctx.moveTo(34, -6)
  g.ctx.lineTo(50, 0)
  g.ctx.lineTo(34, 6)
  g.ctx.closePath()
  g.ctx.fill()
  const wheelAt = (speed: number, wy: number): void => {
    g.ctx.save()
    g.ctx.translate(0, wy)
    g.ctx.fillStyle = Plot.COLOR.ink
    g.ctx.fillRect(-7, -4, 14, 8)
    g.ctx.rotate((speed * tNow) / 0.09)
    g.ctx.strokeStyle = Plot.COLOR.stage
    g.ctx.lineWidth = 2
    g.ctx.beginPath()
    g.ctx.moveTo(-3.5, 0)
    g.ctx.lineTo(3.5, 0)
    g.ctx.stroke()
    g.ctx.restore()
  }
  wheelAt(vL, -trackPx / 2 - 5)
  wheelAt(vR, trackPx / 2 + 5)
  g.ctx.restore()

  /* Time bar with stamp ticks and the playhead handle. */
  const tr = scrubTrackOf(g.w, g.h)
  const hx = tr.x0 + u * (tr.x1 - tr.x0)
  g.ctx.save()
  g.ctx.strokeStyle = Plot.COLOR.rule
  g.ctx.lineWidth = Plot.LINE.hair
  g.ctx.beginPath()
  g.ctx.moveTo(tr.x0, tr.y)
  g.ctx.lineTo(tr.x1, tr.y)
  g.ctx.stroke()
  g.ctx.strokeStyle = Plot.COLOR.system
  g.ctx.lineWidth = Plot.LINE.data
  for (let i = 0; i < pts.length; i += 15) {
    const tx = tr.x0 + (i / (pts.length - 1)) * (tr.x1 - tr.x0)
    g.ctx.beginPath()
    g.ctx.moveTo(tx, tr.y - 4)
    g.ctx.lineTo(tx, tr.y + 4)
    g.ctx.stroke()
  }
  g.ctx.beginPath()
  g.ctx.moveTo(tr.x0, tr.y)
  g.ctx.lineTo(hx, tr.y)
  g.ctx.stroke()
  g.ctx.fillStyle = Plot.COLOR.ink
  g.ctx.strokeStyle = Plot.COLOR.system
  g.ctx.beginPath()
  g.ctx.arc(hx, tr.y, 10, 0, Math.PI * 2)
  g.ctx.fill()
  g.ctx.stroke()
  g.ctx.fillStyle = Plot.COLOR.stage
  g.ctx.beginPath()
  g.ctx.arc(hx, tr.y, 3, 0, Math.PI * 2)
  g.ctx.fill()
  g.ctx.restore()
  if (small) {
    sans(g, 'earlier stamps', 16, areaBottom + 16, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
  } else {
    sans(g, 'time — drag to scrub', tr.x0, tr.y - 16, 'left', Plot.COLOR.system, Plot.SIZE.tick, 600, true)
  }
  sans(g, `${tNow.toFixed(1)} s`, tr.x1, tr.y - 16, 'right', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
}

const differentialDrive: FigureSpec = {
  id: 'amr04-differential-drive',
  title: 'Two wheel speeds, one instantaneous centre',
  summary:
    'A differential drive seen from above, as one run you can scrub. The two wheel speeds set a forward velocity and a yaw rate; the base follows a single circular arc centred on the instantaneous centre of rotation, stamped at intervals along the path. Drag the time bar at the bottom (or focus the figure and use the arrow keys) to move the playhead; the readout reports the pose there. Equal speeds send the centre to infinity, opposite speeds collapse the path to a spin drawn as heading ticks.',
  controls: [
    { kind: 'Slider', id: 'vL', label: 'Left wheel speed', min: -0.6, max: 0.6, step: 0.05, value: 0.15, unit: 'm/s' },
    { kind: 'Slider', id: 'vR', label: 'Right wheel speed', min: -0.6, max: 0.6, step: 0.05, value: 0.45, unit: 'm/s' },
    { kind: 'Slider', id: 'track', label: 'Wheel track 2l', min: 0.24, max: 0.6, step: 0.02, value: 0.4, unit: 'm' },
  ],
  frames: [
    {
      caption: 'Equal wheel speeds: the centre is at infinity and the stamps line up straight as the base drives on.',
      t: 0,
      params: { vL: 0.35, vR: 0.35, track: 0.4 },
    },
    {
      caption: 'Right wheel faster: the playhead rides an arc around the instantaneous centre, marked on the plate.',
      t: 0,
      params: { vL: 0.15, vR: 0.45, track: 0.4 },
    },
    {
      caption: 'Opposite speeds: the path collapses to the midpoint and the heading ticks sweep around the spinning base.',
      t: 0,
      params: { vL: -0.35, vR: 0.35, track: 0.4 },
    },
  ],
  height: (w) => (w < 560 ? 348 : 364),
  ambientLoop: true,
  draw: drawTimeScrub,
}

/* ---------------------------------------------------------------------------
   Turn radius as a function of the wheel-speed difference
--------------------------------------------------------------------------- */

const TURN_X0 = 0.05
const TURN_X1 = 0.8

const turnSeries = (params: FigureParams) => {
  const track = numParam(params, 'track', 0.4)
  return [
    { label: 'mean speed 0.2 m/s', color: 'system' as const, fn: (dv: number) => (track * 0.2) / Math.max(0.05, dv) },
    { label: 'mean speed 0.5 m/s', color: 'accent' as const, fn: (dv: number) => (track * 0.5) / Math.max(0.05, dv) },
  ]
}

const turnRadius = curveFigure({
  id: 'amr04-turn-radius',
  title: 'The turn radius is a hyperbola in speed difference',
  summary:
    'For a fixed mean speed, the radius of the driven arc is the track times the mean speed divided by the difference between the wheel speeds. Shrinking the difference inflates the radius; a wider track stretches every curve.',
  xLabel: 'wheel-speed difference vR − vL (m/s)',
  yLabel: 'turn radius R (m)',
  xDomain: [0.05, 0.8],
  yDomain: 'auto',
  controls: [
    { kind: 'Slider', id: 'track', label: 'Wheel track 2l', min: 0.24, max: 0.6, step: 0.02, value: 0.4, unit: 'm' },
  ],
  series: turnSeries,
  frames: [
    { caption: 'A narrow track: 0.24 m between the wheels, so the same speed difference bends a tighter arc.', t: 0, params: { track: 0.24 } },
    { caption: 'A 0.4 m track: every radius grows with the lever arm from the midpoint to the wheel.', t: 0, params: { track: 0.4 } },
    { caption: 'A 0.6 m track: the same wheel speeds now describe a much larger circle, and the straight-ahead limit dominates.', t: 0, params: { track: 0.6 } },
  ],
  probe: (x, params) => {
    const track = numParam(params, 'track', 0.4)
    return `Δv ${x.toFixed(2)} m/s · R ${((track * 0.2) / Math.max(0.05, x)).toFixed(2)} m`
  },
  annotate: (g, p, params) => {
    const x = p.box.x + 4
    const y = p.box.y + p.box.h - 52
    const w = Math.min(196, p.box.w * 0.72)
    const h = 50
    g.ctx.save()
    g.ctx.beginPath()
    g.ctx.rect(x, y, w, h)
    g.ctx.clip()
    g.ctx.fillStyle = Plot.COLOR.stage
    g.ctx.fillRect(x, y, w, h)
    g.ctx.fillStyle = 'rgba(241,239,232,0.055)'
    for (let dx = 11; dx < g.w; dx += 22) {
      for (let dy = 11; dy < g.h; dy += 22) g.ctx.fillRect(dx, dy, 1.4, 1.4)
    }
    g.ctx.strokeStyle = Plot.COLOR.grid
    g.ctx.lineWidth = Plot.LINE.hair
    for (const gx of [0.2, 0.4, 0.6, 0.8]) {
      g.ctx.beginPath()
      g.ctx.moveTo(p.x(gx), p.box.y)
      g.ctx.lineTo(p.x(gx), p.box.y + p.box.h)
      g.ctx.stroke()
    }
    for (const gy of [0, 1, 2, 3, 4]) {
      g.ctx.beginPath()
      g.ctx.moveTo(p.box.x, p.y(gy))
      g.ctx.lineTo(p.box.x + p.box.w, p.y(gy))
      g.ctx.stroke()
    }
    turnSeries(params).forEach((series) => {
      g.ctx.save()
      g.ctx.strokeStyle = series.color === 'accent' ? Plot.COLOR.accent : Plot.COLOR.system
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      for (let i = 0; i <= 180; i += 1) {
        const dv = TURN_X0 + ((TURN_X1 - TURN_X0) * i) / 180
        const px = p.x(dv)
        const py = p.y(series.fn(dv))
        if (i === 0) g.ctx.moveTo(px, py)
        else g.ctx.lineTo(px, py)
      }
      g.ctx.stroke()
      g.ctx.restore()
    })
    g.ctx.restore()

    const entries = turnSeries(params)
    const lx = p.box.x + p.box.w - Math.min(160, p.box.w * 0.62)
    entries.forEach((series, index) => {
      const ly = p.box.y + 16 + index * 18
      g.ctx.save()
      g.ctx.strokeStyle = series.color === 'accent' ? Plot.COLOR.accent : Plot.COLOR.system
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      g.ctx.moveTo(lx, ly)
      g.ctx.lineTo(lx + 14, ly)
      g.ctx.stroke()
      g.ctx.restore()
      sans(g, series.label, lx + 20, ly, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500, true)
    })
  },
})

/* ---------------------------------------------------------------------------
   Where maneuverability comes from
--------------------------------------------------------------------------- */

type BaseKind = 'bicycle' | 'differential' | 'car' | 'omni'

const baseOf = (value: string): BaseKind =>
  value === 'bicycle' || value === 'car' || value === 'omni' ? value : 'differential'

const BASE_NAMES: Readonly<Record<BaseKind, string>> = {
  bicycle: 'bicycle',
  differential: 'differential',
  car: 'car-like',
  omni: 'omni base',
}

const maneuverability = barsFigure({
  id: 'amr04-maneuverability',
  title: 'Maneuverability is mobility plus steerability',
  summary:
    'The degree of maneuverability counts the velocity directions a base can control: the instantaneous degrees of mobility plus the independently steerable wheel angles. The radio steps through four base types.',
  unit: '',
  max: 3,
  controls: [
    {
      kind: 'Radio',
      name: 'base',
      label: 'Base type',
      options: [
        { value: 'bicycle', label: 'Bicycle' },
        { value: 'differential', label: 'Differential' },
        { value: 'car', label: 'Car-like' },
        { value: 'omni', label: 'Omni' },
      ],
    },
  ],
  bars: (params) => {
    const base = baseOf(strParam(params, 'base', 'differential'))
    const values: Readonly<Record<BaseKind, readonly [number, number]>> = {
      bicycle: [1, 0],
      differential: [2, 0],
      car: [1, 1],
      omni: [3, 0],
    }
    const [mobility, steer] = values[base]
    return [
      { label: 'mobility δM', value: mobility, color: 'system', note: 'directions from wheel speeds alone' },
      { label: 'steerability δS', value: steer, color: 'accent', note: 'independently steerable angles' },
      { label: 'maneuverability δm', value: mobility + steer, color: 'reference', note: 'the sum of the two budgets' },
    ]
  },
  frames: [
    { caption: 'A bicycle: one driven wheel, no steering angle in the count, δm = 1.', t: 0, params: { base: 'bicycle' } },
    { caption: 'A differential drive: two wheel speeds, no steerable axle, δm = 2.', t: 0, params: { base: 'differential' } },
    { caption: 'A car-like base: one mobility direction plus one steerable axle, still δm = 2.', t: 0, params: { base: 'car' } },
  ],
  readout: (params) => {
    const base = baseOf(strParam(params, 'base', 'differential'))
    const dm = base === 'bicycle' ? 1 : base === 'omni' ? 3 : 2
    return { wide: `${BASE_NAMES[base]} · δm ${dm}`, narrow: BASE_NAMES[base] }
  },
})

export const figures04: ReadonlyArray<FigureSpec> = [differentialDrive, turnRadius, maneuverability]
