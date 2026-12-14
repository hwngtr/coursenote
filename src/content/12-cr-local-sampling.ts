import { Block, type Article } from './types'

export const crLocalSampling: Article = {
  slug: '12-cr-local-sampling',
  title: 'CR · 12 Local Sampling',
  subtitle:
    'A robot inside a crowd has no map, no census, and no way to ask. Local sampling is the bet that its neighbours are a fair sample of the whole. 1936 shows how that bet fails.',
  abstract:
    'Lecture 12 is about the gap between what a robot can measure and what it needs to know. It starts with the swarm’s alternatives to global perception: stigmergy and neighbourhood checks. It then borrows three instruments from statistics: Buffon’s needle, the binomial confidence interval, and the Literary Digest disaster. This reader derives the crossing probability and checks the deck’s 14-in-25 sample against its own interval. It also reconstructs the area estimator the ants use from two passes over a candidate nest.',
  published: 'Dec 14, 2026',
  readMinutes: 15,
  badge: 'CR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'cr12-buffon',
    description:
      'Needles dropped on ruled parallel lines, with sliders for needle length and line spacing. Crossing needles are drawn solid. The empirical count and the theoretical probability are shown together.',
    caption:
      '**Figure 1 · A needle as a ruler.** The crossing probability is $2b/(\\pi s)$ while the needle is no longer than the spacing. Drag the two sliders and watch the sample count wander around the theoretical value. Hover a needle to read its angle. The deck’s own ratio is the middle frame [^s18].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows CR · 11. The catalogue becomes a measurement problem.',
  sections: [
    {
      id: 'inside',
      title: 'The view from inside the swarm',
      blocks: [
        Block.Paragraph({
          text: 'The problem is stated on slide 3 as a mismatch: it would help to know the global picture, but a robot has only local perceptions. The standard robotics answers buy the picture with infrastructure. SLAM builds a map on the fly. RoboCup fuses every robot’s estimate of the ball into one global estimate, and both assume a shared frame [^s5]. A swarm can assume neither.',
        }),
        Block.Paragraph({
          text: 'The swarm alternatives are stigmergy and local sampling. Stigmergy follows a trail without knowing where it goes. Local sampling checks the neighbours and treats them as a credible sample of the global picture [^s6]. Humans do the same thing: pedestrians form trails, voters answer surveys, and shoppers answer market research.',
        }),
        Block.Paragraph({
          text: 'The vocabulary names the situation. A sample is nonprobability when some members of the population have no chance of selection. It is accidental when the selected elements are simply close at hand. It is representative when the subpopulation has the same relevant properties as the whole [^s10]. A robot’s neighbourhood is accidental by construction, and it is representative only if the swarm is well mixed.',
        }),
        Block.Aside({
          text: '"Accidental" has a technical meaning. It does not mean random. It means selected by proximity, which is a clustering process. A robot at the edge of a dense group samples the edge by accident.',
        }),
      ],
    },
    {
      id: 'digest',
      title: 'The Literary Digest disaster',
      blocks: [
        Block.Paragraph({
          text: 'In 1936 the Literary Digest polled ten million people by mail and telephone. It received 2.4 million replies and predicted 60 per cent for Alf Landon and 370 of 531 electors [^s12]. Roosevelt won 60 per cent of the vote. Landon carried Vermont and Maine, eight electors. The sample was enormous, and the forecast was wrong by a margin no sampling error could explain.',
        }),
        Block.Paragraph({
          text: 'The magazine built its list from car registrations, telephone directories, and its own subscribers. In 1936 those lists over-represented well-off households, which leaned Republican. Respondents were self-selected, and the voters who felt strongly enough to reply were disproportionately anti-Roosevelt. The population with a chance of selection was not the population that voted.',
        }),
        Block.Paragraph({
          text: 'The robot version is worse: it cannot even choose its sample frame. Its neighbours are the robots that happen to be within radio range, and that set is correlated with its own state. Slide 13 lists three difficulties. The robot may sit inside a non-representative cluster. Its neighbourhood may be correlated with its own state. The swarm may be too sparse for the sample to be large enough to mean anything.',
        }),
        Block.Figure({
          figureId: 'cr12-poll',
          description:
            'Two bars comparing the Literary Digest and Gallup polls of 1936, switchable between the error in the winner’s share and the number of replies.',
          caption:
            '**Figure 2 · Reach is not representativeness.** The Literary Digest had forty-eight times the replies and missed by 4.6 times as much. The reach view makes the sample sizes look decisive. The error view shows they were not [^s12].',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'buffon',
      title: 'A needle as a measuring instrument',
      blocks: [
        Block.Paragraph({
          text: 'Buffon’s needle is the lecture’s low-tech instrument. Drop a needle of length $b$ onto a plane ruled with parallel lines $s$ apart, with $b$ at most $s$. The probability that it crosses a line is [^s18]',
        }),
        Block.Math({
          tex: 'P = \\frac{2b}{\\pi s}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The derivation is short. The needle’s angle $\\theta$ is uniform on $[0,\\pi)$. Its vertical projection is $b|\\sin\\theta|$, and it crosses a line when its centre falls within half that projection of one. Averaging over the angle gives $(2/\\pi)\\int_0^{\\pi/2} (b\\sin\\theta)/s\\,d\\theta = 2b/(\\pi s)$. The result is a ratio: a count of crossings estimates $b/s$, and if $b$ is known it estimates $s$ or $\\pi$.',
        }),
        Block.Paragraph({
          text: 'The deck’s sample is 14 crossings in 25 drops, an estimate of 0.56. The theoretical value for its needle is 0.446 [^s19]. Fourteen instead of eleven is not a contradiction. It is what a binomial with $n = 25$ does. The next section puts a number on that sentence.',
        }),
      ],
    },
    {
      id: 'error',
      title: 'What twenty-five drops buy',
      blocks: [
        Block.Paragraph({
          text: 'The binomial proportion interval is the standard error times the normal percentile:',
        }),
        Block.Math({
          tex: '\\hat{p} \\pm 1.96\\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}',
          display: true,
        }),
        Block.Paragraph({
          text: 'At $\\hat{p} = 0.56$ and $n = 25$ the half-width is 0.195. The interval runs from 0.365 to 0.755 and contains 0.446 comfortably [^s20]. The deck’s 14/25 is unusual, but it is not evidence against Buffon.',
        }),
        Block.Figure({
          figureId: 'cr12-interval',
          description:
            'The 95% binomial half-width against the number of trials, with a marker at the selected n. Sliders control the observed proportion and the trial count.',
          caption:
            '**Figure 3 · Precision grows as the square root of effort.** Quadrupling the trials halves the interval. The curve is steep where samples are cheap and flat where they are not. That is why the first decimal is affordable and the last is not [^s20].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The width shrinks as $1/\\sqrt{n}$, which is the sentence to remember. To halve the interval you need four times the drops. To shrink it by ten you need a hundred times.',
        }),
        Block.Paragraph({
          text: 'Precision is not accuracy. The Literary Digest had 2.4 million replies, which makes the sampling interval around its estimate tiny. It was still wrong by more than twenty points. A large $n$ averages the noise, not the bias. For a swarm, the relevant $n$ is the number of neighbours, not the number of robots. The relevant bias is the correlation between a robot’s position and its state.',
        }),
      ],
    },
    {
      id: 'ants',
      title: 'Ants measure a room',
      blocks: [
        Block.Paragraph({
          text: 'The ants do something like instrumentation. When the old nest is destroyed, scouts explore for crevices of the right size. A scout visits a candidate site twice. On the first visit it lays a pheromone trail. On the second visit it does not lay a trail. The first trail is one set of lines, the second trajectory is another, and the number of intersections between them estimates the area [^s22].',
        }),
        Block.Paragraph({
          text: 'The estimator uses the same geometry as Buffon’s needle. A random segment of length $b$ crossing a line network with total length $L$ in area $A$ has expected intersections $(2/\\pi)bL/A$. Two passes with lengths $L_1$ and $L_2$ therefore give $n \\approx (2/\\pi)L_1L_2/A$, so',
        }),
        Block.Math({
          tex: 'A \\approx \\frac{2}{\\pi}\\,\\frac{L_1 L_2}{n}',
          display: true,
        }),
        Block.Paragraph({
          text: 'This is this reader’s reconstruction of the formula the slide leaves implicit, not a printed equation. The important part is the scaling: the estimate needs path lengths and a count, not a ruler, a map, or a camera. A robot with wheel odometry and a pheromone dispenser has both ingredients.',
        }),
        Block.Paragraph({
          text: 'The behavioural result is the check. Colonies chose a standard nest over one at 5/8 of its area, fifteen times out of fifteen [^s26]. The mechanism is cheap, flexible, and needs no special sensor. The ants do not measure in an engineer’s units.',
        }),
      ],
    },
    {
      id: 'bias',
      title: 'When the sample agrees with itself',
      blocks: [
        Block.Paragraph({
          text: 'The locust example is the clean failure case. Locusts in a moving band cluster with neighbours in the same state. A left-going locust therefore sees more left-goers than the swarm actually contains, and a right-going locust sees more right-goers [^s28]. The sample is not merely noisy. It is biased in a direction that depends on the observer’s own state.',
        }),
        Block.Paragraph({
          text: 'A one-parameter model makes the size of the error explicit. Let $p$ be the global fraction of left-goers, and let $\\beta$ be the excess same-state fraction in a typical neighbourhood. Then a left-going robot’s expected sample is',
        }),
        Block.Math({
          tex: 'E[\\hat{p} \\mid \\text{left}] = p + \\beta(1-p)',
          display: true,
        }),
        Block.Paragraph({
          text: 'The bias is largest when the observer’s own state is rare, and vanishes when the whole swarm shares it. Binomial noise does the opposite: its variance peaks at an even split. The two effects cannot be separated from one sample, because more neighbours shrink the noise and leave the bias untouched.',
        }),
        Block.Aside({
          text: 'This is why "just sample more neighbours" is not a fix. The bias is a property of the sampling frame, not of the sample size. A robot that doubles its radius in a clustered swarm gets a more precise estimate of the wrong quantity.',
        }),
        Block.Paragraph({
          text: 'Correcting the bias needs a model of the clustering, and the model has to come from outside the sample. The lecture’s proposal does exactly that: incorporate a model and correct the local fraction before acting on it [^s28]. The catch is that the correction is only as good as the model. The global state that would validate the model is the thing the robot cannot see.',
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
            'A needle of length 0.7 is dropped on lines spaced 1.0 apart. What is the crossing probability, and what does a run of 14 crossings in 25 drops say about the model? Answer with an interval, not a verdict.',
            'A poll of 2.4 million self-selected respondents and a poll of 50,000 quota-sampled respondents disagree. Which has the smaller binomial interval, and which is more likely to be close to the truth? Explain the difference in one sentence.',
            'A robot estimates a room’s area with two passes of lengths $L_1$ and $L_2$ and counts $n$ intersections. If its odometry under-reports both lengths by 10 per cent, what happens to the area estimate? Is that a bias problem or a variance problem?',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec12',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Collective Robotics — Part 4: Local Sampling',
      venue: 'VGU lecture deck, Elective 2',
    },
  ],
  footnotes: [
    { id: 's5', text: 'Lecture 12, slide 5: SLAM and multi-robot sensor fusion as global solutions.' },
    { id: 's6', text: 'Lecture 12, slide 6: stigmergy and checking the neighbours.' },
    { id: 's10', text: 'Lecture 12, slide 10: nonprobability, cluster, accidental, and representative sampling.' },
    { id: 's12', text: 'Lecture 12, slides 11–12: the Literary Digest poll and the election result.' },
    { id: 's18', text: 'Lecture 12, slide 18: Buffon’s needle and the crossing probability.' },
    { id: 's19', text: 'Lecture 12, slide 19: the 14-in-25 sample and its estimated probability.' },
    { id: 's20', text: 'Lecture 12, slide 20: the binomial proportion confidence interval.' },
    { id: 's22', text: 'Lecture 12, slide 22: the two-visit pheromone method for estimating area.' },
    { id: 's26', text: 'Lecture 12, slide 26: the standard-versus-5/8 nest choice experiment.' },
    { id: 's28', text: 'Lecture 12, slides 27–29: locust clustering, systematic bias, and model-based correction.' },
  ],
}
