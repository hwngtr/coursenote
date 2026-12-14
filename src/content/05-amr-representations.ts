import { Block, type Article } from './types'

export const amrRepresentations: Article = {
  slug: '05-amr-representations',
  title: 'AMR · 05 Environment Representations',
  subtitle:
    'A map states what the robot can know. Each representation provides that knowledge at a different cost, usually in resolution, memory, or meaning.',
  abstract:
    'The fifth lecture asks what a robot believes about the world and how it stores that belief. It separates geometric from semantic information and states the requirements a representation must meet. It distinguishes global from local models, then covers the map families. These families are exact cell decomposition, Voronoi diagrams, occupancy grids, topological graphs, hybrid semantic maps, symbolic predicates, and learned representations. This reader keeps that order and states the resolution trade directly. Cell count grows as the inverse square of cell size, so a map that looks twice as sharp costs four times the memory.',
  published: 'Dec 14, 2026',
  readMinutes: 13,
  badge: 'AMR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'amr05-occupancy-grid',
    description:
      'A two-room office floor is rasterised into square occupancy cells. Coarse cells cost little memory and misplace walls. Fine cells preserve the doorway and the table, but they multiply the cell count. The slider changes the cell edge. Hovering over a cell reports whether the robot stores it as occupied.',
    caption:
      '**Figure 1 · A floor as a matrix.** The occupancy grid turns continuous geometry into a finite set of probabilities, one per cell [^s17]. Step the frames from coarse to fine. Watch the doorway appear, then watch the cell count climb. Resolution is not a cosmetic setting. It decides what the planner can see.',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows AMR · 04. From where the robot can go to what it thinks is there.',
  sections: [
    {
      id: 'belief',
      title: 'A belief with a data structure',
      blocks: [
        Block.Paragraph({
          text: 'A vacuum robot on its first run does not know where the sofa is. A cheap model bumps around reactively or repeats a fixed pattern. A mapping model builds a floor plan and covers the room in fewer passes. The difference is the representation, a world model that encodes belief about the environment and that the robot can consult, update, and plan against [^s3]. Without one, the robot reacts. With one, it can avoid before it arrives.',
        }),
        Block.Paragraph({
          text: 'The content splits into two kinds. Geometric information covers shape, pose, and size: where the wall is, how wide the door is, and where the table stands. Semantic information covers identity and relation: this is a mug, it is on the counter, and a door joins these rooms [^s8]. A metric map is mostly geometric, and a topological or semantic map carries more semantic information. Most useful systems carry both at different levels of detail.',
        }),
        Block.Paragraph({
          text: 'Ask what question the map must answer. Collision avoidance asks "is this cell occupied?", room-to-room navigation asks "which door leads to the kitchen?", and manipulation asks "what is on the table?" A representation tuned to one question is awkward for the others. The lecture therefore insists on task specificity rather than a single best map [^s9]. A map is not a photograph. It answers the questions the robot expects to ask.',
        }),
        Block.Aside({
          text: 'The vacuum example shows the scale of the requirement. A random-walk cleaner needs almost no world model. A room-mapping cleaner needs a grid, a pose estimate, and a coverage policy. The hardware can look identical. The representation is the product.',
        }),
      ],
    },
    {
      id: 'requirements',
      title: 'Three requirements and a resolution bill',
      blocks: [
        Block.Paragraph({
          text: 'Three requirements pull against each other. Compactness: the map is consulted and updated continuously, so access and storage must be cheap. Task specificity: the right structure depends on the job. Uncertainty: the map comes from noisy sensors and noisy extraction, so it must state how confident it is [^s9]. A fine grid is accurate and expensive, while a coarse grid is cheap and vague. A graph is compact but says nothing about doorway width.',
        }),
        Block.Paragraph({
          text: 'Resolution makes the cost arithmetic. A grid with cell edge $r$ over a floor $W$ by $H$ has $N = WH/r^2$ cells. At $b$ bytes each, the map costs $M = WHb/r^2$. Halving $r$ multiplies the cell count by four. A 10 m by 8 m room needs 32,000 cells at 5 cm, 8,000 cells at 10 cm, and 200,000 cells at 2 cm. At one byte per cell, those counts are 32 kB, 8 kB, and 200 kB, and a float probability multiplies each value by four.',
        }),
        Block.Math({
          tex: 'M=\\frac{W H}{r^{2}}\\,b,\\qquad N=\\frac{W H}{r^{2}}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'The same arithmetic explains hierarchy. A building grid at 5 cm is large but feasible, whereas a city grid at 5 cm is not. The answer is a coarse global model and a fine local model, which matches the split in the lecture. The global layer changes slowly and holds walls. The local layer changes quickly and holds people, carts, and new boxes [^s10]. The split is about update rate as much as memory.',
        }),
        Block.Figure({
          figureId: 'amr05-map-memory',
          description:
            'Map memory against cell edge for one-byte and four-byte cells. Both curves fall as 1/r². The area slider shifts them vertically, and the frame steps change the floor size.',
          caption:
            '**Figure 2 · Resolution is a quadratic bill.** The vertical axis is storage for the selected floor. The horizontal axis is the cell edge. A factor of two in resolution is a factor of four in cells. A probability stored as a float adds another factor of four [^s17]. A sharper map is not free. It is a different engineering choice.',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'metric',
      title: 'Metric maps: cells, polygons, and distance',
      blocks: [
        Block.Paragraph({
          text: 'Metric maps keep geometry and discard almost everything else, including colour and texture, because avoidance needs shape. They use continuous forms such as lines and polygons and discrete forms such as cells. Exact cell decomposition is the polygon extreme, where obstacles are polygons. The method drops a vertical cut through every vertex as it sweeps the plane from left to right. The regions have exact connectivity, and a planning graph reads directly from them [^s15]. The catch is that the geometry of every object must be known in advance.',
        }),
        Block.Paragraph({
          text: 'Voronoi takes the opposite approach. Instead of cutting at boundaries, it places edges where distance to the two nearest objects is equal. The edges are straight between two walls and parabolic between a wall and a corner. The roadmap maximises clearance, which is attractive when pose is uncertain, and still captures free-space connectivity [^s16]. The safest path is rarely the shortest. A narrow doorway can pull the roadmap into a detour.',
        }),
        Block.Paragraph({
          text: 'The occupancy grid is the common choice because it is neither exact nor clever. Space is cut into cells of resolution $r$. Each cell stores a probability between zero and one and is indexed by width, height, and origin. The probability makes uncertainty explicit: a cell holds "0.83 occupied given the scans so far" rather than a free or occupied label [^s17]. Regularity makes updates and collision checks cheap, and resolution is the cost from section two. The grid also quantises: a thin obstacle can vanish, and a diagonal wall becomes a staircase.',
        }),
      ],
    },
    {
      id: 'topology',
      title: 'Topology, semantics, and the hybrid',
      blocks: [
        Block.Paragraph({
          text: 'A topological map answers a different question. It stores vertices for places, links for traversability, and a cost number on each link. It stores no metric geometry, so a node is a point. The state of the robot is "at node 7" rather than a pose [^s18]. That compression makes route planning fast and lets it scale to buildings. It is also why the graph cannot tell a controller how far to turn.',
        }),
        Block.Aside({
          text: 'A graph edge records that the connection is traversable. If a cart blocks the corridor, that record is stale. That is why the system usually refreshes topological layers from a metric map rather than maintaining them by hand.',
        }),
        Block.Paragraph({
          text: 'The practical answer is to keep both. Metric layers hold obstacle geometry and continuous pose, and topological layers hold connectivity and route choice. A semantic map adds room identity, size, and features such as which side of a doorway to pass [^s21]. The price is acquisition effort: labels need a human or a strong prior, and layers disagree when the building changes. Symbolic predicates such as on(bottle, table) strip geometry entirely for task planning. They then pair back with a geometric model for execution.',
        }),
        Block.Figure({
          figureId: 'amr05-map-trade',
          description:
            'Four qualities are scored for three map families: compactness, geometric precision, planning speed, and semantic content. The radio selects the family and the bars change with it.',
          caption:
            '**Figure 3 · Each map family is a different budget.** The scores summarise the qualitative discussion in the lecture, not measurements. A grid spends memory on geometry. A topological graph spends memory on connectivity. A semantic map spends engineering effort to carry both plus meaning [^s21].',
          band: 'outset',
          radiusOntology: 'tile',
        }),
      ],
    },
    {
      id: 'learned',
      title: 'Learning the map, and what it costs',
      blocks: [
        Block.Paragraph({
          text: 'Neural representations replace the hand-built structure with a network trained on sensor data, and the map lives in the weights. Navigation that uses this map is often called mapless because the robot consults no explicit grid or graph [^s23]. The approach has clear benefits: no resolution to tune, no polygons to draw, and the chance to learn what matters. It also has a clear cost. A classical grid is inspectable, and a proof can show that its planner is sound. A learned map is implicit, so failures are hard to attribute.',
        }),
        Block.Paragraph({
          text: 'The lecture judges classical representations dominant for navigation, for practical reasons. Certification, debugging, and multi-robot handover need a shared, inspectable model. Learned methods are strongest where the task is hard to formalise and data are plentiful. Examples are recognising a traversable gap, predicting people, and choosing a socially acceptable side. The likely architecture uses layering rather than replacement. Learned components sit inside a map-based pipeline, and the map holds geometric truth.',
        }),
        Block.Paragraph({
          text: 'Three sentences are worth keeping. A representation is a belief with a data structure, and its shape decides which questions are cheap. Resolution is a quadratic memory cost, so maps are hierarchical. Metric, topological, and semantic layers answer different questions. A robot that needs all three should carry all three.',
        }),
      ],
    },
    {
      id: 'check',
      title: 'Check yourself',
      blocks: [
        Block.Callout({
          tone: 'Note',
          title: 'Written for this reader',
          text: 'These three questions were written for this companion edition. They are not exam questions released by the instructor.',
        }),
        Block.List({
          ordered: true,
          items: [
            'A 24 m by 18 m floor is mapped at 4 cm resolution with one byte per cell. How many cells and how many kilobytes? What happens to both numbers if the resolution is changed to 8 cm, and what does the robot lose in exchange?',
            'A planner needs the width of a doorway. A controller needs a continuous pose. Which map family would you consult for each, and what does the other one contribute that the first cannot?',
            'A topological edge says two rooms are connected, but a cart now blocks the corridor. Which layer of a hybrid map should notice first, and how should the graph be repaired without rebuilding the whole metric map?',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's3', text: 'Lecture 05, slide 3: an environment representation as a world model that encodes the belief of the robot about the environment.' },
    { id: 's8', text: 'Lecture 05, slide 8: geometric information versus semantic information in a world model.' },
    { id: 's9', text: 'Lecture 05, slide 9: compactness, task specificity, and uncertainty representation as requirements.' },
    { id: 's10', text: 'Lecture 05, slide 10: global and local environment models, and the global and local costmaps in the ROS navigation stack.' },
    { id: 's15', text: 'Lecture 05, slide 15: exact cell decomposition by sorting obstacles and cutting at object vertices.' },
    { id: 's16', text: 'Lecture 05, slide 16: the Voronoi diagram, equidistant edges, and straight versus parabolic segments.' },
    { id: 's17', text: 'Lecture 05, slide 17: the 2D occupancy grid, its resolution, dimensions, origin, and occupancy probability matrix.' },
    { id: 's18', text: 'Lecture 05, slide 18: topological maps as weighted graphs of locations and connections.' },
    { id: 's21', text: 'Lecture 05, slide 21: the semantic map as a hierarchical combination of connectivity, geometry, and navigation features.' },
    { id: 's23', text: 'Lecture 05, slide 23: neural environment representations, mapless navigation, and the interpretability trade.' },
  ],
  bibtex: '',
}
