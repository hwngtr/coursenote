import { Block, type Article } from './types'

export const crPopulation: Article = {
  slug: '10-cr-population-models',
  title: 'CR · 10 From Switches to Populations',
  subtitle:
    'Three states, one threshold, and a majority rule. The same rule that makes a single robot flinch left or right becomes an equation for a whole swarm. That equation has two stable answers and an unstable middle point between them.',
  abstract:
    'This lecture is the hinge of the course. It starts with a finite state machine small enough to draw on a napkin. It ends with a differential equation for the fraction of the swarm in each state. Local sampling is the step between them: each robot measures its own neighbourhood and mistakes that sample for the global situation. This reader keeps the derivation and reproduces the lecture’s two curves exactly. It also marks three places where the deck’s notation and its numbers disagree instead of smoothing them over.',
  published: 'Dec 13, 2026',
  readMinutes: 15,
  badge: 'CR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'cr10-micro-macro',
    description:
      'Left: a robot’s sensing disc over a swarm in two states, giving a sampled fraction. Right: the expected drift of the whole population under the same rule, with the equilibrium marked.',
    caption:
      '**Figure 1 · One rule, two levels.** The left panel is what a robot can know: the fraction of its own neighbours in state A. The right panel is what the swarm does: a drift that pushes the population away from the threshold and toward whichever extreme is nearer. Drag the radius and the sample moves. Drag the threshold and the equilibrium moves [^s7] [^s12].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel: 'Reading order · follows CR · 09. The micro–macro problem becomes arithmetic.',
  sections: [
    {
      id: 'controller',
      title: 'A controller small enough to draw',
      blocks: [
        Block.Paragraph({
          text: 'The lecture opens with collision avoidance implemented as three states: forward, turn left, turn right. Two side sensors $s_l$ and $s_r$ report larger values when something is close. Two thresholds $\\theta_l$ and $\\theta_r$ decide when "close" counts. A timer returns the robot to forward after it has turned for long enough [^s3].',
        }),
        Block.Figure({
          figureId: 'cr10-fsm',
          description:
            'Three-state controller: forward, turn left, turn right. Radio buttons choose the sensor situation and sliders set the two thresholds. Live guards are drawn solid.',
          caption:
            '**Figure 2 · The controller as a graph.** Solid arrows are guards that are true right now. Dotted arrows are guards that are not. The timer transitions are always live. Change the thresholds until the guards disagree with your intuition about which way the robot should turn [^s3].',
          band: 'outset',
          shaded: 'cool',
          radiusOntology: 'container',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'What the diagram does not resolve',
          text: 'If both sensors exceed their thresholds, both guards out of **forward** are true at once. The diagram has no priority rule. The robot in the picture would have to choose between turning left and turning right, and the deck does not say how. This is not a flaw in the lecture’s argument, because the FSM is only a step toward the population model. That gap causes problems in the lab. A real controller adds a priority, a memory of the last turn, or a blend of the two commands.',
        }),
        Block.Paragraph({
          text: 'The general lesson the deck draws from this is that any condition can guard a transition [^s4]. That freedom lets the same three-state shape become interesting. Replace the sensor threshold with a statement about the robot’s neighbours, and the controller stops being a reflex and becomes a social rule.',
        }),
      ],
    },
    {
      id: 'population',
      title: 'From one robot to a count',
      blocks: [
        Block.Paragraph({
          text: 'Give the swarm two states, $A$ and $B$. Let $a$ robots be in $A$ and $b$ robots be in $B$, so that $N = a + b$. Let the fraction in $A$ be',
        }),
        Block.Math({
          tex: '\\alpha = \\frac{a}{N}',
          display: true,
        }),
        Block.Paragraph({
          text: 'A robot does not get to observe $\\alpha$. It has a sensing radius $r$, and it can see the robots inside that radius, its neighbourhood $\\mathcal{N}(R_0)$ [^s6]. Counting neighbours in state $A$ gives $\\hat a$. Counting those in $B$ gives $\\hat b$. With the robot itself included,',
        }),
        Block.Math({
          tex: '|\\mathcal{N}| + 1 = \\hat a + \\hat b, \\qquad \\hat\\alpha = \\frac{\\hat a}{|\\mathcal{N}| + 1}',
          display: true,
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'The left-hand side on slide 7 is wrong',
          text: 'Slide 7 prints "fraction of robots in state A: $\\hat a = \\hat a/(|\\mathcal{N}|+1)$", which claims that $\\hat a$ equals a fraction of itself. The symbol on the left must be $\\hat\\alpha$. The same slide set uses $\\hat\\alpha$ on slide 9, and the rest of the derivation depends on it. This reader writes $\\hat\\alpha$ everywhere and keeps the deck’s slip visible here instead of silently correcting the slide.',
        }),
        Block.Paragraph({
          text: 'From this point the robot’s behaviour depends only on $\\hat\\alpha$ [^s7]. That single sentence is the whole micro-level model: no memory of the global task, no communication beyond the sensing radius, no knowledge of $N$.',
        }),
        Block.Paragraph({
          text: 'The rule the lecture then studies is majority reinforcement: switch to whichever state is locally in the majority, and stay otherwise. With a threshold of one half, a robot in $B$ flips when $\\hat\\alpha > 0.5$. A robot in $A$ flips when $\\hat\\alpha < 0.5$. A robot whose local majority already matches its own state does nothing [^s8].',
        }),
        Block.Aside({
          text: 'Note the shape of the rule. It is not "move toward the average". It is "join the larger side", which is a positive feedback loop. The more robots are in $A$, the more likely a $B$ robot sees a local majority of $A$ and flips. The lecture will make the consequences quantitative, but the instability is already visible in the sentence.',
        }),
      ],
    },
    {
      id: 'sample',
      title: 'Local sampling is not measurement',
      blocks: [
        Block.Paragraph({
          text: 'Here is the step that makes this a research problem rather than a homework exercise. $\\hat\\alpha$ is a local measurement of a global quantity, and in general $\\alpha \\ne \\hat\\alpha$ [^s9]. The robot believes it reads the swarm. It reads its own neighbourhood, which was shaped by where it happens to be standing.',
        }),
        Block.Paragraph({
          text: 'The lecture flags the tempting simplification and then rejects it. If the swarm were well mixed and unbiased, you could assume $\\alpha \\approx \\hat\\alpha$ on average. But the well-mixed assumption often does not hold, precisely because the robots move in response to each other and clusters form. The deck calls this a small taste of the micro–macro problem [^s9], and the phrase is exact. The macro description is not a rescaling of the micro description. It is a different object with its own dynamics.',
        }),
        Block.Paragraph({
          text: 'The hero figure makes the gap visible in both directions. Change the sensing radius and the sampled fraction $\\hat\\alpha$ jumps around while the true fraction $\\alpha$ does not move at all. Change $\\alpha$ and the sample follows only on average, and sometimes in the wrong direction. That is what a sample of twenty neighbours gives you.',
        }),
        Block.Aside({
          text: 'A useful sanity check: with a neighbourhood of $m$ neighbours, the standard deviation of $\\hat\\alpha$ around $\\alpha$ is roughly $\\sqrt{\\alpha(1-\\alpha)/(m+1)}$. At $m = 4$ and $\\alpha = 0.5$ that is about 0.22, which is larger than the distance from the threshold to the middle of either basin. The noise is not a detail.',
        }),
      ],
    },
    {
      id: 'macro',
      title: 'Averaging over neighbourhoods',
      blocks: [
        Block.Paragraph({
          text: 'To get a macroscopic description, you average over the combinatorics of all possible neighbourhoods. The measurement $\\hat\\alpha$ is probabilistic. The state transition given $\\hat\\alpha$ is deterministic. The composition of the two is a probability of switching [^s10]. The lecture does the smallest case, a neighbourhood of size $|\\mathcal{N}| = 2$, and obtains',
        }),
        Block.Math({
          tex: 'P_{B\\to A}(\\alpha) = (1-\\alpha)\\,\\alpha^2, \\qquad P_{A\\to B}(\\alpha) = \\alpha\\,(1-\\alpha)^2',
          display: true,
        }),
        Block.Paragraph({
          text: 'Check the first one against the rule. A robot in $B$ contributes nothing to $\\hat a$. With two neighbours it needs both of them in $A$ for $\\hat\\alpha = 2/3$ to clear the threshold, and that happens with probability $\\alpha^2$. The leading factor $(1-\\alpha)$ is the probability that the robot was in $B$ to begin with. The second expression is the symmetric case [^s10].',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'What the factor $(1-\\alpha)$ is doing there',
          text: 'The deck calls $P_{B\\to A}$ the "probability to switch from B to A", which sounds conditional. Read conditionally, a $B$ robot with two neighbours and a threshold of one half switches with probability $\\alpha^2$, not $(1-\\alpha)\\alpha^2$. The printed expressions are joint probabilities: the robot is in $B$ **and** its neighbourhood is all $A$. The distinction matters because the next equation divides by $N$, converting one switched robot into a change of $1/N$ in the fraction. Under the joint reading the arithmetic is consistent, while the conditional reading double-counts the factor. Follow the arithmetic, and read $P$ as "a randomly chosen robot is in the source state and switches".',
        }),
        Block.Figure({
          figureId: 'cr10-combinatorics',
          description:
            'The two switch probabilities against the global fraction, for neighbourhoods of different size, at a fixed threshold.',
          caption:
            '**Figure 3 · The lecture’s two curves, and their family.** At $m = 2$ and $\\theta = 0.5$ the curves are exactly $(1-\\alpha)\\alpha^2$ and $\\alpha(1-\\alpha)^2$, peaking at $4/27 \\approx 0.148$ when $\\alpha = 2/3$ and $1/3$ respectively. Larger neighbourhoods sharpen the same rule: the curves narrow toward the threshold. That narrowing is the sampling argument in another form [^s11].',
          band: 'page',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The expected change in the swarm fraction over one step is the difference between the two flows, scaled by how much one robot is worth:',
        }),
        Block.Math({
          tex: '\\frac{\\Delta\\alpha}{\\Delta t} = \\frac{1}{N}\\Big((1-\\alpha)\\alpha^2\\Big) - \\frac{1}{N}\\Big(\\alpha(1-\\alpha)^2\\Big)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The lecture describes $1/N$ as the assumed switching rate of one robot per time step [^s13]. Factor the difference and a simple expression appears:',
        }),
        Block.Math({
          tex: '\\Delta\\alpha = \\frac{1}{N}\\,\\alpha(1-\\alpha)(2\\alpha - 1)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The cubic has three zeros: $\\alpha = 0$, $\\alpha = 1/2$, and $\\alpha = 1$. The outer two are stable, and the middle one is not. Below one half the drift is negative and the swarm empties into $B$. Above one half the drift is positive and the swarm empties into $A$. The robots do not pursue consensus as a goal. It is the only place the dynamics can come to rest.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'The plotted curve is twice as steep as its own equation',
          text: 'Slide 13 draws Eq. (3) for $\\Delta t = 1$ and $N = 10$, and the drawn curve peaks just under $0.02$ in magnitude. Eq. (3) peaks at $|g(\\alpha)|/10$ with $g(\\alpha) = \\alpha(1-\\alpha)(2\\alpha-1)$. Its extremum is $|g| \\approx 0.0962$ at $\\alpha \\approx 0.211$, and dividing by ten gives $0.0096$. The plotted amplitude is about twice that, which is what $N = 5$ would give. The shape, the sign, and the three zeros all agree, but the vertical scale and the printed parameter do not. Treat the figure as qualitative and the equation as the model.',
        }),
      ],
    },
    {
      id: 'feedback',
      title: 'Positive feedback, and what it cannot do',
      blocks: [
        Block.Paragraph({
          text: 'The lecture asks what kind of feedback the curve shows, and answers its own question: positive feedback only [^s13]. The reading is right, and it is worth stating why. Positive feedback means deviations are reinforced. A population slightly above one half drifts further above, and a population slightly below drifts further below. The equilibrium at one half is unstable in exactly that sense.',
        }),
        Block.Paragraph({
          text: 'But positive feedback alone does not make a self-organising system, and the lecture’s checklist is the sharpest slide in the deck. Positive feedback is present. Negative feedback is absent. Initial fluctuations are present, because a finite swarm always starts somewhere off the exact half. Multiple interactions are present, because every robot samples several neighbours. The balance between exploitation and exploration is absent [^s14].',
        }),
        Block.Table({
          headers: ['Self-organisation component', 'In this model', 'Consequence'],
          rows: [
            ['Positive feedback', 'Present: join the local majority', 'Deviations grow. Consensus is reached'],
            ['Negative feedback', 'Absent', 'Nothing stops the runaway, and nothing corrects a wrong consensus'],
            ['Fluctuations', 'Present: finite sampling', 'Early noise decides which consensus wins'],
            ['Multiple interactions', 'Present: every neighbour counts', 'The rule is genuinely collective'],
            ['Exploitation / exploration balance', 'Absent', 'The swarm cannot reconsider once it has decided'],
          ],
          caption:
            'Table 1 · The lecture’s checklist applied to the majority rule. The final column is this reader’s reading of what each present or missing component provides [^s14].',
          band: 'page',
        }),
        Block.Paragraph({
          text: 'That last row is the design question the lecture leaves open: how would you add exploration? The obvious answers all cost something. A small probability of switching against the local majority adds noise that can never fully settle. That is exploration with a permanent price. A time-varying threshold lets the swarm reopen a decision it has already made, at the cost of stability. Neither is free, and the rest of the course keeps returning to that choice.',
        }),
        Block.Aside({
          text: 'The finite-swarm detail is not decorative. With $N$ robots the drift is $O(1/N)$ per step and the fluctuations are $O(1/\\sqrt{N})$. A larger swarm therefore both moves more slowly and fluctuates less. That ratio explains why consensus times grow with swarm size. It also explains why the same rule settles quickly at twenty robots but can take a very long time at a thousand.',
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
            'Starting from $P_{B\\to A} = (1-\\alpha)\\alpha^2$ and $P_{A\\to B} = \\alpha(1-\\alpha)^2$, derive the factorised form of $\\Delta\\alpha$ and find all three fixed points. Classify each as stable or unstable using the sign of the drift on either side, not by differentiating.',
            'A robot has four neighbours and the true fraction is $\\alpha = 0.5$. What is the probability that its sampled $\\hat\\alpha$ is strictly above the threshold? Compare that with the probability that it is exactly at the threshold. Explain why the second case matters for a robot that only switches on strict inequality.',
            'The deck says the model has positive feedback only. Add the smallest modification you can think of that introduces negative feedback, write down how $\\Delta\\alpha$ changes, and say what new equilibrium it creates.',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec10',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Collective Robotics — Part 2: Short Journey Through Nearly Everything',
      venue: 'VGU lecture deck, Elective 2',
    },
  ],
  footnotes: [
    { id: 's3', text: 'Lecture 10, slide 3: the three-state controller and its guards.' },
    { id: 's4', text: 'Lecture 10, slide 4: the general transition condition T.' },
    { id: 's6', text: 'Lecture 10, slide 6: sensing radius r and the neighbourhood $\\mathcal{N}$.' },
    { id: 's7', text: 'Lecture 10, slide 7: $\\hat a$, $\\hat b$, $|\\mathcal{N}|+1$, and the printed fraction line.' },
    { id: 's8', text: 'Lecture 10, slide 8: majority rule with threshold 0.5.' },
    { id: 's9', text: 'Lecture 10, slide 9: local sampling, $\\alpha \\ne \\hat\\alpha$, the well-mixed assumption, micro–macro.' },
    { id: 's10', text: 'Lecture 10, slide 10: combinatorics for $|\\mathcal{N}| = 2$, equations (1) and (2).' },
    { id: 's11', text: 'Lecture 10, slide 11: the two probability curves.' },
    { id: 's12', text: 'Lecture 10, slide 12: expected change per time step, equation (3).' },
    { id: 's13', text: 'Lecture 10, slide 13: the plotted dynamics, $\\Delta t = 1$, $N = 10$, positive feedback only.' },
    { id: 's14', text: 'Lecture 10, slide 14: the self-organisation checklist and the exploration question.' },
  ],
}
