/* Figure set for Lecture 05 — environment representations and the memory cost
   of asking a map to be precise. */

import { Plot } from './kernel'
import { sans } from './plate'
import { barsFigure, curveFigure, gridFigure, numParam, strParam } from './archetypes'
import type { FigureParams, FigureSpec } from './types'

/* ---------------------------------------------------------------------------
   Hero — an occupancy grid of a two-room floor
--------------------------------------------------------------------------- */

type Segment = Readonly<{ x0: number; y0: number; x1: number; y1: number }>

const OFFICE_W = 10
const OFFICE_H = 6

const OFFICE: ReadonlyArray<Segment> = [
  /* Perimeter, with a doorway gap on the south wall. */
  { x0: 0, y0: 0, x1: 4.8, y1: 0 },
  { x0: 6.0, y0: 0, x1: OFFICE_W, y1: 0 },
  { x0: OFFICE_W, y0: 0, x1: OFFICE_W, y1: OFFICE_H },
  { x0: OFFICE_W, y0: OFFICE_H, x1: 0, y1: OFFICE_H },
  { x0: 0, y0: OFFICE_H, x1: 0, y1: 0 },
  /* Partition with a second doorway. */
  { x0: 4.2, y0: 0, x1: 4.2, y1: 3.4 },
  { x0: 4.2, y0: 3.4, x1: 6.4, y1: 3.4 },
  { x0: 7.2, y0: 3.4, x1: OFFICE_W, y1: 3.4 },
  /* Table and a shelf. */
  { x0: 7.0, y0: 1.2, x1: 8.6, y1: 1.2 },
  { x0: 8.6, y0: 1.2, x1: 8.6, y1: 2.4 },
  { x0: 8.6, y0: 2.4, x1: 7.0, y1: 2.4 },
  { x0: 7.0, y0: 2.4, x1: 7.0, y1: 1.2 },
  { x0: 1.2, y0: 4.8, x1: 2.6, y1: 4.8 },
]

const occupancyMap = gridFigure({
  id: 'amr05-occupancy-grid',
  title: 'One floor, three resolutions',
  summary:
    'A two-room office floor rasterised into square occupancy cells. Coarse cells are cheap and misplace walls; fine cells keep the doorway and the table but multiply the cell count. The slider is the resolution trade, and the probe reports what a single cell stores.',
  room: { w: OFFICE_W, h: OFFICE_H },
  scene: OFFICE,
  cell: { kind: 'Slider', id: 'cell', label: 'Cell edge r', min: 0.1, max: 0.8, step: 0.05, value: 0.3, unit: 'm' },
  frames: [
    { caption: '0.7 m cells: a handful of blocks, and the doorway is wider than the door.', t: 0, params: { cell: 0.7 } },
    { caption: '0.3 m cells: the partition and the table appear, at a manageable cell count.', t: 0, params: { cell: 0.3 } },
    { caption: '0.12 m cells: geometry survives, memory does not stay small.', t: 0, params: { cell: 0.12 } },
  ],
  height: (w) => (w < 560 ? 310 : 330),
})

/* ---------------------------------------------------------------------------
   Resolution is a quadratic memory bill
--------------------------------------------------------------------------- */

const MEM_X0 = 0.05
const MEM_X1 = 0.5

const memorySeries = (params: FigureParams) => {
  const area = numParam(params, 'area', 160)
  return [
    { label: '1 byte per cell', color: 'system' as const, fn: (r: number) => (area / (r * r)) / 1000 },
    { label: '4 bytes per cell', color: 'accent' as const, fn: (r: number) => (area / (r * r)) * 4 / 1000 },
  ]
}

const mapMemory = curveFigure({
  id: 'amr05-map-memory',
  title: 'Halving the cell edge quadruples the map',
  summary:
    'A grid over a fixed floor area has one cell per r², so memory grows as the inverse square of the cell edge. The two curves charge one byte and four bytes per cell; the slider changes the floor area and shifts both vertically.',
  xLabel: 'cell edge r (m)',
  yLabel: 'map memory (kB)',
  xDomain: [0.05, 0.5],
  yDomain: 'auto',
  controls: [
    { kind: 'Slider', id: 'area', label: 'Floor area', min: 40, max: 400, step: 10, value: 160, unit: 'm²' },
  ],
  series: memorySeries,
  frames: [
    { caption: 'An 80 m² floor: the bill is real but small, even at a fine resolution.', t: 0, params: { area: 80 } },
    { caption: '160 m²: the same curves move up by a factor of two.', t: 0, params: { area: 160 } },
    { caption: '360 m²: a building-scale floor makes the cell edge a storage decision, not a detail.', t: 0, params: { area: 360 } },
  ],
  probe: (x, params) => {
    const area = numParam(params, 'area', 160)
    return `r ${x.toFixed(2)} m · ${((area / (x * x)) / 1000).toFixed(1)} kB at 1 byte`
  },
  annotate: (g, p, params) => {
    /* The archetype legend sits at the bottom-left, exactly where the 1/r²
       curves land. Refill that corner with the plate colour, redraw the series
       through it, and put the legend where the curves are not. */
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
    for (const gx of [0.1, 0.2, 0.3, 0.4, 0.5]) {
      g.ctx.beginPath()
      g.ctx.moveTo(p.x(gx), p.box.y)
      g.ctx.lineTo(p.x(gx), p.box.y + p.box.h)
      g.ctx.stroke()
    }
    for (const gy of [0, 200, 400, 600]) {
      g.ctx.beginPath()
      g.ctx.moveTo(p.box.x, p.y(gy))
      g.ctx.lineTo(p.box.x + p.box.w, p.y(gy))
      g.ctx.stroke()
    }
    memorySeries(params).forEach((series) => {
      g.ctx.save()
      g.ctx.strokeStyle = series.color === 'accent' ? Plot.COLOR.accent : Plot.COLOR.system
      g.ctx.lineWidth = Plot.LINE.data
      g.ctx.beginPath()
      for (let i = 0; i <= 180; i += 1) {
        const r = MEM_X0 + ((MEM_X1 - MEM_X0) * i) / 180
        const px = p.x(r)
        const py = p.y(series.fn(r))
        if (i === 0) g.ctx.moveTo(px, py)
        else g.ctx.lineTo(px, py)
      }
      g.ctx.stroke()
      g.ctx.restore()
    })
    g.ctx.restore()

    const entries = memorySeries(params)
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
   What each map family buys
--------------------------------------------------------------------------- */

type MapKind = 'grid' | 'topo' | 'semantic'

const mapOf = (value: string): MapKind =>
  value === 'topo' || value === 'semantic' ? value : 'grid'

const MAP_NAMES: Readonly<Record<MapKind, string>> = {
  grid: 'occupancy grid',
  topo: 'topological graph',
  semantic: 'semantic map',
}

const mapTrade = barsFigure({
  id: 'amr05-map-trade',
  title: 'Each map family is a different budget',
  summary:
    'Four qualities scored for three map families: storage compactness, geometric precision, planning speed, and semantic content. The scores summarise the lecture’s qualitative discussion and are not measurements.',
  unit: ' / 5',
  max: 5,
  controls: [
    {
      kind: 'Radio',
      name: 'map',
      label: 'Map family',
      options: [
        { value: 'grid', label: 'Occupancy grid' },
        { value: 'topo', label: 'Topological' },
        { value: 'semantic', label: 'Semantic' },
      ],
    },
  ],
  bars: (params) => {
    const kind = mapOf(strParam(params, 'map', 'grid'))
    const scores: Readonly<Record<MapKind, readonly [number, number, number, number]>> = {
      grid: [3, 5, 4, 1],
      topo: [5, 1, 5, 2],
      semantic: [3, 4, 4, 5],
    }
    const [compact, geometry, planning, meaning] = scores[kind]
    return [
      { label: 'compactness', value: compact, color: 'system', note: 'bytes and update cost' },
      { label: 'geometry', value: geometry, color: 'system', note: 'shape and precise pose' },
      { label: 'planning speed', value: planning, color: 'reference', note: 'search over the structure' },
      { label: 'semantic content', value: meaning, color: 'accent', note: 'identity and connectivity' },
    ]
  },
  frames: [
    { caption: 'A grid: precise geometry, cheap local queries, almost no meaning.', t: 0, params: { map: 'grid' } },
    { caption: 'A topological graph: compact and fast to search, thin on geometry.', t: 0, params: { map: 'topo' } },
    { caption: 'A semantic map: rooms, doors and labels, at the cost of building and maintaining them.', t: 0, params: { map: 'semantic' } },
  ],
  readout: (params) => {
    const kind = mapOf(strParam(params, 'map', 'grid'))
    return { wide: MAP_NAMES[kind], narrow: MAP_NAMES[kind] }
  },
})

export const figures05: ReadonlyArray<FigureSpec> = [occupancyMap, mapMemory, mapTrade]
