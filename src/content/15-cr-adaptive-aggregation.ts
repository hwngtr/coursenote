import { Block, type Article } from './types'

export const crAggregation: Article = {
  slug: '15-cr-adaptive-aggregation',
  title: 'CR · 15 Adaptive Aggregation',
  subtitle:
    'A customer wants a swarm that gathers at the warmest spot and moves when the warmth moves. The answer is not a better sensor. It is a waiting time that lets a chance meeting become a crowd.',
  abstract:
    'Lecture 15 is the course\'s cleanest case study. The task is aggregation at the warmest point of a flat temperature field. The lecture rejects the two obvious single-robot solutions: a random search with memory and a greedy gradient climb. Neither uses the swarm. The biological existence proof is the young honeybee. It cannot fly, it prefers 36 °C, and it aggregates only when there are enough nestmates to meet. The model that follows has a Langevin micro layer, a waiting-time function, and a density-level transport equation with a delay. This reader reconstructs the waiting curve from the deck\'s ingredients and keeps the delay term rather than hiding it. It checks the model against the fifteen Jasmine robots the lecture uses as its validation.',
  published: 'Dec 14, 2026',
  readMinutes: 13,
  badge: 'CR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'cr15-aggregation',
    description:
      'A rectangular arena with a warm spot and fifteen robots. A temperature slider changes the field, an interaction-radius slider changes the neighbourhood, and the frames advance the aggregation.',
    caption:
      '**Figure 1 · Warmth sets the target, waiting builds the crowd.** The field is flat enough that a single gradient climb is useless. The robots aggregate because a stopped robot is a local landmark, and the chance of meeting one rises with the crowd. Drag the peak temperature and the interaction radius to see the two environmental knobs that shape the aggregation [^s4] [^s17].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · Part 7 of the CR deck. The decision model of CR · 14 applied to a robot swarm in a temperature field.',
  sections: [
    {
      id: 'brief',
      title: 'The brief',
      blocks: [
        Block.Paragraph({
          text: 'The customer\'s specification is short: a swarm that aggregates at a spot determined by sensor input and stays flexible when the environment changes [^s4]. The spot is the warmest point in a field that may have local optima, scattered hot spots, or plateaus. The plateau is the difficulty. On a plateau the gradient is zero almost everywhere, so a policy that follows the gradient has nothing to follow.',
        }),
        Block.Paragraph({
          text: 'The lecture tries the obvious answers first. The ad-hoc policy drives randomly, remembers the largest reading it has seen, and stops when it approaches a large value again. It is a single-robot search with a memory [^s5]. Greedy gradient ascent follows the local slope. It requires a smooth gradient, reliable sensors, and either two sensors or a time derivative. Its law is',
        }),
        Block.Math({
          tex: '\\dot R = \\alpha \\nabla P(R)',
          display: true,
        }),
        Block.Paragraph({
          text: 'and it is still a single-robot law. Both policies ignore the multi-robot setting, the only resource the customer pays for. The third idea is the one the lecture develops: positive feedback. Search for a good spot and hang around. If nobody joins, give up and try elsewhere [^s5]. A lone robot on a plateau is lost. A robot that can recognize another robot\'s stop is not.',
        }),
      ],
    },
    {
      id: 'bees',
      title: 'The bees already solved it',
      blocks: [
        Block.Paragraph({
          text: 'The biological inspiration is the young honeybee. Newly hatched bees, less than a day old, are walkers: they cannot fly or sting. They prefer about 36 °C because the warmth helps dry their wings, and they react to social stimuli [^s9]. In a dark hive with a temperature gradient, they aggregate at the 36 °C regions. No bee knows the target. The rule is local.',
        }),
        Block.Paragraph({
          text: 'The arena shows the point experimentally. It has a round honeycomb floor, all dark, a 36 °C spot on the left, an infrared camera above, and temperature sensors below [^s11]. A single bee in the centre cannot find the optimum. A few bees are inefficient. Many find it efficiently, and per-bee performance improves with group size, the swarm effect the lecture is after [^s17].',
        }),
        Block.Paragraph({
          text: 'The behavioural model is a hypothesis, not a reduction of the bee brain. The rule is a loop: walk forward. An obstacle means turn aside. A robot means stop, read the temperature, wait longer when it is higher, then U-turn and continue [^s17]. A variation shortens the wait at very high temperatures, so a bee does not cook. The decision to stay is a timer set by the local temperature.',
        }),
      ],
    },
    {
      id: 'micro',
      title: 'A Langevin bee',
      blocks: [
        Block.Paragraph({
          text: 'The micro model writes the bee as a noisy gradient climber [^s19]:',
        }),
        Block.Math({
          tex: 'dR = \\alpha \\nabla P(R)\\,dt + B\\,dW',
          display: true,
        }),
        Block.Paragraph({
          text: 'Here $R$ is the position, $P$ the temperature field, $\\alpha \\in [0,1]$ the strength of goal-directed motion, $B$ the noise strength, and $dW$ a Wiener step. In the flat-gradient experiment the lecture sets $\\alpha = 0$ and turns the goal-directed part off. The bee still moves. It moves randomly. That is not a degenerate case. It is the controlled case. If aggregation appears with no gradient information, it cannot be explained by gradient following.',
        }),
        Block.Aside({
          text: 'Setting $\\alpha = 0$ is the experimentalist\'s move, not the engineer\'s surrender. It removes the confound. If the bees still cluster, the clustering must come from the interaction rule, and the interaction rule is what the swarm designer can actually implement.',
        }),
        Block.Paragraph({
          text: 'With goal-directed motion off, the bee has two states, moving and stopped. A stopped bee waits for a time that depends on the temperature at its position. The deck defines the waiting function through a maximum wait $w_{\\max}$, the local temperature $T(R)$, and a scale $c$ [^s22]. Its shape is single-peaked at the preferred temperature. It has long waits near 36 °C and short waits away from it. A convenient representative with that shape is',
        }),
        Block.Math({
          tex: 'w(T) = w_{\\max}\\,\\exp\\!\\left(-\\frac{(\\ln(T/T^\\star))^2}{2\\sigma^2}\\right)',
          display: true,
        }),
        Block.Paragraph({
          text: 'where $T^\\star$ is the preferred temperature and $\\sigma$ sets how sharply the wait falls away. The log-normal form has the right asymmetry. A bee slightly below the optimum still waits, while one far above leaves quickly. The constants are this reader\'s reconstruction. The deck\'s point is the shape.',
        }),
        Block.Figure({
          figureId: 'cr15-waiting',
          description:
            'Waiting time against local temperature, peaking at the preferred temperature. Sliders move the peak, its width, and the maximum wait.',
          caption:
            '**Figure 2 · The wait is the decision.** A bee that lands near the preferred temperature stays long enough to be found. A bee on a cold patch leaves. The curve is a reconstruction of the deck\'s single-peaked waiting function, not a digitised fit [^s22].',
          band: 'outset',
          shaded: 'cool',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The state machine closes the micro model. A moving bee that meets another stops. A stopped bee resumes when its wait has elapsed. Nothing in that pair mentions the global warmest spot. Aggregation is what happens when many private timers overlap in the same warm region. The algorithm is BEECLUST: wait longer where it is warmer, and encounters do the rest.',
        }),
      ],
    },
    {
      id: 'macro',
      title: 'From one bee to a density',
      blocks: [
        Block.Paragraph({
          text: 'The macro model replaces individuals with densities. It has $\\rho_m(r,t)$ for moving robots, $\\rho_s(r,t)$ for stopped ones, a stopping rate $\\phi$, and the waiting time $w(r)$ as a delay [^s28]. In this reader\'s notation the moving density obeys',
        }),
        Block.Math({
          tex: '\\partial_t \\rho_m + \\nabla\\cdot\\!\\left(\\alpha \\rho_m \\nabla P - D\\nabla \\rho_m\\right) = -\\phi\\,\\rho_m + \\phi\\,\\rho_m(t-w)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The left side is transport: goal drift plus diffusion. The right side removes movers at rate $\\phi$ and returns the cohort that stopped at that position one waiting time ago. The stopped density takes the difference, so robots are conserved. The deck notes that $\\phi$ is unnecessary once the delay is explicit [^s28]. Keeping $\\phi$ visible is useful because it is the rate a programmer tunes.',
        }),
        Block.Paragraph({
          text: 'Integrated over a closed arena with a single representative delay, the transport term vanishes and the same balance becomes an ODE for the moving count:',
        }),
        Block.Math({
          tex: '\\dot M(t) = -\\phi\\,M(t) + \\phi\\,M(t-w), \\qquad S(t) = N - M(t)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The delay is now explicit in one scalar equation, which makes the waiting loop easy to read. The PDE is richer. The ODE survives when the arena has no open boundary.',
        }),
        Block.Aside({
          text: 'The delay is not a technicality. Without it, a robot that stops would resume immediately and the density would never build a peak. The waiting time is the swarm\'s memory. It converts a meeting into a temporary commitment, and the next robot can see that commitment.',
        }),
        Block.Paragraph({
          text: 'The model reproduces the story. A single bee with $\\alpha=0$ and no encounters diffuses away. A group has encounters, so $\\phi$ becomes a function of local density. The stopped population is a landmark and recruits. When the lamp moves, waits at the old spot expire and the swarm re-searches. Adaptivity is the finite waiting time doing its job.',
        }),
      ],
    },
    {
      id: 'robots',
      title: 'Fifteen Jasmine robots',
      blocks: [
        Block.Paragraph({
          text: 'The validation uses fifteen Jasmine robots in a 150 cm by 100 cm arena, with one lamp at each short side [^s33]. The lamps run in three modes: off, dimmed, and bright. The experiment has four phases: off/dimmed, bright/dimmed, dimmed/bright, and dimmed/off. The arena is small, so robots meet often. The lamps move the warm spot without moving the robots.',
        }),
        Block.Paragraph({
          text: 'The deck plots the number of aggregated robots against time for the left lamp, the right lamp, and the total. The model tracks the experiment closely [^s33]. The model\'s parameters are the robot\'s parameters: $\\alpha$, $B$, $w_{\\max}$ and $\\phi$ correspond to code a designer can change. The lecture uses the model to optimize the waiting-time function and the stopping rate, which is what a design tool is for [^s36].',
        }),
        Block.Figure({
          figureId: 'cr15-model-fit',
          description:
            'Paired bars for the left shelter, the right shelter and the total, comparing experiment with model. A radio selects the phase.',
          caption:
            '**Figure 3 · Experiment and model, side by side.** The bars are read from the shape of the deck\'s time series, not digitised point by point. The claim is agreement in the trend and in the final level, not a third significant figure [^s33].',
          band: 'outset',
          radiusOntology: 'tile',
        }),
        Block.Paragraph({
          text: 'The limits matter too. Fifteen robots in a small arena is a friendly world. Walls are hard boundaries, the temperature sensors are clean, and the waiting function is calibrated rather than discovered. The model is a design tool. It is not a guarantee that the same constants work in a warehouse. That is the honest conclusion, and it is also why the lecture can end with a customer joke instead of a theorem.',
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
            'A single bee with $\\alpha=0$ is placed in a flat field with a 36 °C spot. Explain why it can still aggregate when ten nestmates are present, and which term in the density model carries that effect.',
            'The waiting curve peaks at $T^\\star$ and falls away on both sides. What happens to the aggregation if $\\sigma$ is made very small, and what happens if it is made very large? Answer in terms of encounters, not in terms of the formula.',
            'The Jasmine experiment uses four lamp phases. Suppose the lamps switch every thirty seconds but the waiting time is two minutes. Predict the aggregation curve, and say which parameter you would change first.',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec15',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Collective Robotics, Part 7: Case Study, Adaptive Aggregation',
      venue: 'VGU lecture deck, Elective 2',
    },
    {
      key: 'beeclust2011',
      authors: 'Thomas Schmickl and Heiko Hamann',
      year: '2011',
      title: 'BEECLUST: A Swarm Algorithm Derived from Honeybees',
      venue: 'Bio-inspired Computing and Communication Networks, 95–137',
    },
  ],
  footnotes: [
    { id: 's4', text: 'Lecture 15, slide 4: aggregation at the warmest spot, with local optima, scattered spots and plateaus.' },
    { id: 's5', text: 'Lecture 15, slides 5–7: the ad-hoc search, gradient ascent, and the positive-feedback alternative.' },
    { id: 's9', text: 'Lecture 15, slide 9: young honeybees, their 36 °C preference, and their reaction to social stimuli.' },
    { id: 's11', text: 'Lecture 15, slide 11: the round arena, honeycomb floor, infrared camera, and temperature-sensor array.' },
    { id: 's17', text: 'Lecture 15, slides 15–17: the swarm effect, the behavioural model, and the temperature-dependent waiting time.' },
    { id: 's19', text: 'Lecture 15, slide 19: the Langevin micro model with gradient ascent and random motion.' },
    { id: 's22', text: 'Lecture 15, slide 22: the waiting-time function and its three ingredients.' },
    { id: 's28', text: 'Lecture 15, slides 24–28: the density model, stopping rate, delay, and the complete macro equation.' },
    { id: 's33', text: 'Lecture 15, slides 30–35: the fifteen Jasmine robots and the experiment-versus-model comparisons.' },
    { id: 's36', text: 'Lecture 15, slide 36: the conclusion on adaptivity and on optimizing the waiting time and stopping rate.' },
  ],
  bibtex: '',
}
