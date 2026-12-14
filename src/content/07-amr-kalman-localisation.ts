import { Block, type Article } from './types'

export const amrKalman: Article = {
  slug: '07-amr-kalman-localisation',
  title: 'AMR · 07 Kalman Filter Localisation',
  subtitle:
    'A robot never measures its own pose. It carries a probability distribution, moves it with the wheels, and narrows it with every fix. The Kalman filter does both steps in closed form.',
  abstract:
    'Localisation is estimation with a map: the robot must state where it is while it moves, and every answer carries an error bar. This reader follows the lecture from the Bayes filter to the linear Kalman filter. It writes the predict and update equations in the form used by the deck and shows what the gain means in metres. It ends with the nonlinear step, where the extended filter is a local linearisation rather than a global solution.',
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
    figureId: 'amr07-gaussian-belief',
    description:
      'A one-dimensional Gaussian belief before motion, after motion, and after a range measurement. The prior is wide. Prediction shifts and widens it, and the measurement pulls it in. A slider moves the measurement, and a probe reads the posterior at any position.',
    caption:
      '**Figure 1 · One dimension of belief.** The prior is the last estimate. The predicted curve is the result of the motion model. The posterior is the product of the prediction and the sensor likelihood. The Kalman gain is the single number that decides how far the mean moves toward the measurement [^s24], [^s28].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows AMR · 06. Estimation begins: the map is given, the pose is not.',
  sections: [
    {
      id: 'pose',
      title: 'The pose you cannot measure',
      blocks: [
        Block.Paragraph({
          text: 'The case is a pallet truck in a forty-metre aisle. The wheels turn, the encoders count, and after thirty metres dead reckoning is a metre off. The wheels slipped, and the heading error became a lateral error. A lidar then sees a column whose position is in the map. The estimate jumps back. That jump is localisation [^s18].',
        }),
        Block.Paragraph({
          text: 'The map is not optional. Building the map while localising is SLAM [^s18]. What is optional is treating the estimate as a single pose. Motion and sensing are noisy, so the estimate is a belief: a distribution over poses conditioned on the controls and measurements [^s20].',
        }),
        Block.Math({
          tex: '\\mathrm{bel}(x_t) = p\\left(x_t \\mid z_{1:t}, u_{1:t}\\right)',
          display: true,
        }),
        Block.Aside({
          text: 'A pose estimate without a covariance is a guess with no error bar. The covariance helps a planner decide whether the robot fits through a doorway. It also helps the filter decide whether a measurement is worth trusting.',
        }),
        Block.Paragraph({
          text: 'The deck also names the failure that separates a demo from a product. A kidnapped robot is carried somewhere else. A filter that is confidently wrong has no reason to look for a new answer. Recovery requires a discardable estimate [^s22]. The Kalman filter has no such mechanism, which is why the next lecture exists.',
        }),
      ],
    },
    {
      id: 'bayes',
      title: 'Prediction inflates, correction contracts',
      blocks: [
        Block.Paragraph({
          text: 'The general method is the recursive Bayes filter. It alternates prediction and correction. Prediction pushes the old belief through the motion model. Correction multiplies the result by the likelihood of the new measurement [^s24].',
        }),
        Block.Math({
          tex: '\\begin{aligned} \\overline{\\mathrm{bel}}(x_t) &= \\int p\\left(x_t \\mid x_{t-1}, u_t\\right) \\mathrm{bel}(x_{t-1})\\, dx_{t-1},\\\\ \\mathrm{bel}(x_t) &= \\eta\\, p\\left(z_t \\mid x_t\\right) \\overline{\\mathrm{bel}}(x_t). \\end{aligned}',
          display: true,
        }),
        Block.Paragraph({
          text: 'The first line is a weighted average implemented as an integral. It sums the old belief over every way the robot could have arrived at $x_t$. Averaging cannot create a peak, so prediction only widens or shifts the belief. The second line is a pointwise product. An unlikely measurement suppresses that part of the distribution. The Gaussian case below solves the integral in closed form.',
        }),
        Block.Aside({
          text: 'The order matters. Correcting after predicting applies the measurement at the pose the robot has reached. The other order applies the measurement to the old pose, and the error looks like sensor drift.',
        }),
        Block.Paragraph({
          text: 'The Markov assumption makes the recursion finite [^s25]. The next pose depends on the previous pose and the command, not the whole history. The measurement depends on the current pose. If the assumption is false, the model is wrong, and no arithmetic repairs it. A sticking door or a wheel that slips on one tile can make the assumption false.',
        }),
        Block.Paragraph({
          text: 'Run the truck through one cycle. The prior is Gaussian at 3.4 m with $\\sigma = 1.5$ m. The truck drives 1.4 m. The mean moves to 4.8 m and $\\sigma$ grows to 1.6 m. A fix at 5.6 m with $\\sigma = 0.35$ m pulls the mean to 5.5 m and $\\sigma$ to 0.34 m. Prediction inflated and correction contracted [^s25].',
        }),
        Block.Paragraph({
          text: 'The deck sorts the family by assumption [^s26]. A discrete filter keeps a histogram. A Kalman filter keeps a Gaussian. A particle filter samples. These are three answers to how much structure you impose.',
        }),
      ],
    },
    {
      id: 'gaussian',
      title: 'The Gaussian bet',
      blocks: [
        Block.Paragraph({
          text: 'The Kalman filter chooses the Gaussian. The belief is $\\mathcal{N}(\\mu_t, \\Sigma_t)$, a mean and a covariance. The filter updates those two objects instead of a function [^s28]. A density over $\\mathbb{R}^n$ becomes $n + n(n+1)/2$ numbers. The price is the assumption that the density really is Gaussian.',
        }),
        Block.Paragraph({
          text: 'Under the linear-Gaussian model, the assumption holds. Motion is $x_t = A x_{t-1} + B u_t + \\varepsilon_t$ with $\\varepsilon_t \\sim \\mathcal{N}(0,Q)$. Measurement is $z_t = H x_t + \\delta_t$ with $\\delta_t \\sim \\mathcal{N}(0,R)$ [^s29]. A linear map sends a Gaussian to a Gaussian. A Gaussian times a Gaussian is also Gaussian, so the filter is exact and minimises mean squared error [^s28].',
        }),
        Block.Math({
          tex: 'x_t\' = A\\,x_{t-1} + B\\,u_t, \\qquad P_t\' = A\\,P_{t-1}\\,A^{\\top} + Q',
          display: true,
        }),
        Block.Paragraph({
          text: 'Read the covariance line as a budget. $A P A^{\\top}$ is the old uncertainty stretched by the motion. $Q$ is the new uncertainty injected by the wheels. The filter adds $Q$ and never subtracts it, so motion cannot add information. A filter that becomes more certain while driving hides a measurement in its motion model.',
        }),
        Block.Paragraph({
          text: 'On the robot, $A$ is the drive kinematics over one tick, $B$ maps wheel speeds to displacement, and $Q$ gives how much the wheels slip. If $Q$ is too small, the covariance collapses, so the filter treats the next fix as a lie. If $Q$ is too large, the estimate follows every wobble.',
        }),
      ],
    },
    {
      id: 'gain',
      title: 'How much to trust the sensor',
      blocks: [
        Block.Paragraph({
          text: 'The correction is the step that defines the filter. The innovation $y_t = z_t - H x_t\'$ is the part of the measurement the prediction did not anticipate. The innovation covariance $S_t = H P_t\' H^{\\top} + R$ gives the size of a normal surprise. The gain maps surprise into correction [^s31].',
        }),
        Block.Math({
          tex: 'K_t = P_t\'\\,H^{\\top}\\left(H\\,P_t\'\\,H^{\\top} + R\\right)^{-1}',
          display: true,
        }),
        Block.Paragraph({
          text: 'Then the state and covariance update:',
        }),
        Block.Math({
          tex: 'x_t = x_t\' + K_t\\left(z_t - H\\,x_t\'\\right), \\qquad P_t = \\left(I - K_t H\\right) P_t\'',
          display: true,
        }),
        Block.Paragraph({
          text: 'The covariance update subtracts two nearly equal matrices, so it can lose positive definiteness in floating point. Production filters use the Joseph form, $P = (I-KH)P\'(I-KH)^{\\top} + K R K^{\\top}$, or a square-root factorisation.',
        }),
        Block.Paragraph({
          text: 'In the scalar case the gain is easy to read: $K = \\sigma^2/(\\sigma^2 + \\sigma_s^2)$. A perfect sensor gives $K = 1$, and a useless sensor gives $K \\to 0$. The posterior variance is $(1-K)\\sigma^2$, always smaller. With $\\sigma = 1.0$ m and $\\sigma_s = 0.5$ m, $K = 0.8$ and $\\sigma$ falls to 0.45 m.',
        }),
        Block.Paragraph({
          text: 'On a real robot the measurement is rarely a direct position. A range-bearing fix has a nonlinear $h$, and its linearised version couples the axes. Correcting range moves the estimate along the bearing, and correcting bearing rotates the ellipse. The gain is a matrix whose direction depends on what was measured.',
        }),
        Block.Figure({
          figureId: 'amr07-covariance-fix',
          description:
            'A top view of a robot with a long prior covariance ellipse, a known pillar, and the range-bearing ray between them. The posterior ellipse shrinks and tilts across the bearing. Sliders set the range and bearing noise. The radio shows prior, both, or posterior.',
          caption:
            '**Figure 2 · The fix is directional.** The prior 1σ ellipse is long along the aisle. A range-bearing measurement to the pillar constrains the pose along the ray and much less across it, so the posterior is small and tilted. Raise the bearing noise, and the ellipse stretches sideways. Raise the range noise, and it stretches along the ray [^s29], [^s31].',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'nonlinear',
      title: 'When the world bends',
      blocks: [
        Block.Paragraph({
          text: 'Very little of a mobile robot is linear. The motion model has sines and cosines, and a range-bearing sensor has a square root and an arctangent. The extended Kalman filter keeps the Gaussian machinery but linearises both models at the current estimate [^s36].',
        }),
        Block.Math({
          tex: 'x_t\' = g\\left(x_{t-1}, u_t\\right), \\qquad z_t \\approx h\\left(x_t\'\\right) + H_t\\left(x_t - x_t\'\\right)',
          display: true,
        }),
        Block.Math({
          tex: 'G_t = \\left.\\frac{\\partial g}{\\partial x}\\right|_{x_{t-1}}, \\qquad H_t = \\left.\\frac{\\partial h}{\\partial x}\\right|_{x_t\'}, \\qquad P_t\' = G_t\\,P_{t-1}\\,G_t^{\\top} + Q',
          display: true,
        }),
        Block.Paragraph({
          text: 'The rest is unchanged: $H_t$ in the gain, the nonlinear $h$ for the innovation, and the same covariance update. The approximation is first order. It is good when the belief is narrow and poor when it is wide or the robot is near a singularity. A landmark nearly straight ahead is the classic bad case, where a small lateral error becomes a large bearing error.',
        }),
        Block.Paragraph({
          text: 'Innovation gating is the usual guard. If the Mahalanobis distance $y_t^{\\top} S_t^{-1} y_t$ is implausible under a chi-squared distribution, the filter rejects the measurement instead of dragging the estimate. The gate does not fix a wrong linearisation. It does stop one bad scan from becoming a confident wrong pose.',
        }),
        Block.Paragraph({
          text: 'The failure is not a crash. The filter returns a confident Gaussian around the wrong point and stops listening. The unscented filter avoids derivatives with sigma points, but it still cannot represent two hypotheses. The next lecture drops the Gaussian and keeps the samples.',
        }),
        Block.Figure({
          figureId: 'amr07-convergence',
          description:
            'Position error against filter step for dead reckoning, a Kalman filter, and a biased EKF. Dead reckoning grows without bound. The filters settle at a floor that moves with the process-noise slider.',
          caption:
            '**Figure 3 · Error, model, and the floor.** Dead reckoning diverges. The Kalman filter falls toward a floor set by process and measurement noise. A biased EKF settles above it. Lower $q$ and the filter trusts the model more: the floor drops, but the filter corrects slowly when the model is wrong [^s31], [^s36].',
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
            'A one-dimensional filter has prior $\\sigma = 1.2$ m and a sensor with $\\sigma_s = 0.6$ m. Compute the gain, the posterior $\\sigma$, and the distance the mean moves for an innovation of 0.9 m. Repeat with $\\sigma = 2.4$ m and say which quantity changed.',
            'Starting from $P = (0.5\\ \\mathrm{m})^2$, apply the predict step for ten ticks with $Q = (0.15\\ \\mathrm{m})^2$ and no measurement. Then add a measurement with $R = (0.3\\ \\mathrm{m})^2$ every tick and explain why the covariance approaches a steady value.',
            'A range-bearing EKF sees a landmark almost straight ahead. Explain why the bearing Jacobian is ill-conditioned there, what happens to the covariance ellipse, and what you would change in the filter or the path.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's18', text: 'Lecture 07, slide 18: localisation, the map requirement, and SLAM.' },
    { id: 's20', text: 'Lecture 07, slide 20: pose uncertainty, the belief, and the normaliser.' },
    { id: 's22', text: 'Lecture 07, slide 22: the kidnapped robot problem and why recovery needs a discardable estimate.' },
    { id: 's24', text: 'Lecture 07, slide 24: the Bayes filter prediction and measurement update.' },
    { id: 's25', text: 'Lecture 07, slide 25: the Markov assumption and the uncertainty budget of the two steps.' },
    { id: 's26', text: 'Lecture 07, slide 26: discrete, Kalman and particle variants of the Bayes filter.' },
    { id: 's28', text: 'Lecture 07, slide 28: the Gaussian belief, mean and covariance, and mean-squared-error optimality.' },
    { id: 's29', text: 'Lecture 07, slide 29: linear motion and measurement models with Gaussian noise.' },
    { id: 's31', text: 'Lecture 07, slide 31: the four-step Kalman summary: state, covariance, gain, update.' },
    { id: 's36', text: 'Lecture 07, slides 36 to 39: EKF linearisation by Jacobians and the unscented alternative.' },
  ],
  bibtex: '',
}
