import { Block, type Article } from './types'

export const crDecisions: Article = {
  slug: '14-cr-collective-decisions',
  title: 'CR · 14 Collective Decisions',
  subtitle:
    'A swarm has no ballot box. It decides by sampling a neighbour, waiting at a warm spot, or copying a local majority. The honest model of that process is an urn full of marbles, not a parliament.',
  abstract:
    'Lecture 14 turns a population fraction into a choice between two options. It starts with the vocabulary of decision theory: utility, expected utility, and the maxmin, maxmax and regret criteria. Then it asks what changes when the decider is a group. Majority voting can cycle, groupthink can suppress the evidence, and animals manage without either by using quorums and local imitation. The analytical core is a family of urn models. The family includes Ehrenfest\'s negative feedback, Eigen\'s absorbing reinforcement, and a swarm model that mixes the two with a sine-shaped probability. This reader keeps the derivations and separates the model\'s qualitative claim from the constants a reader would have to fit. It ends with the feedback profile that makes a swarm stay undecided without falling apart.',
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
    figureId: 'cr14-urn',
    description:
      'An urn of A and B marbles with a draw and a replacement step. A radio switches between the Ehrenfest, Eigen and swarm rules. The adjacent panel plots the probability of positive feedback against the fraction in A.',
    caption:
      '**Figure 1 · The same urn, three replacement rules.** Ehrenfest returns the opposite colour, so the mix is pulled toward one half. Eigen keeps the drawn colour and converts another marble, so the ends become absorbing. The swarm rule chooses between them with probability $P_{\\mathrm{FB}}(s) = k\\sin(\\pi s)$. It reinforces in the middle and corrects at the edges [^s46] [^s57].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · Part 6 of the CR deck. From the population equation of CR · 10 to a choice between two options.',
  sections: [
    {
      id: 'uncertainty',
      title: 'A decision is a bet on a state',
      blocks: [
        Block.Paragraph({
          text: 'To decide is to pick one action from several. The picking process is decision making, and a decision is optimal when no other available action would do better [^s3]. A robot at a fork does not know whether the left branch is open. Its actions are "go left" and "go right", its states are "open" and "blocked", and its utility depends on both. The lecture writes utility as $U_{ij}$. Rows are actions, and columns are states [^s7].',
        }),
        Block.Paragraph({
          text: 'Under certainty the matrix reduces to one column: pick the largest entry. Under uncertainty the robot needs a probability over states and a rule for combining it with utilities. The standard rule is maximum expected utility:',
        }),
        Block.Math({
          tex: '\\mathrm{EU}(a_i) = \\sum_j P(s_j)\\,U_{ij}, \\qquad a^\\star = \\arg\\max_i \\mathrm{EU}(a_i)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The expected value is an average, not a guarantee. A robot can choose correctly and still lose. On a swarm each robot bets locally, and the group aggregates bets from different samples. If the state is a warm spot, the decision is the pattern of actions, not the average belief.',
        }),
      ],
    },
    {
      id: 'strategies',
      title: 'Maxmin, maxmax, and the price of optimism',
      blocks: [
        Block.Paragraph({
          text: 'The lecture\'s example is a two-by-two matrix. Action A1 pays 0 in state S1 and 100 in S2. A2 pays 1 in both states. Nothing else is known about the states [^s10].',
        }),
        Block.Paragraph({
          text: 'Maxmin takes each action\'s worst case and picks the best floor: $\\max_i \\min_j U_{ij}$. A1\'s floor is 0 and A2\'s is 1, so maxmin chooses A2. Maxmax takes the best case and picks the best ceiling: $\\max_i \\max_j U_{ij}$. A1 reaches 100 and A2 reaches 1, so maxmax chooses A1. Regret prices the missed opportunity: $R_{ij} = \\max_k U_{kj} - U_{ij}$. The rule then minimizes the worst regret:',
        }),
        Block.Math({
          tex: 'R = \\begin{bmatrix} 1 & 0 \\\\ 0 & 99 \\end{bmatrix}, \\qquad \\min_i \\max_j R_{ij} = 1',
          display: true,
        }),
        Block.Paragraph({
          text: 'So the regret rule also chooses A1 [^s10]. All three are rational, and they differ in what they pay for upside or safety. Maxmin chooses a floor. Maxmax chooses the 100 and accepts the 0. Regret chooses the smallest complaint. On a swarm the rule is a temperament: cheap robots can afford maxmax.',
        }),
        Block.Aside({
          text: 'Expected utility is the fourth rule, and it needs a probability the robot rarely has. Maxmin and maxmax are what it degenerates to when the only probabilities are 0 and 1.',
        }),
        Block.Figure({
          figureId: 'cr14-choice-bars',
          description:
            'Six bars: the worst case, best case and expected payoff of each action. A probability slider moves only the expected pair.',
          caption:
            '**Figure 2 · The same matrix under three temperaments.** Maxmin reads the left edge of each action. Maxmax reads the right edge. Expected utility reads a weighted middle. The probability slider moves only the expected bars, which is why a criterion and a forecast are different objects [^s10].',
          band: 'outset',
          radiusOntology: 'tile',
        }),
      ],
    },
    {
      id: 'group',
      title: 'When the group decides',
      blocks: [
        Block.Paragraph({
          text: 'A group decision is a choice made by several individuals, with social influence and polarization [^s17]. The lecture separates consensus from voting. In consensus the minority goes along and may hold a veto. In voting the majority or plurality settles the choice. Consensus sounds kinder, but it has a failure mode: groupthink. Groupthink suppresses dissent for harmony, so the group decides confidently without evaluating the alternatives [^s17].',
        }),
        Block.Paragraph({
          text: 'Voting has a failure mode too, and it is mathematical. Three voters rank three candidates: a over b over c, b over c over a, c over a over b. Pairwise majority gives',
        }),
        Block.Math({
          tex: 'a \\succ b, \\qquad b \\succ c, \\qquad c \\succ a',
          display: true,
        }),
        Block.Paragraph({
          text: 'So the majority is cyclic and no candidate beats every other, though every voter is consistent. This is the Condorcet paradox [^s21]. Arrow\'s theorem generalizes it. Above two alternatives, no ranked system meets every democratic condition at once [^s21]. Social choice studies what survives. The swarm case is harsher. There is no ballot, no counter, and each robot sees a handful of neighbours.',
        }),
        Block.Paragraph({
          text: 'The swarm\'s substitute for a vote is local giving-in. A robot does not count the whole group. It compares itself with a few neighbours and abandons its own option when the local evidence is strong enough. The concession is cheap and reversible, and it propagates through the same neighbourhoods. Clusters of agreement grow without a global counter [^s27].',
        }),
      ],
    },
    {
      id: 'animals',
      title: 'Quorums, scouts, and locusts',
      blocks: [
        Block.Paragraph({
          text: 'Biology offers existence proofs. Bacteria use quorum sensing. Each cell secretes a signalling molecule, and its concentration rises with density. Above a threshold the population commits to behaviours that pay off only when many cells act at once [^s23]. The loop is positive feedback on a chemical signal, and it is also a decision. The state is "we are enough".',
        }),
        Block.Paragraph({
          text: 'Honeybee colonies divide the labour. About five per cent scout for nest sites and dance. The other ninety-five per cent do not search, and the scouts converge on one site [^s23]. The lecture contrasts this with circular milling, where local rules lock the group into a rotation that goes nowhere [^s27]. Local rules do not guarantee global sense.',
        }),
        Block.Paragraph({
          text: 'Locusts are the cleanest case. In a ring-shaped arena, nymphs at low density march one way for two or three hours, then switch within minutes [^s38]. At high density they hold one direction for eight hours. The direction is a binary decision, and the switch is a reversal. The lecture treats a heading in $[0^\\circ, 360^\\circ)$ as the general case and the ring as a two-option restriction [^s27].',
        }),
        Block.Paragraph({
          text: 'The crystallization analogy explains why the ring does not freeze. Domains of one direction form like grains in a solid, with defects at their boundaries. In a static crystal those defects persist. In a dynamic swarm, fluctuations rearrange the domains, so a tie is eventually overcome [^s27]. The analogy names the ingredients a model needs: reinforcing interaction and noise strong enough to escape.',
        }),
      ],
    },
    {
      id: 'urn',
      title: 'The urn model',
      blocks: [
        Block.Paragraph({
          text: 'The model is minimal. It has one variable $s(t)$, the fraction favouring A, a binary choice, no bias, and a well-mixed population [^s46]. Well mixed here means no correlations from where agents sit. Every robot is equally likely to meet every other, so the state is a fraction, not a map. The picture is an urn of $N$ marbles in two colours. A draw is a meeting, and replacement is the interaction.',
        }),
        Block.Paragraph({
          text: 'Ehrenfest\'s urn draws a marble and replaces it with the other colour. Drawing A makes A rarer, so the feedback is negative and the fraction is pulled toward one half. The expected step is',
        }),
        Block.Math({
          tex: 's_{t+1} = s_t + \\frac{1-2s_t}{N}',
          display: true,
        }),
        Block.Paragraph({
          text: 'Eigen\'s urn keeps the drawn marble and converts a marble of the other colour to the drawn colour. The deck calls this positive feedback [^s57]. The expected change is zero, which is easy to misread. Drawing A converts a B with probability $s(1-s)$, and drawing B converts an A with the same probability, so the directions cancel. The boundary is what matters. Once the urn is one colour, there is no opposite marble to convert, so the state is absorbing. A fair walk with absorbing ends chooses one. Locusts never reach an end [^s57].',
        }),
        Block.Paragraph({
          text: 'The swarm model mixes the rules. Each drawing uses Eigen\'s reinforcement with probability $P_{\\mathrm{FB}}(s)$ and Ehrenfest\'s anti-reinforcement otherwise, with',
        }),
        Block.Math({
          tex: 'P_{\\mathrm{FB}}(s) = k \\sin(\\pi s), \\qquad 0 \\le k \\le 1',
          display: true,
        }),
        Block.Figure({
          figureId: 'cr14-consensus-path',
          description:
            'Three seeded trajectories of the fraction in A over 120 drawings. Ehrenfest returns to one half, Eigen is absorbed at an end, and the swarm rule keeps moving.',
          caption:
            '**Figure 3 · Three runs, three fates.** The seeded Ehrenfest run returns to one half. The Eigen run reaches an absorbing end and stays. The swarm run keeps moving. These are single runs at $N=24$, not means, so the jaggedness is the point [^s46] [^s57].',
          band: 'outset',
          shaded: 'cool',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The sine is the design. It is near zero at the ends, so negative feedback protects them. It peaks in the middle, so a small majority is not immediately crushed. The swarm can linger near an extreme without being absorbed, and it can leave when the environment changes. The Shannon entropy of the colour fraction,',
        }),
        Block.Math({
          tex: 'H(s) = -s \\ln s - (1-s)\\ln(1-s)',
          display: true,
        }),
        Block.Paragraph({
          text: 'is the quantity the Ehrenfest model drives upward. Kac proved the monotone increase in 1947 [^s46]. The swarm model does not maximize it. A decision is not a maximum-entropy state.',
        }),
        Block.Paragraph({
          text: 'The urn lets us ask about feedback rather than marbles. Does the swarm need reinforcement in the middle? What if $k$ is small, or the feedback delayed? It is a null model, not a controller. A designer tunes its variables: reinforcement profile and noise strength.',
        }),
        Block.Aside({
          text: 'The well-mixed assumption is the model\'s biggest debt. Real robots have neighbours, walls and a sensing radius. CR · 10 made that gap quantitative. The urn ignores space. If a spatial swarm behaves like it, space is not doing the work. If it differs, the difference is what to explain.',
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
            'For $U = \\begin{bmatrix} 4 & 0 \\\\ 2 & 3 \\end{bmatrix}$, compute the maxmin, maxmax and minmax-regret choices. Change one entry so all three agree, and name the property that made them agree.',
            'The Eigen urn starts at $s=0.5$ with $N=24$. What is the probability it ends all A, and why is the expected change zero for a rule called positive feedback?',
            'With $P_{\\mathrm{FB}}(s)=0.75\\sin(\\pi s)$, explain what the sine does at $s=0.5$ and $s=0.98$. Why would a constant $P_{\\mathrm{FB}}=0.75$ fail the locusts?',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec14',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Collective Robotics, Part 6: Collective Decisions',
      venue: 'VGU lecture deck, Elective 2',
    },
    {
      key: 'ehrenfest1907',
      authors: 'Paul Ehrenfest and Tatiana Ehrenfest',
      year: '1907',
      title: 'Über zwei bekannte Einwände gegen das Boltzmannsche H-Theorem',
      venue: 'Physikalische Zeitschrift 8, 311–314',
    },
    {
      key: 'eigen1993',
      authors: 'Manfred Eigen and Ruthild Winkler',
      year: '1993',
      title: 'Laws of the Game: How the Principles of Nature Govern Chance',
      venue: 'Princeton University Press',
    },
  ],
  footnotes: [
    { id: 's3', text: 'Lecture 14, slide 3: decision, decision making, and optimal decision.' },
    { id: 's7', text: 'Lecture 14, slide 7: utility, rational choice, and maximum expected utility.' },
    { id: 's10', text: 'Lecture 14, slides 10–16: maxmin, maxmax and minmax-regret, with the worked matrix and risk matrix.' },
    { id: 's17', text: 'Lecture 14, slides 17–18: group decision making, consensus, voting, and groupthink.' },
    { id: 's21', text: 'Lecture 14, slides 20–21: the Condorcet cycle, Arrow\'s theorem, and social choice theory.' },
    { id: 's23', text: 'Lecture 14, slides 23–25: scout bees, quorum sensing, and the decentralised feedback loop.' },
    { id: 's27', text: 'Lecture 14, slides 26–33: circular milling, local communication, locally giving in, and the crystallization analogy.' },
    { id: 's38', text: 'Lecture 14, slides 38–41: the locust ring experiments and the distribution of switching times.' },
    { id: 's46', text: 'Lecture 14, slides 42–50: the binary decision model, the well-mixed assumption, the Ehrenfest urn, and Shannon entropy.' },
    { id: 's57', text: 'Lecture 14, slides 51–62: the Eigen urn, the swarm urn, and the positive-feedback probability P_FB(s).' },
  ],
  bibtex: '',
}
