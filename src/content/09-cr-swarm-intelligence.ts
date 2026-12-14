import { Block, type Article } from './types'

export const crSwarm: Article = {
  slug: '09-cr-swarm-intelligence',
  title: 'CR · 09 Swarm Intelligence and Scalability',
  subtitle:
    'A swarm is not a crowd of robots. It is a collection designed so that the collective does something no member was programmed to do. The price is paid in links, local knowledge, and density.',
  abstract:
    'The first collective-robotics lecture is mostly vocabulary. That vocabulary does real work: a swarm has a size range, four properties, three advertised advantages, and a hard scalability constraint. That constraint forbids most of what multi-robot systems normally do. This reader follows the argument in order and uses the Universal Scalability Law as the quantitative spine. It separates two things the deck sometimes runs together: a local mesh and an all-to-all broadcast.',
  published: 'Dec 13, 2026',
  readMinutes: 16,
  badge: 'CR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'cr09-usl',
    description:
      'The Universal Scalability Law curve: relative capacity against swarm size, with sliders for contention and incoherency.',
    caption:
      '**Figure 1 · Why more robots stop helping.** With both coefficients at zero, the curve is the straight line $C = N$. Twice the robots give twice the capacity. Contention flattens the curve. Incoherency bends it back down, and the peak is the swarm size you can actually afford [^s43].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel: 'Reading order · opens the CR track. The AMR track is prerequisite only for the word "robot".',
  sections: [
    {
      id: 'size',
      title: 'What counts as a swarm',
      blocks: [
        Block.Paragraph({
          text: 'Biology defines a swarm by what it does: aggregation, often with collective motion. Birds flock, fish shoal, and buffalo herd. The named behaviours are all the same phenomenon at different scales [^s23]. Engineering needs a sharper definition. The lecture takes a size range from Beni: a swarm is too large for statistical averages and too small to be a few-body problem. The range is from a hundred to a very large number of units [^s24].',
        }),
        Block.Paragraph({
          text: 'That definition is deliberately unsatisfying. The rest of the lecture makes it concrete. The course adopts this definition of swarm robotics: the study of how to design a large number of relatively simple embodied agents. The design must make a desired collective behaviour emerge from local interactions among the agents and between the agents and the environment [^s25]. Four properties follow: decentralised control, no global synchronisation, quasi-identical simple members, and mass production.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'The stated upper bound is Avogadro’s number',
          text: 'Slide 24 gives the range as $10^2$ to $10^{23}$ units. It then parenthesises the range as "not in Avogadro-large numbers", with a footnote that gives the Avogadro constant as $6.02 \\times 10^{23}$. The upper bound and the disclaimer are the same magnitude, so the disclaimer cannot do the work it is meant to do. The useful content of the slide is the lower bound and the reason for it. Below roughly a hundred units, individual differences matter more than the statistics, and a mean-field description is not available.',
        }),
        Block.Paragraph({
          text: 'The size range is not a description. It is a constraint, and that matters for the exam. If the collective must work at a hundred units and at ten thousand, then no member can hold global information. No member can be addressed individually, and no member can be specially trained for a role. Almost every design rule in the lecture comes from that one requirement.',
        }),
      ],
    },
    {
      id: 'advantages',
      title: 'Three advertised advantages',
      blocks: [
        Block.Paragraph({
          text: 'The lecture advertises robustness, flexibility, and scalability [^s27]. Each one has an operational meaning rather than an adjective.',
        }),
        Block.Table({
          headers: ['Advantage', 'The claim', 'What would falsify it'],
          rows: [
            ['Robustness', 'Redundant system, no single point of failure. Losing a percentage of the swarm costs little', 'A member whose removal splits the group, or a task that only one member can do'],
            ['Flexibility', 'Identical members, no hardware specialisation', 'A task that needs a sensor no other member has'],
            ['Scalability', 'The same algorithm runs at different swarm sizes, and efficiency per robot does not fall much as size grows', 'A cost per robot that grows with the number of robots'],
          ],
          caption:
            'Table 1 · The three advantages as falsifiable claims. The falsification column is this reader’s. The deck states the claims and their design guidelines [^s27] [^s29] [^s35].',
          band: 'page',
        }),
        Block.Paragraph({
          text: 'The scalability column is where the mathematics enters. The lecture borrows it from capacity planning, not from robotics. Gunther’s Universal Scalability Law models the relative capacity of a system of $N$ workers as',
        }),
        Block.Math({
          tex: 'C(N) = \\frac{N}{1 + \\alpha (N-1) + \\beta N (N-1)}',
          display: true,
        }),
        Block.Paragraph({
          text: '$\\alpha$ measures contention, how strongly workers compete for a shared resource, and $\\beta$ measures incoherency, the cost of keeping distributed copies of data consistent [^s43]. Both coefficients are zero in the ideal case, and then $C(N) = N$. Each robot adds a full unit of capacity, which is the "equal bang for the buck" regime. With $\\alpha > 0$ and $\\beta = 0$, the curve saturates. Adding robots still helps, but each addition helps less. With $\\beta > 0$, the $N(N-1)$ term eventually dominates and the curve turns over.',
        }),
        Block.Aside({
          text: 'The $N(N-1)$ form is not arbitrary. It counts ordered pairs. Anything whose cost is per-pair grows quadratically. A broadcast link has exactly that cost, which is why the same curve appears in the message-count figure later in this report.',
        }),
        Block.Paragraph({
          text: 'The deck also allows $\\beta < 0$ for the super-linear case, where a larger system is more than proportionally efficient. Examples are more data fitting in cache or a branch-and-bound search that prunes harder with more workers [^s45]. The lecture calls the inevitable correction afterwards the payback region. In that region, you pay for the apparently free ride [^s46].',
        }),
      ],
    },
    {
      id: 'topology',
      title: 'Who talks to whom',
      blocks: [
        Block.Paragraph({
          text: 'The lecture draws four coordination schemes side by side: centralised, hierarchical, a densely connected mesh, and an emergent or distributed arrangement [^s28]. The picture is more than taxonomy. It shows where the failure occurs.',
        }),
        Block.Figure({
          figureId: 'cr09-topology',
          description:
            'Four communication topologies as node-link graphs. Step to the second frame to delete one robot and count the connected components that remain.',
          caption:
            '**Figure 2 · One deletion, four outcomes.** The readout comes from the graph and is not asserted. Links per robot is $2E/N$, and the component count is a breadth-first search after the marked node is removed. The central hub is a cut vertex. A local mesh is not [^s29].',
          band: 'page',
          shaded: 'cool',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'This is the concrete meaning of the robustness guideline. If node $A$ or edge $b$ is lost and the graph separates into two components, the two halves can no longer agree. A collective decision is then no longer collective [^s29]. The design response is redundancy or flexibility, and the lecture prefers both. Every robot is substitutable at any time, with no central control, no central data store, and no specialisation [^s30].',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'A local mesh is not an all-to-all network',
          text: 'Slide 28 shows a densely connected mesh as one of the coordination schemes. Slide 36 rules out swarm robotics that relies on all-to-all communication and broadcast. These are consistent only if "mesh" means each robot talks to its geometric neighbours, not to everyone. The distinction is the whole argument of the next section. The number of links per robot has to stay bounded. A local mesh bounds it, and a broadcast does not.',
        }),
        Block.Paragraph({
          text: 'The deck is equally clear about what is not swarm robotics. These are multi-robot systems of the RoboCup kind, with global information, all-to-all broadcast, sophisticated protocols, explicit role assignment, and negotiation between agents [^s36]. Those systems work, and they are not scalable. That is a scope statement, not a criticism.',
        }),
      ],
    },
    {
      id: 'bill',
      title: 'The message bill',
      blocks: [
        Block.Paragraph({
          text: 'If scalability is the constraint, every design decision can be priced in links. The lecture’s guideline list is short. Each item is a link-counting rule: only local interactions, only local data storage, no broadcasting, no travelling on swarm scale [^s35].',
        }),
        Block.Figure({
          figureId: 'cr09-message-bill',
          description:
            'A swarm of N robots on a disc. All-to-all connects every pair. A local radius connects only neighbours. The slider changes N and the readout shows links per robot.',
          caption:
            '**Figure 3 · The same swarm, two communication policies.** Under broadcast, each robot carries $N-1$ links, so the total grows as $N^2$. The picture becomes unreadable at the same rate as the system does. Under a fixed sensing radius, the per-robot count levels off. That levelling is what "scalable" means operationally [^s35] [^s36].',
          band: 'page',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Two readings of the same figure are worth separating. Under broadcast, links per robot is $N-1$, so the cost per robot grows with the swarm, which is the definition of a non-scalable design. Under a local radius, links per robot is roughly constant once the radius is fixed. The number of neighbours inside a disc of constant radius does not depend on how many robots exist outside it, provided the density stays bounded. That is why the guideline adds that swarm size may grow but density should be limited [^s35].',
        }),
        Block.Aside({
          text: 'Communication can also be implicit. The lecture distinguishes explicit messages from cues, where a robot’s presence or a changed environment carries the information. Stigmergy is the special case where the environment itself is the medium, as with ant pheromone trails [^s50] [^s52]. A cue costs no bandwidth, which makes it attractive at swarm scale. It also costs reliability, because a robot can miss it.',
        }),
      ],
    },
    {
      id: 'density',
      title: 'Density is the second dial',
      blocks: [
        Block.Paragraph({
          text: 'Adding robots to a fixed area raises the density $\\rho = N/A$, and density is where cooperation turns into interference [^s41]. More neighbours mean more opportunities to cooperate and more chances to block each other. For that reason, the performance curve has an interior optimum rather than a monotone trend.',
        }),
        Block.Math({
          tex: '\\rho = \\frac{N}{A}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The lecture’s measured-looking curve shows this shape: a sub-linear rise at small $N$, an optimal swarm size, and then a decline attributed to interference [^s47]. The three phases are the informal version of the USL curve in the hero figure. The two are consistent once you notice what is held fixed.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'The falling curve assumes a fixed arena',
          text: 'Performance is plotted against swarm size $N$, but the mechanism blamed for the fall is density $\\rho = N/A$. That link only works if the area $A$ is held constant while $N$ grows. Slide 47 does not state that condition. Read it as a fixed-arena experiment. At fixed area, more robots means higher density, and the optimum in the figure is an optimum in density. If the arena grew with the swarm, the same curve would not be expected.',
        }),
        Block.Paragraph({
          text: 'The deck also offers three reference shapes for how performance can grow, all normalised to one worker: linear $P(N) = N$, sub-linear $P(N) = \\log N + 1$, and super-linear $P(N) = N + \\log N$ [^s48]. These are useful vocabulary, because most arguments about swarms concern which of the three a proposed mechanism can deliver.',
        }),
      ],
    },
    {
      id: 'selforg',
      title: 'Self-organisation and the two levels',
      blocks: [
        Block.Paragraph({
          text: 'Self-organisation is the mechanism behind all of this: global order produced by local interactions, "order from noise", in open systems driven away from equilibrium [^s59]. The lecture gives it four components. The list is a checklist rather than a definition: positive and negative feedback, fluctuations, multiple interactions, and a balance between exploitation and exploration.',
        }),
        Block.Paragraph({
          text: 'Flocking is the cleanest example. Contraction of the whole swarm when it is too spread out is positive feedback. Inflation when it is too dense is negative feedback. Together, the two hold a density without anyone measuring it [^s69]. A crystallising melt and a Rayleigh–Bénard cell do the same job with different physics. That is why the lecture can use them as illustrations without claiming the mechanisms are the same.',
        }),
        Block.Paragraph({
          text: 'The last idea carries into the next lecture. There are two levels, and they are not the same object. At the micro level an agent has a local view, limited knowledge, limited sensing distance, uncertainty, and only primitive actions available. At the macro level the swarm has a global view and the task is defined. The design problem is that the task is specified at the macro level and implemented at the micro level [^s54].',
        }),
        Block.Aside({
          text: 'The sorting example makes the gap concrete. One processor sees the whole list and sorts it. A robot sees three numbers, can sort those, and may not even know which neighbour should receive the larger one [^s57]. That is the micro–macro problem in one sentence, and it is the subject of the next report.',
        }),
        Block.Paragraph({
          text: 'Emergence is the name the lecture gives to the result: properties that appear at the higher level and cannot be described at the lower one. The lecture also gives the usual warnings that the word is vague, philosophical, and often used to mean "we did not expect that" [^s75]. The engineer’s version is narrower and more useful: a solution that was not written into any individual.',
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
            'With $\\alpha = 0.03$ and $\\beta = 0.0015$, compute $C(1)$, $C(10)$, $C(25)$ and $C(64)$ and locate the peak. Then explain in one sentence what a negative $\\beta$ would mean physically for a robot swarm, and whether you believe it can happen.',
            'A swarm of 40 robots uses a local sensing radius that gives each robot 6 neighbours. Compute the total number of directed links. Now suppose the designer switches to broadcast. Compute the new total, and say which of the three advertised advantages is lost first.',
            'The lecture says a centralised controller is not swarm robotics, yet a hierarchical scheme appears among the coordination schemes. Is hierarchy compatible with the four properties on slide 25? Argue both sides in two sentences each.',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec09',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Collective Robotics — Part 1: Introduction',
      venue: 'VGU lecture deck, Elective 2',
    },
  ],
  footnotes: [
    { id: 's23', text: 'Lecture 09, slide 23: swarming behaviour as aggregation, often with collective motion.' },
    { id: 's24', text: 'Lecture 09, slide 24: swarm size $10^2$ to $10^{23}$ (Beni 2005), and the Avogadro footnote.' },
    { id: 's25', text: 'Lecture 09, slide 25: the Dorigo–Şahin definition and Beni’s four properties.' },
    { id: 's27', text: 'Lecture 09, slide 27: robustness, flexibility, scalability.' },
    { id: 's28', text: 'Lecture 09, slide 28: four coordination schemes.' },
    { id: 's29', text: 'Lecture 09, slide 29: single point of failure, cut vertex and cut edge.' },
    { id: 's30', text: 'Lecture 09, slide 30: redundancy and/or flexibility as the design guideline.' },
    { id: 's35', text: 'Lecture 09, slide 35: locality rules and the density limit.' },
    { id: 's36', text: 'Lecture 09, slide 36: what is not swarm robotics.' },
    { id: 's41', text: 'Lecture 09, slide 41: density $\\rho = N/A$ and the cooperation–interference optimum.' },
    { id: 's43', text: 'Lecture 09, slide 43: the Universal Scalability Law and its two coefficients.' },
    { id: 's45', text: 'Lecture 09, slide 45: super-linear scaling with $\\beta < 0$.' },
    { id: 's46', text: 'Lecture 09, slide 46: the payback region.' },
    { id: 's47', text: 'Lecture 09, slide 47: swarm performance in three phases.' },
    { id: 's48', text: 'Lecture 09, slide 48: linear, sub-linear and super-linear examples.' },
    { id: 's50', text: 'Lecture 09, slide 50: explicit versus implicit communication.' },
    { id: 's52', text: 'Lecture 09, slide 52: stigmergy (Grassé 1959).' },
    { id: 's54', text: 'Lecture 09, slide 54: micro level and macro level.' },
    { id: 's57', text: 'Lecture 09, slide 57: the sorting example.' },
    { id: 's59', text: 'Lecture 09, slide 59: self-organisation and its four components.' },
    { id: 's69', text: 'Lecture 09, slide 69: flocking as positive and negative feedback.' },
    { id: 's75', text: 'Lecture 09, slide 75: emergence.' },
  ],
}
