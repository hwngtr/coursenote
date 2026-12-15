import { Block, type Article } from './types'

export const amrPlanning: Article = {
  slug: '06-amr-planning',
  title: 'AMR · 06 Path Planning and Obstacle Avoidance',
  subtitle:
    'Planning covers two problems under one name: finding a route through the map the robot has, and not hitting what the map did not contain.',
  abstract:
    'The sixth lecture divides navigation into global planning and local avoidance. It defines soundness and completeness and moves the problem into configuration space. It then compares graph search, wavefront expansion, random trees, potential fields, Bug algorithms, vector field histograms, and the dynamic window approach. This reader follows that division and keeps two failure modes separate. A global planner can be complete and still be useless if the local loop cannot track its path. A local method can be safe and still never reach the goal.',
  published: 'Dec 14, 2026',
  readMinutes: 15,
  badge: 'AMR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'amr06-wavefront',
    description:
      'Breadth-first expansion on an occupancy grid starts at the goal. Each free cell receives its shortest grid distance to the goal. The robot extracts the path by walking downhill. The slider exposes one wavefront layer at a time, and the probe reports what a single cell stores.',
    caption:
      '**Figure 1 · Distance as a label.** The wavefront runs backwards from the goal and labels every free cell it can reach [^s21]. When the start finally receives a number, a shortest grid path already exists. Follow the numbers down. Step the frames and watch the frontier move before any path is drawn.',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows AMR · 05. From the map to the route, and from the route to the next metre.',
  sections: [
    {
      id: 'request',
      title: 'The path and the two questions',
      blocks: [
        Block.Paragraph({
          text: 'A robot in a hospital corridor is asked to reach room 214. The request is a pose, the answer is a curve, and the map lets the system check the curve before the wheels move. Path planning is the search for a collision-free sequence of poses from start to goal. Two questions follow: how does the planner generate the sequence, and how does it keep the sequence out of collision? Every algorithm below answers one of them.',
        }),
        Block.Paragraph({
          text: 'The setting matters as much as the algorithm. The planner defines a plan against a map, and the map is only as good as the sensing behind it. An optimal route on a stale grid can lead into a cart that arrived five minutes ago. The lecture therefore separates the known-world search from the unknown-world control loop before it separates the algorithms.',
        }),
      ],
    },
    {
      id: 'space',
      title: 'Sound, complete, and the shape of the robot',
      blocks: [
        Block.Paragraph({
          text: 'A sound planner never returns a path that begins anywhere but the start, ends anywhere but the goal, or crosses occupied space [^s15]. Soundness is not optional, because a planner that sometimes crosses a wall is not a planner. Completeness is stronger: whenever a path exists, the planner finds one. Completeness can fail for reasons outside the algorithm. The search may exhaust time or memory before it proves the path exists. A planner that never returns is not useful, even if its answer would have been right.',
        }),
        Block.Aside({
          text: 'Soundness and completeness are properties of an algorithm plus its assumptions. Change the map model, and a complete planner can become incomplete without a line of code changing. That is why the assumptions are part of the result.',
        }),
        Block.Paragraph({
          text: 'The planner also needs the shape of the robot. Planning for a point and driving a rectangle along the result is how robots scrape doorframes. Configuration space treats each pose as a point. For a planar base $q = (x, y, \\theta)$, an obstacle becomes the set of poses where the body intersects it [^s16]. A path in free configuration space is a path the body can take.',
        }),
        Block.Math({
          tex: '\\mathcal{Q}_{\\text{obs}}=\\{\\,q\\in\\mathcal{Q}\\mid \\mathcal{R}(q)\\cap\\mathcal{O}\\neq\\varnothing\\,\\}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'The consequence is inflation. Obstacles grow by the radius or swept shape of the robot, and the planner searches the complement. A corridor that looks wide can close once the corners are counted. That is not a modelling error. It is the geometry the controller will experience.',
        }),
      ],
    },
    {
      id: 'global',
      title: 'Searching a graph, spreading a wave',
      blocks: [
        Block.Paragraph({
          text: 'Once free space is a graph, planning becomes search [^s20]. Depth-first search dives to a leaf, and breadth-first search expands a layer. Dijkstra expands the cheapest accumulated cost. A* adds a heuristic and is optimal when the heuristic never overstates. The decomposition decides what a node means, and the search decides which sequence is cheapest. A good heuristic is worth more than a clever loop.',
        }),
        Block.Paragraph({
          text: 'Wavefront is breadth-first search on a grid, run backwards from the goal. The goal is zero. Free neighbours get one, and their neighbours get two. The front spreads until the start is labelled. Because every step costs the same, the first label a cell receives is its shortest grid distance. The planner extracts the path by walking downhill [^s21].',
        }),
        Block.Math({
          tex: 'C(n)=\\min_{m\\in\\mathcal{N}(n)}\\bigl(C(m)+1\\bigr),\\qquad C(\\text{goal})=0.',
          display: true,
        }),
        Block.Paragraph({
          text: 'The result is a distance field, not only a path. Every free cell stores its distance to the goal. The robot can use that value to rank frontier cells, bias a local controller, or supply a heuristic. The field is tied to one goal and one connectivity. Four-neighbour expansion measures Manhattan distance, so "shortest" means fewest steps, not metres.',
        }),
        Block.Paragraph({
          text: 'Grid search degrades with dimension because a manipulator or a trailer has a configuration space where a fine grid is impossibly large. Randomised search trades the guarantee for speed. An RRT samples a free configuration, finds the nearest tree node, and extends toward it if the segment is collision-free [^s23]. It is probabilistically complete and not optimal, and several runs, or trees from both ends, are usual. A grid either finds the shortest path or exhausts the grid. An RRT either finds a path quickly or returns nothing, and nothing may be bad luck rather than no solution.',
        }),
      ],
    },
    {
      id: 'field',
      title: 'Fields, forces, and the trap',
      blocks: [
        Block.Paragraph({
          text: 'Potential fields replace search with a scalar surface. The goal is an attractive bowl, and each obstacle is a repulsive hill. The robot follows the negative gradient [^s26]. Attraction is usually quadratic in goal distance, so force grows with distance. Repulsion switches on inside a threshold, so a distant wall does not affect the robot.',
        }),
        Block.Math({
          tex: '\\begin{aligned} U(q)&=U_{\\text{att}}(q)+U_{\\text{rep}}(q),\\qquad F(q)=-\\nabla U(q),\\\\ U_{\\text{att}}&=\\tfrac12 k_a\\|q-q_g\\|^2,\\qquad U_{\\text{rep}}=\\tfrac12 k_r\\left(\\frac{1}{\\rho(q)}-\\frac{1}{\\rho_0}\\right)^2 \\ \\text{for}\\ \\rho\\le\\rho_0. \\end{aligned}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The method is cheap: one vector lookup per step, with no graph. It is also incomplete for a reason that is easy to draw. Attraction and repulsion can cancel at a point that is not the goal. The robot stops or orbits because the local gradient is zero while a route exists [^s32]. A pillar between the robot and the goal is the classic case. The goal pulls from one side, the pillar pushes from the other, and the sum points nowhere.',
        }),
        Block.Aside({
          text: 'The local minimum is a property of the field, not of the robot. A different starting pose can fall into a different basin. A slightly different gain can move the trap rather than remove it. Tuning is not a proof.',
        }),
        Block.Paragraph({
          text: 'The escapes are a random walk when progress stalls, a tangential force around the obstacle, or a global planner. The global planner owns the route and leaves the field for the last metre. Each escape supplies the global information the gradient lacks. Tuning alone does not remove the trap.',
        }),
        Block.Figure({
          figureId: 'amr06-potential-field',
          description:
            'A 10 m square room with a quadratic goal bowl and three obstacles. Repulsion acts only inside the influence radius ρ₀, and the gain sets its strength. The frames step from weak to strong. The chart plots the potential along the path of a gradient follower, so a pocket appears as a floor above zero.',
          caption:
            '**Figure 2 · Attraction and repulsion are one surface.** The map traces a follower along the negative gradient, and the chart plots the potential along that path. Weak repulsion lets the robot cut close to the pillar. Strong repulsion opens a pocket where the curve bottoms out above zero, so the follower stalls before the goal [^s32]. The field is cheap to evaluate and expensive to trust.',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'local',
      title: 'The next metre: Bug, VFH, and the window',
      blocks: [
        Block.Paragraph({
          text: 'Global planning assumes the map is right, and the local loop assumes it is not. Bug1 heads for the goal, follows the obstacle boundary on contact, circumnavigates to find the closest point, returns there, and leaves [^s37]. Bug2 leaves as soon as it crosses the original line from start to goal. Both are proofs of concept rather than production controllers. They still make the local problem visible: contact is information, and the boundary is a map the robot builds with its bumper.',
        }),
        Block.Paragraph({
          text: 'Vector field histograms compress a recent scan into a polar histogram of obstacle density by direction. Gaps that fit the robot become candidates. A weighted cost chooses among goal alignment, steering change, and previous heading [^s40]. The histogram is local, so it is responsive and blind to what the sensor has not seen. A gap narrower than a bin can disappear.',
        }),
        Block.Paragraph({
          text: 'The dynamic window adds the limits of the robot. Each control step considers only velocities reachable within the next interval. It then keeps only velocities from which the robot can still stop before a collision. The window shrinks when the robot is fast and close. It grows when the robot is slow and clear [^s45]. The controller scores surviving velocities on heading, speed, and obstacle distance.',
        }),
        Block.Math({
          tex: '\\begin{aligned} V_d&=\\{(v,\\omega)\\mid v\\in[v_c-a_v\\Delta t,\\,v_c+a_v\\Delta t],\\ \\omega\\in[\\omega_c-a_\\omega\\Delta t,\\,\\omega_c+a_\\omega\\Delta t]\\},\\\\ V_a&=\\{(v,\\omega)\\mid v\\le\\sqrt{2\\,\\rho_{\\min}\\,a_b}\\,\\}. \\end{aligned}',
          display: true,
        }),
        Block.Paragraph({
          text: 'A command outside $V_d$ is not reachable in one step. A command outside $V_a$ cannot stop in time. The intersection is what the robot may actually do. The controller holds the chosen $(v, \\omega)$ for one control period, then moves the window and repeats the choice. That is why obstacle avoidance runs at control rate while the wavefront does not. The two loops have different deadlines, and the architecture has to respect both.',
        }),
        Block.Figure({
          figureId: 'amr06-dynamic-window',
          description:
            'Velocity space for a differential drive: linear speed against yaw rate. The dashed rectangle is the set reachable within one control interval. The shaded region is beyond the braking limit, and the samples are the candidate velocities the controller scores.',
          caption:
            '**Figure 3 · Reachable is not the same as admissible.** The window grows with the control interval, and the braking limit cuts the fast end according to the nearest obstacle [^s45]. The controller can only choose from the overlap. That is why a fast robot close to a wall has very few options. It is also why slowing down is often the only way to keep any.',
          band: 'outset',
          radiusOntology: 'container',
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
            'A wavefront runs on a grid where moving diagonally is not allowed. The goal is at cell (0, 0) and the start at (5, 3). What distance does the start receive, and what would change if diagonal moves were allowed at the same cost as straight ones?',
            'A potential field has a goal beyond a wide pillar and no other obstacles. Sketch the force along the line through the pillar. Where can the robot stall, and what would you add to the field or the controller to escape?',
            'A differential drive moves at 0.8 m/s with no yaw rate. The nearest obstacle is 0.5 m ahead. The control interval is 0.2 s, the linear acceleration limit is 1 m/s², and the braking deceleration is 0.8 m/s². Is the current velocity admissible? What velocities are reachable in the next step?',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's15', text: 'Lecture 06, slide 15: soundness as valid paths from start to goal, and completeness as finding a path whenever one exists.' },
    { id: 's16', text: 'Lecture 06, slide 16: configuration space, planar poses, and the configuration-space obstacle region.' },
    { id: 's20', text: 'Lecture 06, slide 20: deterministic graph search: depth-first, breadth-first, Dijkstra, and A*.' },
    { id: 's21', text: 'Lecture 06, slide 21: the wavefront algorithm as breadth-first search on an occupancy grid, started from the goal.' },
    { id: 's23', text: 'Lecture 06, slide 23: rapidly exploring random trees, probabilistic completeness, and bidirectional growth.' },
    { id: 's26', text: 'Lecture 06, slide 26: potential fields as a sum of attractive and repulsive potentials, with force as the negative gradient.' },
    { id: 's32', text: 'Lecture 06, slide 32: local minima in potential fields and random walks as one escape strategy.' },
    { id: 's37', text: 'Lecture 06, slide 37: the Bug1 strategy of circling an obstacle to find the closest point before departing.' },
    { id: 's40', text: 'Lecture 06, slide 40: vector field histograms, candidate passages, and the weighted direction cost.' },
    { id: 's45', text: 'Lecture 06, slide 45: the local dynamic window, its two filtering steps, and the velocity objective.' },
  ],
  bibtex: '',
}
