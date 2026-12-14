import { Block, type Article } from './types'

export const crScenarios: Article = {
  slug: '11-cr-scenarios',
  title: 'CR · 11 Swarm Scenarios',
  subtitle:
    'Eight behaviours, one catalogue, and one recurring question: what must each robot know before the group can do anything?',
  abstract:
    'The scenario lecture is a tour: aggregation, dispersion, clustering and sorting, construction, transport, manipulation, flocking, foraging, and the allocation of work. This reader keeps the tour but reads it along one axis: the information each behaviour demands. It writes down the potential-field rule for aggregation and reduces the Brazil-nut segregation to a size-dependent response. It turns the stick-pulling result into a collaboration rate and expresses the multi-armed bandit as the UCB rule the deck points at.',
  published: 'Dec 14, 2026',
  readMinutes: 14,
  badge: 'CR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'cr11-behaviours',
    description:
      'A swarm of 42 robots under three local rules. Aggregation pulls the group into a blob, dispersion pushes it apart, and flocking aligns a moving band. One robot’s sensing radius is drawn, and the number of neighbours inside it is reported.',
    caption:
      '**Figure 1 · One rule, three patterns.** The circle is all one robot knows: the neighbours within its sensing radius. Aggregation and dispersion are one distance rule with opposite signs. Flocking adds a heading average. Step the frames and drag the radius until the observed robot is nearly blind [^s8] [^s30].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows CR · 10. The population model becomes a catalogue of tasks.',
  sections: [
    {
      id: 'catalogue',
      title: 'A catalogue read along one axis',
      blocks: [
        Block.Paragraph({
          text: 'Lecture 11 tours what swarms are asked to do: aggregation, dispersion, clustering and sorting, construction, transport, manipulation, flocking, and foraging [^s3]. The list is not a menu of algorithms. Two entries can share a controller with one sign changed, and one entry can need three mechanisms at once. Read each behaviour by asking what a single robot must sense.',
        }),
        Block.Paragraph({
          text: 'The lecture supplies the axis. Aggregation can be specified or unspecified. Either the swarm agrees on a spot, a consensus problem, or every robot finds a marked spot, a search problem [^s5]. With GPS, the first collapses to agreeing on coordinates. With local knowledge only, the robot moves toward its neighbours, and the interesting failure is having none.',
        }),
        Block.Paragraph({
          text: 'The plate scores each behaviour by how much of the work local information alone can drive. Aggregation and dispersion are nearly free. Construction and foraging rely on traces left in the world, and allocation needs global supply and demand.',
        }),
        Block.Figure({
          figureId: 'cr11-info-needs',
          description:
            'Horizontal bars scoring seven behaviours from 0 to 100 on how far local information alone can carry them. The figure has a sensing-radius slider and an environment switch.',
          caption:
            '**Figure 2 · What each behaviour must know.** The scores are this reader’s reading, not the deck’s numbers. A bigger radius raises every score. Landmarks help only the behaviours that can leave a trace [^s3].',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'forces',
      title: 'One force, two signs',
      blocks: [
        Block.Paragraph({
          text: 'The aggregation recipe is a potential field. A robot measures each neighbour’s distance: too close is repelled, at the preferred distance ignored, too far attracted, beyond range nothing [^s8]. The rule is dull. The pattern is not.',
        }),
        Block.Math({
          tex: 'F_i = \\sum_{j \\in \\mathcal{N}_i} k(d_{ij})\\,(d_{ij} - d_0)\\,\\hat{d}_{ij}, \\qquad k(d) = \\begin{cases} k_r & d < d_0 \\\\ k_a & d > d_0 \\end{cases}',
          display: true,
        }),
        Block.Paragraph({
          text: 'Here $d_{ij}$ is the distance to neighbour $j$, $d_0$ is the preferred spacing, and the unit vector points from $i$ to $j$. The force is zero at $d_0$, positive beyond it, and negative below it. A compressed swarm pushes apart. A spread swarm pulls together. The equilibrium is a rough lattice at $d_0$, and no robot has computed the centre.',
        }),
        Block.Aside({
          text: 'The cutoff $R$ is not a detail. It decides the interaction graph, and the graph decides whether the group stays connected. A field with an infinite range is effectively an all-to-all system. A short range can leave a robot with no force at all.',
        }),
        Block.Paragraph({
          text: 'Dispersion is the same law with $d_0$ pushed to the sensing edge and attraction switched off. The biological case is territory: six wolves from adjacent packs avoid each other without a shared plan [^s10]. The engineering version uses signal strength, or a virtual pheromone, as distance, so it runs on a radio. Allelopathy is the chemical version: a toxin that keeps neighbours from establishing.',
        }),
      ],
    },
    {
      id: 'sorting',
      title: 'Clustering is aggregation with objects',
      blocks: [
        Block.Paragraph({
          text: 'Ants cluster corpses, sand, and eggs. An ant picks an object up with a probability that falls as the recent object count rises. It drops the object with a probability that rises with that count. Ants pick up isolated objects and rarely drop them. They do the reverse for objects in a pile.',
        }),
        Block.Math({
          tex: 'P_{\\text{pick}} = \\frac{k_p}{1+\\rho}, \\qquad P_{\\text{drop}} = \\frac{k_d\\,\\rho}{1+\\rho}',
          display: true,
        }),
        Block.Paragraph({
          text: 'At $\\rho = 0$, pick-up is maximal and drop is zero, so a lone object is unstable. At large $\\rho$, drop approaches $k_d$ and pick-up falls, so a pile is sticky. No ant knows what a cluster is. The cluster comes from a response curve whose only balance point is a pile [^s16].',
        }),
        Block.Paragraph({
          text: 'Sorting adds type-specific probabilities. In the Brazil-nut experiment, group 1 has radius 8 cm and group 2 has radius 8b cm, with b from 1 to 5. For b > 1, the small robots ignore the big ones and the mixture segregates [^s18]. The big disks do not sort on purpose. They change the local geometry.',
        }),
      ],
    },
    {
      id: 'building',
      title: 'Building, carrying, and the price of waiting',
      blocks: [
        Block.Paragraph({
          text: 'Construction is the case where the artefact is the memory. Termite nests exceed any builder’s perceptual reach, and the models rely on stigmergy. A builder responds to the site, and its deposit changes the stimulus for the next [^s23]. Theraulaz and Bonabeau’s model is a cellular automaton driven by the local configuration of the site.',
        }),
        Block.Paragraph({
          text: 'The Kilobots demonstration scales it to 1024 robots. Four seeds establish a gradient coordinate system. The rest move along the growing edge. Error accumulates along the gradient, and waiting time grows linearly, $O(N)$ [^s23]. Self-assembly is a scheduling problem as much as a shape problem.',
        }),
        Block.Paragraph({
          text: 'Transport decomposes into aggregation, synchronisation, and collective motion. Manipulation adds the question of how long to wait for a teammate. A wait that is too long deadlocks, and a wait that is too short abandons grips [^s28]. In stick pulling, four robots give about three times the collaborations per robot of two, and six times the total.',
        }),
        Block.Math({
          tex: '\\lambda(n) = \\lambda_0\\, n^{\\log_2 3} \\approx \\lambda_0\\, n^{1.585}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The exponent is this reader’s fit to the deck’s numbers. A robot can be pulled into more than one pair, so the per-robot rate grows faster than the number of partners. Super-linearity beats a single strong robot. Interference stops it eventually.',
        }),
      ],
    },
    {
      id: 'flocking',
      title: 'Flocking and foraging',
      blocks: [
        Block.Paragraph({
          text: 'Flocking has three rules and one omission. Alignment matches a neighbour’s heading, cohesion holds the group, separation prevents collisions, and a robot ignores the flockmates behind it [^s30]. Field data adds that interaction is topological, not metric. A bird tracks a fixed number of neighbours, not a fixed distance.',
        }),
        Block.Math({
          tex: '\\theta_i(t+1) = \\arg \\sum_{j \\in \\mathcal{N}_i} w_{ij}\\, e^{\\,i\\theta_j(t)}, \\qquad r = \\left| \\frac{1}{N} \\sum_j e^{\\,i\\theta_j} \\right|',
          display: true,
        }),
        Block.Paragraph({
          text: 'The first expression is a circular mean: average headings as unit vectors and turn to the sum. The second is the order parameter, near one when all point the same way and zero when headings cancel. It is the quantity the lecture plots.',
        }),
        Block.Paragraph({
          text: 'Foraging attaches a resource. The subtasks are exploration, navigation, recruitment, and transport [^s30]. Central-place foraging does not scale, because every robot tries to enter the same nest. The lecture therefore moves to multiple depots and then to moving depots.',
        }),
        Block.Paragraph({
          text: 'Real pheromones are hard: chemical sensors are limited and airflow is turbulent. The workarounds are optical. A projector paints trails, robots carry UV paint, or the robots form a chain. The trail is memory outside the body, usable without knowing where it leads.',
        }),
      ],
    },
    {
      id: 'labour',
      title: 'Who does what',
      blocks: [
        Block.Paragraph({
          text: 'Division of labour organises work rather than duplicating it. Task partitioning cuts work into assignable pieces [^s45]. The taxonomy separates single-task from multi-task robots, single-robot from multi-robot tasks, and instantaneous from time-extended assignment. The labels decide which algorithms apply. A simple auction fits an instantaneous, single-robot-task problem, and says little by itself about a task needing three robots.',
        }),
        Block.Figure({
          figureId: 'cr11-allocation',
          description:
            'Output against group size for three allocation policies, with the no-allocation baseline dashed and the selected policy’s turnover marked.',
          caption:
            '**Figure 3 · Where another robot stops helping.** The direct policy saturates. Fixed partition rises faster and then bends. Adaptive allocation turns over once switching costs accumulate. Any peak shown comes from scanning the curve [^s45].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The sharpest idea is to treat the choice as a multi-armed bandit: $K$ levers, unknown rewards, exploration against exploitation. The robot keeps estimated completion times and chooses B when',
        }),
        Block.Math({
          tex: '\\hat{t}_B - c\\sqrt{\\frac{\\ln n}{n_B}} < \\hat{t}_C - c\\sqrt{\\frac{\\ln n}{n_C}}',
          display: true,
        }),
        Block.Paragraph({
          text: 'This is UCB1: estimated cost minus an uncertainty bonus, with $n$ total choices and $n_B$ choices of B [^s45]. A rarely tried task gets a large bonus, so the robot keeps sampling it. The robot judges a familiar task on its estimate. No robot knows the global allocation.',
        }),
        Block.Aside({
          text: 'The bandit hides a real cost: every switch is itself a task. A robot that changes role must travel, re-orient, and rebuild a local estimate. Those costs do not appear in the reward distribution. A switching penalty turns the problem into a restless bandit.',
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
            'Take the potential-field rule with preferred distance $d_0$ and cutoff $R$. Sketch the force on the middle robot of three equally spaced robots at spacing $d_0$, then at $1.5d_0$. Where does it go in each case, and what happens when the spacing is exactly $R$?',
            'The Brazil-nut experiment reports that small robots ignore big ones for $b > 1$. Explain how that single asymmetry produces segregation without any robot measuring the global mix, and predict what happens at $b = 1$.',
            'A robot uses UCB1 to choose between two tasks. Its estimate for B is 10 s from 40 trials and for C is 12 s from 2 trials. With $c = 2$, which does it choose? What does the answer say about the cost of a task nobody has tried?',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec11',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Collective Robotics — Part 3: Scenarios',
      venue: 'VGU lecture deck, Elective 2',
    },
  ],
  footnotes: [
    { id: 's3', text: 'Lecture 11, slide 3: the catalogue of common swarm behaviours.' },
    { id: 's5', text: 'Lecture 11, slide 5: aggregation with and without a specified position.' },
    { id: 's8', text: 'Lecture 11, slide 8: the potential-field rule for aggregation.' },
    { id: 's10', text: 'Lecture 11, slide 10: dispersion, allelopathy, and wireless intensity signals.' },
    { id: 's16', text: 'Lecture 11, slide 16: the pick-up and deposit probabilities for clustering.' },
    { id: 's18', text: 'Lecture 11, slide 18: the Brazil-nut experiment with two robot sizes.' },
    { id: 's23', text: 'Lecture 11, slides 23–24: Kilobots self-assembly and cooperative transport subtasks.' },
    { id: 's28', text: 'Lecture 11, slide 28: stick pulling, deadlocks, and super-linear collaboration.' },
    { id: 's30', text: 'Lecture 11, slides 30 and 34: flocking rules and foraging subtasks.' },
    { id: 's45', text: 'Lecture 11, slides 45–47: the task-allocation taxonomy and the UCB1 rule.' },
  ],
}
