import { Block, type Article } from './types'

export const amrMonteCarlo: Article = {
  slug: '08-amr-monte-carlo-localisation',
  title: 'AMR · 08 Monte Carlo Localisation',
  subtitle:
    'One Gaussian is a single guess. A particle filter carries a thousand guesses, moves them through the motion model, and lets the measurement decide which guesses survive.',
  abstract:
    'Monte Carlo localisation replaces the Gaussian of the Kalman filter with weighted samples. The belief can be multimodal, skewed, or shaped like a corridor with four doors. This reader follows the lecture through three steps of the filter, the corridor example, and the two motion models that generate the samples. It also works through the arithmetic that the slides leave implicit. It explains why error falls as one over the square root of N. The reader then covers what effective sample size measures and how the AMCL KLD bound sets the count.',
  published: 'Dec 14, 2026',
  readMinutes: 14,
  badge: 'AMR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'amr08-particle-cloud',
    description:
      'A two-dimensional cloud of weighted particle hypotheses. The count slider changes the sampling resolution, and the spread slider changes the uncertainty. The three frames show the cloud change from a broad post-motion belief to a contracted post-measurement belief.',
    caption:
      '**Figure 1 · A belief made of samples.** Each dot is a full pose, not a cell in a grid. A broad cloud can hold several door hypotheses at once. A single Gaussian cannot. Resampling then concentrates the particles where the measurement likelihood is high [^s20], [^s24].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows AMR · 07. The same Bayes filter, with the Gaussian replaced by samples.',
  sections: [
    {
      id: 'hypotheses',
      title: 'A thousand guesses, one robot',
      blocks: [
        Block.Paragraph({
          text: 'A robot wakes in a hotel corridor with a map and a lidar but no idea which floor it is on. The corridor has forty doors, and the first scan sees one. A Kalman filter must commit to a single Gaussian. If the Gaussian is centred wrong, it is confidently wrong. A particle filter places a thousand guesses along the corridor and lets the measurement decide which survive. That is Monte Carlo localisation [^s23].',
        }),
        Block.Paragraph({
          text: 'The pose estimate is a belief, because motion and sensing are noisy [^s12]. The representation is a set of weighted hypotheses. Particle $i$ carries a pose $x_t^i$ and a weight $w_t^i$, and together they approximate the belief [^s20].',
        }),
        Block.Math({
          tex: '\\mathrm{bel}(x_t) \\approx \\sum_{i=1}^{N} w_t^i\\, \\delta\\left(x_t - x_t^i\\right), \\qquad \\sum_i w_t^i = 1',
          display: true,
        }),
        Block.Aside({
          text: 'The particle count sets resolution. It does not guarantee accuracy. A thousand particles in a forty-metre corridor average four centimetres apart, but the spacing depends on where resampling put them.',
        }),
        Block.Paragraph({
          text: 'The Dirac deltas look like a discretisation, but they do not form a grid. Each particle is a full pose, and two particles can sit centimetres apart without sharing a cell. The error is statistical. More particles help when the truth lies between them. They only approximate a biased motion model more precisely.',
        }),
        Block.Paragraph({
          text: 'When the pose is completely unknown, the filter draws the first set uniformly over free space [^s23]. That is honest and expensive: a uniform cloud needs many particles before any falls near the truth.',
        }),
      ],
    },
    {
      id: 'steps',
      title: 'Sample, weight, resample',
      blocks: [
        Block.Paragraph({
          text: 'One iteration has three operations on the same set [^s21]. Motion samples a new pose for each particle from the motion model. Measurement reweights each particle by the likelihood of the observation at that pose. Resampling draws a new set with replacement, proportional to the weights.',
        }),
        Block.Math({
          tex: 'x_t^i \\sim p\\left(x_t \\mid x_{t-1}^i, u_t\\right), \\qquad w_t^i \\propto p\\left(z_t \\mid x_t^i, M\\right), \\qquad \\text{resample} \\propto w_t^i',
          display: true,
        }),
        Block.Paragraph({
          text: 'The first expression is where odometry enters. The second is where the map enters, because the likelihood depends on pose and map, not history. The third is where the filter chooses. Importance sampling duplicates the particles that explain the measurement and drops the others. After resampling, all weights are equal.',
        }),
        Block.Aside({
          text: 'Two runs of the same log disagree in the last digits because resampling draws random numbers. Fix the seed while debugging a motion model. Do not fix it when measuring robustness.',
        }),
        Block.Paragraph({
          text: 'Resampling is stochastic, and it discards particles. If the true pose has no particle nearby, no weight can save it. Resampling reduces the chance of ever finding that pose. The diagnostic is effective sample size, $\\mathrm{ESS} = 1/\\sum_i (w_t^i)^2$. It is $N$ when weights are uniform and 1 when one particle holds all the weight. Many filters resample below $N/2$.',
        }),
      ],
    },
    {
      id: 'corridor',
      title: 'The corridor, panel by panel',
      blocks: [
        Block.Paragraph({
          text: 'The corridor from the lecture is the example to keep [^s24]. Particles are ticks, and the belief is their density. Panel a is the broad belief after motion. Panel b adds the sensor model $p(z \\mid x)$, which peaks at the doors, and weighting multiplies the cloud by that curve. Panel c resamples, so clusters form at the plausible doors. Panel d applies another measurement, and panel e is one narrow cluster.',
        }),
        Block.Figure({
          figureId: 'amr08-corridor',
          description:
            'A one-dimensional corridor with four doors. Particles are binned as a histogram along the corridor, and the red likelihood curve peaks 2.1 m before each door. The three frames show the broad belief after motion, the reweighted belief, and the resampled cluster.',
          caption:
            '**Figure 2 · The corridor, three steps at a time.** The bars are particles binned along the corridor. The red curve is the likelihood of the measured door range. Motion leaves a broad cloud, weighting raises the bins near 9.9 m, and resampling collapses the rest. The other door offsets lose because the prior already disfavoured them [^s24], [^s29].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The operations have different geometry. Motion is a blur: it shifts and spreads the particles, and can turn one cluster into several. Measurement is a multiplication: it changes weights, not positions, and can remove a cluster without creating one. Resampling is a projection: weights become multiplicity, and the filter loses unlikely particles.',
        }),
        Block.Paragraph({
          text: 'To act, the robot needs a pose rather than a cloud. The weighted mean is the usual summary, and the weighted covariance is the error bar [^s29].',
        }),
        Block.Math({
          tex: '\\hat{x}_t = \\sum_i w_t^i x_t^i, \\qquad \\hat{\\Sigma}_t = \\sum_i w_t^i\\left(x_t^i - \\hat{x}_t\\right)\\left(x_t^i - \\hat{x}_t\\right)^{\\top}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The mean loses information when the belief is multimodal: the average of two door hypotheses can fall on the wall between them. A histogram or kernel density estimate keeps the shape [^s29].',
        }),
      ],
    },
    {
      id: 'motion',
      title: 'Where new particles come from',
      blocks: [
        Block.Paragraph({
          text: 'A particle filter needs a motion model that it can sample, not only evaluate. The deck presents two models for planar motion [^s38], [^s41]. The velocity model integrates a noisy command, $v = \\hat{v} + \\varepsilon_v$ and $\\omega = \\hat{\\omega} + \\varepsilon_\\omega$, over one tick:',
        }),
        Block.Math({
          tex: '\\begin{aligned} x\' &= x - \\frac{v}{\\omega}\\sin\\theta + \\frac{v}{\\omega}\\sin\\left(\\theta + \\omega\\Delta t\\right),\\\\ y\' &= y + \\frac{v}{\\omega}\\cos\\theta - \\frac{v}{\\omega}\\cos\\left(\\theta + \\omega\\Delta t\\right),\\\\ \\theta\' &= \\theta + \\omega\\Delta t. \\end{aligned}',
          display: true,
        }),
        Block.Paragraph({
          text: 'When $\\omega \\ne 0$, the robot follows a circle of radius $|v/\\omega|$. When $\\omega = 0$, the limit is a straight line. Noise on $v$ changes the arc length, and noise on $\\omega$ changes the curvature. Together they fan the particles along a curved wedge. A robot commanded straight but pulling to one side spreads its particles laterally.',
        }),
        Block.Paragraph({
          text: 'The odometry model starts from measured motion. Given a previous pose and a new odometry pose, the displacement decomposes into turn, drive, turn [^s41]:',
        }),
        Block.Math({
          tex: '\\delta_{\\mathrm{rot1}} = \\operatorname{atan2}\\left(y\' - y,\\; x\' - x\\right) - \\theta, \\quad \\delta_{\\mathrm{trans}} = \\sqrt{\\left(x\' - x\\right)^2 + \\left(y\' - y\\right)^2}, \\quad \\delta_{\\mathrm{rot2}} = \\theta\' - \\theta - \\delta_{\\mathrm{rot1}}',
          display: true,
        }),
        Block.Math({
          tex: '\\hat{\\delta}_{\\mathrm{rot1}} = \\delta_{\\mathrm{rot1}} + \\varepsilon_{\\alpha_1}, \\qquad \\hat{\\delta}_{\\mathrm{trans}} = \\delta_{\\mathrm{trans}} + \\varepsilon_{\\alpha_3}, \\qquad \\hat{\\delta}_{\\mathrm{rot2}} = \\delta_{\\mathrm{rot2}} + \\varepsilon_{\\alpha_4}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The filter adds noise to each component before it recomposes the pose. The noise is not isotropic: a long drive accumulates translational error, and a turn in place accumulates angular error. The odometry model usually fits better because it uses the wheel measurements the robot made, not the velocities a controller asked for. It cannot see slip. It can only model slip.',
        }),
        Block.Paragraph({
          text: 'The noise parameters are specific to each robot: collect motion data, evaluate the likelihood, and fit by maximum likelihood [^s41]. Wrong parameters make the filter ignore the sensor or chase noise. Neither failure looks like a parameter problem from outside.',
        }),
      ],
    },
    {
      id: 'deprivation',
      title: 'When the cloud dies',
      blocks: [
        Block.Paragraph({
          text: 'The particle filter can represent several hypotheses, and it can lose the right one. If no particle survives near the true pose, resampling makes the problem worse, because it only copies survivors. The deck calls this particle deprivation and pairs it with the kidnapped robot problem [^s30]. The remedy is to inject random particles during resampling, drawn uniformly over free space.',
        }),
        Block.Paragraph({
          text: 'Continuous injection costs accuracy: every random particle dilutes a good estimate. A better strategy ties injection to the measurement likelihood. When the average likelihood of the particles falls, the filter is probably wrong, so it injects more particles. When the likelihood is healthy, it injects few [^s30].',
        }),
        Block.Paragraph({
          text: 'AMCL, the ROS localisation package, makes a different part adaptive. A fixed count is wasteful after convergence and insufficient during global localisation. AMCL uses KLD sampling. Overlay a grid, count occupied cells $k$, and choose the smallest $N$ that keeps the error below a bound with probability $1 - \\delta$ [^s31].',
        }),
        Block.Math({
          tex: 'N = \\frac{k-1}{2\\varepsilon}\\left(1 - \\frac{2}{9(k-1)} + \\sqrt{\\frac{2}{9(k-1)}}\\, z_{1-\\delta}\\right)^{3}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The formula states a simple rule. $N$ grows with $k$, the number of distinct hypotheses, and shrinks as the allowed error $\\varepsilon$ grows. After convergence, a few hundred particles suffice. When the robot is lost, the filter uses thousands of particles. Runtime follows uncertainty.',
        }),
        Block.Figure({
          figureId: 'amr08-error-particles',
          description:
            'Position error against particle count on a logarithmic axis, for a one-dimensional corridor and a two-dimensional hall. Both curves fall as one over the square root of N and flatten at a floor set by the sensor-noise slider.',
          caption:
            '**Figure 3 · Particles buy accuracy until the sensor sets the floor.** Both curves fall as $1/\\sqrt{N}$ on the log axis, then flatten at a floor proportional to the sensor noise. A two-dimensional hall needs roughly seven times as many particles as a one-dimensional corridor for the same sampling error. Past the floor, neither needs more particles [^s31].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Two caveats remain. A walking person produces measurements that no static map explains, so the weights suffer. The map itself must be right. Mapping is the next lecture.',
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
            'A filter has $N = 500$ particles and normalized weights. After a measurement the largest weight is 0.4 and the remaining mass is spread evenly. Compute the effective sample size. Would you resample at the threshold $N/2$, and what would the new set look like?',
            'A robot drives with $v = 0.5$ m/s and $\\omega = 0.1$ rad/s for 4 s. What radius does it trace, and how far does its heading turn? Then set $\\omega = 0$ and explain why the velocity-model equations need a limit rather than a division by zero.',
            'A filter recovers a kidnapped robot by injecting random particles. Explain why uniform injection is a valid recovery strategy but a poor steady-state strategy. Propose a rule that ties the injection rate to a quantity the filter already computes.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's12', text: 'Lecture 08, slide 12: pose uncertainty and the belief.' },
    { id: 's20', text: 'Lecture 08, slide 20: particles as weighted hypotheses and the belief approximation.' },
    { id: 's21', text: 'Lecture 08, slide 21: the motion update, measurement update, and importance resampling.' },
    { id: 's23', text: 'Lecture 08, slide 23: the definition of Monte Carlo localisation and the uniform initial set.' },
    { id: 's24', text: 'Lecture 08, slide 24: the corridor with doors, panels a to e.' },
    { id: 's29', text: 'Lecture 08, slide 29: extracting a state by weighted mean, variance, histogram, or kernel density.' },
    { id: 's30', text: 'Lecture 08, slide 30: particle deprivation, random particles, and adaptive injection.' },
    { id: 's31', text: 'Lecture 08, slide 31: AMCL and KLD sampling.' },
    { id: 's38', text: 'Lecture 08, slide 38: the velocity motion model with noise.' },
    { id: 's41', text: 'Lecture 08, slides 40 to 43: the odometry motion model and its noise parameters.' },
  ],
  bibtex: '',
}
