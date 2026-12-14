/* Figure set for Lecture 09 — swarm intelligence, scalability, coordination.
   Every panel is generated geometry, not a traced slide figure. */

import { Plot } from './kernel'
import { figureClaim } from './claim'
import { haloedLeader, hline, mathText, numParam, sans, strParam } from './plate'
import type { FigureSpec } from './types'

/* ---------------------------------------------------------------------------
   01 — Hero: Universal Scalability Law
--------------------------------------------------------------------------- */

const usl = (n: number, alpha: number, beta: number): number =>
  n / (1 + alpha * (n - 1) + beta * n * (n - 1))

const N_MAX = 64

const uslSpec: FigureSpec = {
  id: 'cr09-usl',
  frames: [
    { caption: 'No contention, no incoherency: capacity grows with the robot count.', t: 0, params: { alpha: 0, beta: 0 } },
    { caption: 'Contention alone: the curve saturates and each extra robot buys less.', t: 0, params: { alpha: 0.03, beta: 0 } },
    { caption: 'Incoherency added: the peak arrives and the curve turns over.', t: 0, params: { alpha: 0.03, beta: 0.0015 } },
  ],
  title: 'Universal Scalability Law: contention and incoherency',
  summary:
    'Relative capacity against swarm size. Contention flattens the curve; incoherency bends it back down. The sliders are the two coefficients of the model, and the peak moves with them.',
  controls: [
    { kind: 'Slider', id: 'alpha', label: 'Contention α', min: 0, max: 0.15, step: 0.005, value: 0.03, unit: '' },
    { kind: 'Slider', id: 'beta', label: 'Incoherency β', min: 0, max: 0.004, step: 0.0001, value: 0.0015, unit: '' },
  ],
  height: (w) => (w < 560 ? 300 : 318),
  probe: true,
  draw: (g, params, frame) => {
    const alpha = numParam(params, 'alpha', 0.03)
    const beta = numParam(params, 'beta', 0.0015)
    let peakN = 1
    let peakC = usl(1, alpha, beta)
    for (let n = 2; n <= N_MAX; n += 1) {
      const c = usl(n, alpha, beta)
      if (c > peakC) {
        peakC = c
        peakN = n
      }
    }
    const top = figureClaim(
      g,
      'Add robots until contention costs more than it buys',
      'Where more robots stop helping',
      `peak N = ${peakN} · C = ${peakC.toFixed(1)}`,
      `peak N = ${peakN}`,
    )

    const yMax = Math.max(4, peakC * 1.14)
    const p = Plot.axes(g, {
      /* Equal outer margins: a plot box hugging one edge reads as a layout bug
         even when the axis labels justify the asymmetry. */
      box: { x: 52, y: top + 6, w: g.w - 104, h: g.h - top - 58 },
      x: [1, N_MAX],
      y: [0, yMax],
      xLabel: g.w < 400 ? '' : 'swarm size N',
      yLabel: 'relative capacity C',
      grid: true,
      fill: true,
      xTicks: 4,
      yTicks: 3,
    })

    const compact = g.w < 560
    const pointer = frame.pointer
    const probing =
      pointer.inside &&
      pointer.x >= p.box.x && pointer.x <= p.box.x + p.box.w &&
      pointer.y >= p.box.y && pointer.y <= p.box.y + p.box.h

    /* The curve */
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.system
    g.ctx.lineWidth = Plot.LINE.data
    g.ctx.lineJoin = 'round'
    g.ctx.beginPath()
    for (let n = 1; n <= N_MAX; n += 0.5) {
      const x = p.x(n)
      const y = p.y(usl(n, alpha, beta))
      if (n === 1) g.ctx.moveTo(x, y)
      else g.ctx.lineTo(x, y)
    }
    g.ctx.stroke()
    g.ctx.restore()

    /* Peak */
    const px = p.x(peakN)
    const py = p.y(peakC)
    g.ctx.save()
    g.ctx.strokeStyle = Plot.COLOR.rule
    g.ctx.lineWidth = Plot.LINE.hair
    g.ctx.setLineDash([4, 4])
    g.ctx.beginPath()
    g.ctx.moveTo(px, p.y(0))
    g.ctx.lineTo(px, py)
    g.ctx.stroke()
    g.ctx.restore()
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.signal
    g.ctx.beginPath()
    g.ctx.arc(px, py, 4.5, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.restore()

    if (!compact) {
      const labelY = Math.max(top + 30, py - 34)
      haloedLeader(g, Math.min(px + 44, g.w - 126), labelY, px, py - 4)
      sans(
        g,
        `cheapest point · ${peakN}`,
        Math.min(px + 48, g.w - 122),
        labelY,
        'left',
        Plot.COLOR.signal,
        Plot.SIZE.tick,
        700,
        true,
      )

      /* The regimes, named in the empty band above the curve. The decline label
         is right-anchored and drops out when the peak is so far right that the
         two would print on top of each other. */
      const bandY = p.y(yMax * 0.9)
      if (peakN > 8) {
        sans(g, 'rise', p.x(Math.max(3, peakN * 0.2)), bandY, 'center', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
      }
      if (peakN < N_MAX * 0.7) {
        const declineText = 'decline from interference'
        const declineW = Plot.measure(g.ctx, declineText, Plot.SIZE.tick, 600)
        const declineRight = p.box.x + p.box.w - 8
        /* If the right-anchored label would reach the peak label (measured,
           not estimated), drop it a line rather than printing on top. */
        const peakText = `cheapest point · ${peakN}`
        const peakW = Plot.measure(g.ctx, peakText, Plot.SIZE.tick, 700)
        const peakLabelLeft = Math.min(px + 44, g.w - 8 - peakW)
        const tight = peakLabelLeft + peakW + 12 > declineRight - declineW
        sans(
          g,
          declineText,
          declineRight,
          tight ? bandY + 16 : bandY,
          'right',
          Plot.COLOR.counter,
          Plot.SIZE.tick,
          600,
          true,
        )
      }
    }

    /* Size probe: read the curve at any N without moving the sliders. */
    if (probing) {
      const n = Math.max(1, Math.round(p.invX(pointer.x)))
      const c = usl(n, alpha, beta)
      const marginal = usl(n + 1, alpha, beta) - c
      const x = p.x(n)
      const yy = p.y(c)
      g.ctx.save()
      g.ctx.strokeStyle = Plot.COLOR.ink
      g.ctx.globalAlpha = 0.5
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([2, 4])
      g.ctx.beginPath()
      g.ctx.moveTo(x, p.y(0))
      g.ctx.lineTo(x, yy)
      g.ctx.stroke()
      g.ctx.restore()
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.ink
      g.ctx.beginPath()
      g.ctx.arc(x, yy, 3.4, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
      const readout = `N ${n} · C ${c.toFixed(1)} · +${marginal.toFixed(2)} per robot`
      const lx = Math.min(g.w - 10, Math.max(p.box.x + 70, x + 60))
      /* Near the peak the static peak label sits in the same band: lift the
         probe readout clear of it instead of hiding either one. */
      const lift = Math.abs(n - peakN) <= 3 && !compact ? 34 : 18
      sans(g, readout, lx, Math.max(top + 14, yy - lift), 'right', Plot.COLOR.ink, Plot.SIZE.tick, 600, true)
    }

    /* Reference: one robot, one unit of capacity. */
    g.ctx.save()
    g.ctx.fillStyle = Plot.COLOR.reference
    g.ctx.beginPath()
    g.ctx.arc(p.x(1), p.y(1), 3.2, 0, Math.PI * 2)
    g.ctx.fill()
    g.ctx.restore()
    if (!compact) {
      sans(g, 'one robot', p.x(1) + 10, p.y(1) + 15, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    }

    /* Formula sits in the footer row, left of the axis label: the plot keeps
       its top band for the regime annotations. */
    mathText(
      g,
      g.w < 560 ? 'C = N / (1+α(N−1)+βN(N−1))' : 'C(N) = N / (1 + α(N−1) + βN(N−1))',
      16,
      g.h - 8,
      'left',
      Plot.COLOR.muted,
      Plot.SIZE.tick,
      Plot.MONO,
    )
  },
}

/* ---------------------------------------------------------------------------
   02 — Coordination topology and the single point of failure
--------------------------------------------------------------------------- */

type Graph = Readonly<{
  nodes: ReadonlyArray<readonly [number, number]>
  edges: ReadonlyArray<readonly [number, number]>
  lost: number
}>

const NODE_POS: ReadonlyArray<readonly [number, number]> = [
  [0.06, 0.14],
  [0.5, 0.04],
  [0.94, 0.14],
  [0.06, 0.5],
  [0.5, 0.5],
  [0.94, 0.5],
  [0.06, 0.86],
  [0.5, 0.96],
  [0.94, 0.86],
]

const pair = (a: number, b: number): readonly [number, number] => (a < b ? [a, b] : [b, a])

const graphFor = (kind: string): Graph => {
  if (kind === 'central') {
    const edges = [0, 1, 2, 3, 5, 6, 7, 8].map((n) => pair(4, n))
    return { nodes: NODE_POS, edges, lost: 4 }
  }
  if (kind === 'hierarchical') {
    const edges = [
      pair(1, 0),
      pair(1, 2),
      pair(4, 3),
      pair(4, 5),
      pair(7, 6),
      pair(7, 8),
      pair(1, 4),
      pair(4, 7),
    ]
    return { nodes: NODE_POS, edges, lost: 4 }
  }
  if (kind === 'mesh') {
    const edges: Array<readonly [number, number]> = []
    NODE_POS.forEach((a, i) => {
      NODE_POS.forEach((b, j) => {
        if (j <= i) return
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5) edges.push(pair(i, j))
      })
    })
    return { nodes: NODE_POS, edges, lost: 8 }
  }
  const edges = [
    pair(0, 1),
    pair(1, 2),
    pair(3, 4),
    pair(4, 5),
    pair(6, 7),
    pair(7, 8),
    pair(0, 3),
    pair(3, 6),
    pair(1, 4),
    pair(4, 7),
    pair(2, 5),
    pair(5, 8),
  ]
  return { nodes: NODE_POS, edges, lost: 8 }
}

const components = (graph: Graph, dropLost: boolean): number => {
  const n = graph.nodes.length
  const adjacency: Array<Array<number>> = Array.from({ length: n }, () => [])
  for (const [a, b] of graph.edges) {
    if (dropLost && (a === graph.lost || b === graph.lost)) continue
    adjacency[a]!.push(b)
    adjacency[b]!.push(a)
  }
  const seen = new Set<number>()
  let count = 0
  for (let start = 0; start < n; start += 1) {
    if (dropLost && start === graph.lost) continue
    if (seen.has(start)) continue
    count += 1
    const stack = [start]
    while (stack.length > 0) {
      const node = stack.pop()!
      if (seen.has(node)) continue
      seen.add(node)
      for (const next of adjacency[node]!) stack.push(next)
    }
  }
  return count
}

const topologySpec: FigureSpec = {
  id: 'cr09-topology',
  title: 'Who talks to whom, and what a single loss does',
  summary:
    'Four coordination schemes as communication graphs. Step to the second frame to delete one robot and count the connected components that remain.',
  controls: [
    {
      kind: 'Radio',
      name: 'scheme',
      label: 'Coordination',
      options: [
        { value: 'central', label: 'Central' },
        { value: 'hierarchical', label: 'Hierarchical' },
        { value: 'mesh', label: 'Mesh' },
        { value: 'local', label: 'Local' },
      ],
    },
  ],
  frames: [
    { caption: 'Every robot keeps its local links. Count the edges each robot must maintain.', t: 0 },
    { caption: 'One robot is deleted. The components that remain are the parts that can no longer agree.', t: 1 },
  ],
  height: (w) => (w < 560 ? 320 : 386),
  draw: (g, params, frame) => {
    const scheme = strParam(params, 'scheme', 'central')
    const graph = graphFor(scheme)
    const drop = frame.t > 0.5
    const links = (2 * graph.edges.length) / graph.nodes.length
    const before = components(graph, false)
    const after = components(graph, true)
    const top = figureClaim(
      g,
      drop ? 'A cut vertex splits the swarm' : 'Links per robot is the scalability bill',
      drop ? 'A cut vertex splits it' : 'Links are the bill',
      `links/robot ${links.toFixed(2)} · components ${drop ? `${before} → ${after}` : `${before}`}`,
      drop ? `${before} → ${after} parts` : `${before} part`,
    )

    const pad = g.w < 560 ? 14 : 34
    const w = Math.min(g.w - pad * 2, (g.h - top - 34) * 1.34)
    const h = Math.min(g.h - top - 34, w / 1.34)
    const ox = (g.w - w) / 2
    const oy = top + 8
    const px = (u: number): number => ox + u * w
    const py = (v: number): number => oy + v * h

    /* Edges first, so nodes sit on top. */
    for (const [a, b] of graph.edges) {
      const severed = drop && (a === graph.lost || b === graph.lost)
      g.ctx.save()
      g.ctx.strokeStyle = severed ? Plot.tint(Plot.COLOR.rule, 0.2, 0.25) : Plot.tint(Plot.COLOR.system, 0.5, 0.55)
      g.ctx.lineWidth = severed ? Plot.LINE.hair : Plot.LINE.guide
      g.ctx.setLineDash(severed ? [3, 5] : [])
      g.ctx.beginPath()
      g.ctx.moveTo(px(graph.nodes[a]![0]), py(graph.nodes[a]![1]))
      g.ctx.lineTo(px(graph.nodes[b]![0]), py(graph.nodes[b]![1]))
      g.ctx.stroke()
      g.ctx.restore()
    }

    graph.nodes.forEach((pos, index) => {
      const isLost = drop && index === graph.lost
      const cx = px(pos[0])
      const cy = py(pos[1])
      g.ctx.save()
      if (isLost) {
        g.ctx.strokeStyle = Plot.COLOR.counter
        g.ctx.lineWidth = Plot.LINE.data
        g.ctx.beginPath()
        g.ctx.moveTo(cx - 6, cy - 6)
        g.ctx.lineTo(cx + 6, cy + 6)
        g.ctx.moveTo(cx + 6, cy - 6)
        g.ctx.lineTo(cx - 6, cy + 6)
        g.ctx.stroke()
      } else {
        g.ctx.fillStyle = index === 4 && scheme === 'central' ? Plot.COLOR.counter : Plot.COLOR.reference
        g.ctx.beginPath()
        g.ctx.arc(cx, cy, 5, 0, Math.PI * 2)
        g.ctx.fill()
      }
      g.ctx.restore()
    })

    if (scheme === 'central' && !drop) {
      /* Direct label on the hub itself: a legend swatch in the corner makes the
         reader hunt for which node is the hub. */
      const hub = graph.nodes[4]!
      sans(
        g,
        'single hub',
        px(hub[0]) + 14,
        py(hub[1]) + 18,
        'left',
        Plot.COLOR.counter,
        Plot.SIZE.tick,
        600,
        true,
      )
    }
    if (drop && after > 1) {
      sans(g, `${after} components`, g.w / 2, g.h - 12, 'center', Plot.COLOR.counter, Plot.SIZE.tick, 700)
    } else if (drop) {
      sans(g, 'still one component', g.w / 2, g.h - 12, 'center', Plot.COLOR.system, Plot.SIZE.tick, 700)
    }
  },
}

/* ---------------------------------------------------------------------------
   03 — Broadcast versus local: the message bill
--------------------------------------------------------------------------- */

const messageBill: FigureSpec = {
  id: 'cr09-message-bill',
  frames: [
    { caption: 'Broadcast at 24 robots: every pair is a link.', t: 0, params: { scheme: 'broadcast', n: 24 } },
    { caption: 'A local radius at the same size: each robot keeps a handful of links.', t: 0, params: { scheme: 'local', n: 24 } },
    { caption: 'Broadcast at 48: the picture is already unreadable.', t: 0, params: { scheme: 'broadcast', n: 48 } },
  ],
  title: 'Broadcast or local neighbourhood',
  summary:
    'A swarm of N robots placed on a disc. With broadcast every pair is a link, so each robot carries N−1 of them. With a local radius each robot carries a roughly constant number, whatever N becomes.',
  controls: [
    { kind: 'Slider', id: 'n', label: 'Swarm size N', min: 8, max: 48, step: 2, value: 24, unit: '' },
    {
      kind: 'Radio',
      name: 'scheme',
      label: 'Communication',
      options: [
        { value: 'broadcast', label: 'All-to-all' },
        { value: 'local', label: 'Local radius' },
      ],
    },
  ],
  height: (w) => (w < 560 ? 300 : 380),
  draw: (g, params) => {
    const n = Math.round(numParam(params, 'n', 24))
    const scheme = strParam(params, 'scheme', 'broadcast')
    const top = figureClaim(
      g,
      'Broadcast is not scalable; locality is',
      'Broadcast does not scale',
      `${n} robots`,
      `${n} robots`,
    )
    const cx = g.w / 2
    const cy = top + (g.h - top - 26) / 2
    /* An ellipse, so a wide plate is actually used: a small disc in the middle
       of a 900px canvas reads as an empty figure. */
    const rx = Math.min(g.w * 0.43, 380)
    const ry = Math.min((g.h - top - 34) * 0.46, 150)
    const localR = Math.sqrt(rx * ry) * 0.36

    const points: Array<readonly [number, number]> = []
    for (let i = 0; i < n; i += 1) {
      /* Sunflower placement: even, deterministic, no random seed needed. */
      const r = Math.sqrt((i + 0.5) / n)
      const a = i * 2.399963
      points.push([cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry])
    }

    const links: Array<readonly [number, number]> = []
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const a = points[i]!
        const b = points[j]!
        if (scheme === 'broadcast' || Math.hypot(a[0] - b[0], a[1] - b[1]) <= localR) {
          links.push([i, j])
        }
      }
    }

    if (scheme === 'local') {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.tint(Plot.COLOR.signal, 0.3, 0.35)
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.setLineDash([4, 4])
      g.ctx.beginPath()
      g.ctx.arc(points[0]![0], points[0]![1], localR, 0, Math.PI * 2)
      g.ctx.stroke()
      g.ctx.restore()
    }

    for (const [a, b] of links) {
      g.ctx.save()
      g.ctx.strokeStyle = Plot.tint(Plot.COLOR.system, 0.3, scheme === 'broadcast' ? 0.1 : 0.3)
      g.ctx.lineWidth = Plot.LINE.hair
      g.ctx.beginPath()
      g.ctx.moveTo(points[a]![0], points[a]![1])
      g.ctx.lineTo(points[b]![0], points[b]![1])
      g.ctx.stroke()
      g.ctx.restore()
    }

    points.forEach(([x, y]) => {
      g.ctx.save()
      g.ctx.fillStyle = Plot.COLOR.reference
      g.ctx.beginPath()
      g.ctx.arc(x, y, 3.2, 0, Math.PI * 2)
      g.ctx.fill()
      g.ctx.restore()
    })

    const perRobot = (2 * links.length) / n
    sans(
      g,
      `links per robot ${perRobot.toFixed(1)}`,
      g.w - 16,
      g.h - 12,
      'right',
      perRobot > n * 0.5 ? Plot.COLOR.counter : Plot.COLOR.system,
      Plot.SIZE.label,
      700,
    )
    if (scheme === 'local') {
      const p0 = points[0]!
      haloedLeader(g, p0[0] + localR + 14, p0[1] - 16, p0[0] + localR * 0.7, p0[1] - localR * 0.7)
      const captionW = Plot.measure(g.ctx, 'sensing radius r', Plot.SIZE.tick, 600)
      const captionX = Math.min(p0[0] + localR + 18, g.w - captionW - 8)
      sans(g, 'sensing radius r', captionX, p0[1] - 16, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 600, true)
    } else {
      sans(g, 'every pair is a link', 16, g.w < 440 ? g.h - 38 : g.h - 12, 'left', Plot.COLOR.muted, Plot.SIZE.tick, 500)
    }
    hline(g, 16, g.w - 16, g.h - 26, Plot.COLOR.grid)
  },
}

export const figures09: ReadonlyArray<FigureSpec> = [uslSpec, topologySpec, messageBill]
