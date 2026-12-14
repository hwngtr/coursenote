import { Block, type Article } from './types'

export const crModeling: Article = {
  slug: '13-cr-modeling',
  title: 'CR · 13 Modelling Swarms',
  subtitle:
    'A hundred robots in the plane occupy a 500-dimensional space. Modelling means finding the one or two dimensions that answer the question, while keeping track of the other 498.',
  abstract:
    'The modelling lecture asks why we describe swarms, and it answers with dimension reduction. A configuration of N robots has 5N coordinates, while the questions we care about usually live in one or two. This reader follows the ladder from micro to macro: trajectories, densities, rate equations, Langevin and Fokker–Planck, and random geometric graphs. It keeps reductionism and holism as design choices rather than slogans.',
  published: 'Dec 14, 2026',
  readMinutes: 16,
  badge: 'CR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'cr13-rate-equations',
    description:
      'The foraging rate equations on a time axis: the searching fraction and the remaining pucks, with sliders for encounter rate, pickup rate, and avoidance time.',
    caption:
      '**Figure 1 · A delay, made visible.** Searchers are released at $t = 0$. Encounters send robots into avoidance for $\\tau$ seconds, so the searching fraction dips and can ring. The pucks fall with whatever searching time is left. The vertical marker is the first return $\\tau$ [^s41].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows CR · 12. From measurement back to the model that explains it.',
  sections: [
    {
      id: 'dimension',
      title: 'Five numbers per robot',
      blocks: [
        Block.Paragraph({
          text: 'Put $N$ robots in the plane and give each one a position, a velocity, and a discrete state. The configuration is a single point in a space of dimension $2N + 2N + N = 5N$ [^s5]. A hundred robots give a 500-dimensional state, and a thousand give 5000. Nothing is wrong, but almost nothing is usable.',
        }),
        Block.Paragraph({
          text: 'Modelling starts by choosing a map from the configuration space to a much smaller space, $f:\\Gamma \\to \\Phi$ with $\\dim\\Phi \\ll \\dim\\Gamma$. The map must preserve the property you care about [^s5]. For a binary collective decision, the property is the fraction of robots in state A, and the map collapses $5N$ coordinates to one. That is a different object, not an approximation of the trajectory. You choose it because the trajectory was never what you wanted.',
        }),
        Block.Paragraph({
          text: 'The lecture is blunt about the alternative. Principal component analysis can find a low-dimensional projection automatically, and it does not tell you what the dimensions mean. Automatic reduction is non-constructive. It produces coordinates, not principles. A hand-built model is slower to derive and faster to understand.',
        }),
      ],
    },
    {
      id: 'levels',
      title: 'Two levels, two losses',
      blocks: [
        Block.Paragraph({
          text: 'The micro level is the individual: trajectories, headings, distances, and interactions between specific robots. The macro level is the group: fractions, densities, and averages, with no individual trajectory left [^s12]. A macro model can tell you where the swarm\'s centre of mass is going. It cannot tell you which robot gets there first.',
        }),
        Block.Paragraph({
          text: 'The bridge is the empirical density. For point robots at positions $r_i(t)$,',
        }),
        Block.Math({
          tex: '\\rho(r,t) = \\frac{1}{N}\\sum_{i=1}^{N} \\delta\\big(r - r_i(t)\\big)',
          display: true,
        }),
        Block.Paragraph({
          text: 'Each robot contributes a spike, and the sum is a density that integrates to one. A macroscopic model replaces the spikes with a smooth field and writes an equation for its evolution. The replacement is the modelling claim. It says the details inside each spike do not matter for the question at hand.',
        }),
        Block.Paragraph({
          text: 'Neither level is free. The micro model is exact and expensive, and its output is a haystack of trajectories. The macro model is cheap, and it loses the interactions it is supposed to explain. That is why the lecture calls agent–agent interactions from densities difficult [^s12]. The choice of level is a choice of loss.',
        }),
      ],
    },
    {
      id: 'loop',
      title: 'The loop that eats cause and effect',
      blocks: [
        Block.Paragraph({
          text: 'The micro–macro problem comes from sociology, and the borrowing is apt. An individual acts on its perception of the macro structure. The action changes that structure, and that change alters what the next individual perceives [^s17]. The loop makes cause and effect hard to assign. The density explains the robot\'s move, and the move explains the density.',
        }),
        Block.Paragraph({
          text: 'Two programmes answer the loop differently. Reductionism explains the system by its constituents, on the faith that lower-level equations carry everything above them. Holism holds that new laws appear at each level and that psychology is not applied biology. For a swarm the disagreement is practical: simulate every robot, or trust a density equation?',
        }),
        Block.Paragraph({
          text: 'The lecture does not settle the philosophy, and it need not. It uses the loop as a warning about model claims. A macro model that reproduces a pattern has not shown the micro rule irrelevant. A micro simulation that reproduces it has not shown the macro description redundant. They answer different questions.',
        }),
        Block.Aside({
          text: 'There is a useful test for any swarm model. Ask what happens to it when $N$ doubles. A micro model doubles its state. A well-chosen macro model does not change its dimension at all. That invariance is the payoff, and it also explains why macro models can miss finite-size effects.',
        }),
      ],
    },
    {
      id: 'rates',
      title: 'Reactions without chemistry',
      blocks: [
        Block.Paragraph({
          text: 'The Gray–Scott model is the lecture\'s image of a reaction–diffusion system. It has two concentrations $u$ and $v$, diffusion, a feed term, and a conversion $U + 2V \\to 3V$ with $V \\to P$ [^s23]. The equations, where $f$ feeds $U$ and $k$ drains $V$, are',
        }),
        Block.Math({
          tex: '\\frac{\\partial u}{\\partial t} = r_u\\nabla^2 u - uv^2 + f(1-u), \\qquad \\frac{\\partial v}{\\partial t} = r_v\\nabla^2 v + uv^2 - (f+k)v',
          display: true,
        }),
        Block.Paragraph({
          text: 'The swarm translation keeps the form and changes the interpretation. Concentrations become fractions of robots in a state. Reactions become transitions caused by robot–robot encounters. The rate coefficient becomes the probability that an encounter produces a transition [^s34]. The simplest version is the law of mass action, $r = kAB$, which for $A + B \\to C$ gives $dA/dt = -kAB$ and $dC/dt = +kAB$.',
        }),
        Block.Paragraph({
          text: 'The resulting model is macroscopic, probabilistic, and deliberately spaceless. It assumes the swarm is well mixed, so every pair is equally likely to meet. The diffusion term relaxes that assumption by letting concentrations vary in space. The bookkeeping is the same with and without a spatial coordinate.',
        }),
      ],
    },
    {
      id: 'foraging',
      title: 'The foraging equations',
      blocks: [
        Block.Paragraph({
          text: 'The Lerman–Galstyan foraging model is the lecture\'s worked example. Robots search, avoid obstacles, grab pucks, home, and exit. A reduced version keeps two robot states, searching $S$ and avoiding $A$, plus the number of uncollected pucks $M$ [^s38]. Conservation closes the robot bookkeeping: $S + A = N$.',
        }),
        Block.Paragraph({
          text: 'A searching robot that meets another robot switches to avoiding for $\\tau$ seconds. The searching count therefore falls with encounters now and rises with robots that began avoiding $\\tau$ seconds ago:',
        }),
        Block.Math({
          tex: '\\frac{dS}{dt} = -\\alpha_r N\\,S(t) + \\alpha_r N\\,S(t-\\tau)',
          display: true,
        }),
        Block.Paragraph({
          text: 'This is the delay form of the deck\'s equation, with $S + A = N$ so that the encounter term is $\\alpha_r N S$. The delay is the memory of the avoidance manoeuvre. It can make the search fraction ring.',
        }),
        Block.Aside({
          text: 'The delay term matters. If $\\tau = 0$, the model reduces to a one-line balance with no memory, and the ringing disappears. The oscillation in the hero plate is therefore a prediction about avoidance time, not about the number of robots.',
        }),
        Block.Paragraph({
          text: 'The pucks obey $dM/dt = -\\alpha_p S(t) M(t)$, so the harvest rate is proportional to the number of searchers and to what is left. If the searching fraction were constant, $M$ would fall exponentially at rate $\\alpha_p S$. Interference enters through $S$. Every encounter removes a searcher for $\\tau$ seconds, which lowers the harvest even though no puck is lost.',
        }),
      ],
    },
    {
      id: 'stochastic',
      title: 'Random walks, densities, and graphs',
      blocks: [
        Block.Paragraph({
          text: 'The stochastic route starts from a single trajectory. A Langevin equation writes the displacement as a deterministic drift plus noise, $dR = A(R,t)\\,dt + B\\,dW$ [^s50]. The drift is the intended behaviour. The noise collects what the model does not represent. The Fokker–Planck equation is the same model at the level of the density:',
        }),
        Block.Math({
          tex: '\\frac{\\partial \\rho}{\\partial t} = -\\nabla\\cdot\\big(A\\rho\\big) + \\frac{Q}{2}\\nabla^2\\big(B^2\\rho\\big)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The first term is drift and the second is diffusion, with $Q$ the noise strength. The equation is exact for the density of an ensemble of Langevin walkers under the usual assumptions. It gives the macro model without simulating every robot, at the cost of the paths. The lecture reads the probability density of one robot as the swarm density. That density gives the likelihood of finding a fraction of the swarm at a spot [^s50].',
        }),
        Block.Figure({
          figureId: 'cr13-micro-macro',
          description:
            'Left: three individual stochastic trajectories under drift and noise. Right: a shaded density with a growing sample of dots drawn from it, controlled by a sample-count slider.',
          caption:
            '**Figure 2 · A sample is not the distribution.** At twenty dots the sample could be almost any cloud. At a thousand it traces the two modes. The density was there all along, and no robot ever sees it [^s50].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The graph route keeps spatial structure but drops trajectories. A random geometric graph places nodes uniformly and connects two when their distance is at most $r$ [^s58]. Unlike an Erdős–Rényi graph, the edges are dependent. Nearby nodes share neighbours. The quantities asked for are connected-component size, the number of isolated nodes, and the average degree.',
        }),
        Block.Figure({
          figureId: 'cr13-rgg',
          description:
            'Forty-six robots in a square, linked when their distance is below a slider-controlled radio radius. Components, isolated robots, and average degree are reported live.',
          caption:
            '**Figure 3 · A radius turns points into a network.** At a short radius the graph is in pieces and isolated robots cannot cooperate. At a long radius almost everything is connected and the edge count is no longer local. Connectivity is a phase transition, not a preference [^s58].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The last section reverses modelling. Instead of using biology to build robots, robots test biological hypotheses. A phonotaxis robot that locates a cricket\'s song models the cricket\'s auditory mechanism. Building it forces the hypothesis to specify sensors, latencies, and behaviour [^s62]. A real-world model constrains explanations in a way a simulation does not.',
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
            'A configuration of 40 robots in the plane has dimension $5N = 200$. A binary-decision model has dimension one. Name two properties the one-dimensional model cannot represent, and say why they might still not matter for the decision question.',
            'Write the rate equation for $A + B \\to C$ with rate constant $k$. Then translate it into a two-state swarm model and state the well-mixed assumption in one sentence. What kind of swarm would violate it most obviously?',
            'A random geometric graph has 200 nodes in a unit square and radius $r$. Roughly how does the expected degree scale with $r$ and $N$? Use that to explain why the percolation threshold moves when the swarm density changes.',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec13',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Collective Robotics, Part 5: Modeling',
      venue: 'VGU lecture deck, Elective 2',
    },
  ],
  footnotes: [
    { id: 's5', text: 'Lecture 13, slide 5: the 5N configuration space and the mapping to a smaller space.' },
    { id: 's12', text: 'Lecture 13, slide 12: the microscopic and macroscopic levels of a swarm.' },
    { id: 's17', text: 'Lecture 13, slide 17: the micro–macro problem, reductionism, and holism.' },
    { id: 's23', text: 'Lecture 13, slide 23: the Gray–Scott reaction–diffusion equations.' },
    { id: 's34', text: 'Lecture 13, slide 34: the law of mass action and the rate-equation form.' },
    { id: 's38', text: 'Lecture 13, slide 38: the searching and avoiding states and the puck count.' },
    { id: 's41', text: 'Lecture 13, slide 41: the delay equations for searching robots and pucks.' },
    { id: 's50', text: 'Lecture 13, slides 50–52: the Langevin equation, Fokker–Planck, and the density interpretation.' },
    { id: 's58', text: 'Lecture 13, slide 58: random geometric graphs and their edge rule.' },
    { id: 's62', text: 'Lecture 13, slide 62: robots as real-world models of biological systems.' },
  ],
}
