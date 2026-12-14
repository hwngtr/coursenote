import { Block, type Article } from './types'

export const amrKinematics: Article = {
  slug: '04-amr-kinematics',
  title: 'AMR · 04 Kinematics and Motion Constraints',
  subtitle:
    'Two wheels give a mobile base two commands and three coordinates. The missing direction is not a bug in the controller. It is the geometry the rest of navigation has to respect.',
  abstract:
    'The fourth lecture turns wheel geometry into equations. It covers what a kinematic model predicts. It shows how a differential drive converts two wheel speeds into a planar velocity, and where the instantaneous centre of rotation sits. It also explains why the standard wheel\'s no-sideways rule cannot be integrated into a position constraint. This reader keeps that arc and adds the arithmetic behind two claims the slides leave implicit. The first claim is the turning radius implied by a pair of wheel speeds. The second is how a small wheel-radius error becomes a large position error over a long run.',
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
    figureId: 'amr04-differential-drive',
    description:
      'A differential drive seen from above, as one run you can scrub. The two wheel speeds set a forward velocity and a yaw rate. The base follows a single circular arc centred on the instantaneous centre of rotation, stamped at intervals along the path. Drag the time bar at the bottom (or focus the figure and use the arrow keys) to move the playhead. The readout reports the pose there. Equal speeds send the centre to infinity, and opposite speeds reduce the path to a spin drawn as heading ticks.',
    caption:
      '**Figure 1 · The run, scrubbed.** Two wheel speeds become a forward speed and a yaw rate. The base follows one circular arc whose centre is the instantaneous centre of rotation. Drag the time bar at the bottom (or focus the figure and use ←/→) to move along the run. The faint stamps are earlier moments, the solid robot is the playhead, and the readout reports its pose. Pull both sliders equal and the stamps line up straight. The centre is at infinity. Cross the sliders and the path becomes a spinning point [^s20].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows AMR · 03. From contact geometry to the equations that predict a pose.',
  sections: [
    {
      id: 'predict',
      title: 'The model before the motor',
      blocks: [
        Block.Paragraph({
          text: 'A floor-cleaning robot is sent two metres down a corridor, but its wheels only report turns. The kinematic model translates between the two. Given wheel rates, it predicts the next pose. Given a pose change, it says which rates would produce it [^s13]. The lecture splits the directions. Forward kinematics maps wheels to base, and inverse kinematics maps base to wheels [^s14]. Odometry runs forward, and a velocity controller runs inverse.',
        }),
        Block.Paragraph({
          text: 'Both directions need a frame. The pose $(x, y, \\theta)$ is global, and wheel velocity is body-frame. A rotation by $\\theta$ converts one to the other. So the same forward speed becomes $\\dot{x}$ or $\\dot{y}$ depending on heading [^s15]. The geometry is ordinary. Mixing the frames is the classic error, and it looks perfect at $\\theta = 0$.',
        }),
        Block.Paragraph({
          text: 'Kinematics treats motion as pure geometry, with no forces and no masses. That is what keeps the equations small. It also marks their limit. A model can be exact and still mispredict a wet ramp, because the wheel is no longer rolling where the model says it is. Read the rest as geometry under a rolling assumption, not as a guarantee about traction.',
        }),
        Block.Aside({
          text: 'The separation is not a claim that dynamics do not matter. It is a claim about which question is being asked. For odometry on a hard floor, geometry is most of the answer. For a loaded pallet truck on a ramp, it is only the beginning.',
        }),
      ],
    },
    {
      id: 'differential',
      title: 'Two wheels write the velocity',
      blocks: [
        Block.Paragraph({
          text: 'The differential drive is the smallest useful case. It has two driven standard wheels of radius $r$ on a common axle, separated by $2l$, with $l$ measured from the midpoint to either wheel. A passive caster keeps the chassis level but carries no drive. Each wheel contributes $r\\dot{\\varphi}$ along the heading, and the base takes the average. Steering is the difference [^s17], [^s18].',
        }),
        Block.Math({
          tex: '\\dot{x}=\\frac{r}{2}\\left(\\dot{\\varphi}_R+\\dot{\\varphi}_L\\right)\\cos\\theta,\\qquad \\dot{y}=\\frac{r}{2}\\left(\\dot{\\varphi}_R+\\dot{\\varphi}_L\\right)\\sin\\theta,\\qquad \\dot{\\theta}=\\frac{r}{2l}\\left(\\dot{\\varphi}_R-\\dot{\\varphi}_L\\right).',
          display: true,
        }),
        Block.Paragraph({
          text: 'The first two lines are one vector of length $v = (r/2)(\\dot{\\varphi}_R + \\dot{\\varphi}_L)$ along the heading. The third is a yaw rate proportional to the wheel difference and inversely proportional to the track. Equal rates give a straight line. Opposite rates give a pure spin. One locked wheel gives a circle through it. No sideways term appears, and that absence is the constraint made formal below [^s18]. The compact vector form is the deck\'s forward model [^s21].',
        }),
        Block.Paragraph({
          text: 'With $r = 0.05$ m and $l = 0.15$ m, both wheels at 5 rad/s for 2 s give 0.25 m/s and a 0.5 m run. Wheels at $+2$ and $-2$ rad/s for 1.5 s give $v = 0$ but $\\dot{\\theta} = (0.05/0.3)(4) \\approx 0.67$ rad/s. That is a turn of about 57° on the spot. Two commands form a two-dimensional input space, and the outcome has three coordinates. That mismatch is the source of every planning complication that follows.',
        }),
      ],
    },
    {
      id: 'icr',
      title: 'The instantaneous centre',
      blocks: [
        Block.Paragraph({
          text: 'Any rigid planar motion is, for an instant, a rotation about some point. That point is the instantaneous centre of rotation. For the differential drive, the centre lies on the wheel axle. The perpendicular to each wheel\'s rolling direction is the axle line, so the speed ratio chooses where on that line the centre sits [^s20]. Equal speeds put it at infinity. Opposite speeds put it at the midpoint.',
        }),
        Block.Math({
          tex: 'R=l\\,\\frac{v_R+v_L}{v_R-v_L},\\qquad \\omega=\\frac{v_R-v_L}{2l}.',
          display: true,
        }),
        Block.Paragraph({
          text: 'The radius grows as the speed difference shrinks, and the yaw rate is that difference spread over the track. At $v_R = 0.30$ m/s and $v_L = 0.10$ m/s with $l = 0.15$ m, the radius is 0.30 m. Move the left wheel to 0.28 m/s, and the same base needs 4.5 m to close the circle. Driving straight is a control problem as much as a planning one. The wheels must agree, or the robot quietly arcs away.',
        }),
        Block.Paragraph({
          text: 'The ICR is a bookkeeping device, not a physical pin. It can sit outside the chassis. A controller usually cares about curvature $\\kappa = 1/R$, because curvature composes along a path while radius grows without bound at the straight-line limit. A planner that emits poses is implicitly emitting curvature. The base can follow that curvature only if the implied wheel speeds stay in range.',
        }),
        Block.Figure({
          figureId: 'amr04-turn-radius',
          description:
            'Turn radius against the difference between the two wheel speeds, for two mean speeds. The curves fall as 1/Δv, and the track slider stretches both of them vertically.',
          caption:
            '**Figure 2 · Radius is a hyperbola in speed difference.** Each curve holds mean speed fixed and sweeps the difference between the wheels. The slider changes the track. At a fixed difference, the faster base needs the larger radius, because the base applies the same yaw rate to a longer velocity vector [^s20]. The asymptote at zero difference is the straight-line limit, not a special case.',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'constraints',
      title: 'What the base inherits',
      blocks: [
        Block.Paragraph({
          text: 'A standard wheel contributes two instantaneous constraints. Rolling says velocity along the wheel plane equals $r\\dot{\\varphi}$. Sliding says velocity orthogonal to it is zero, because the wheel cannot skate sideways [^s27]. Stack them for every driven wheel, and the base inherits the intersection. For the differential drive, the two sliding constraints collapse to one. Body-frame lateral velocity is zero. That leaves three coordinates and one independent sliding constraint, and the rank bookkeeping begins.',
        }),
        Block.Math({
          tex: '\\delta_m=\\delta_M+\\delta_S,\\qquad \\delta_M=3-\\operatorname{rank}\\left(C_1^{*}\\right).',
          display: true,
        }),
        Block.Paragraph({
          text: 'The lecture names the pieces. Mobility $\\delta_M$ counts directions the base can move under wheel velocities alone. Steerability $\\delta_S$ counts independently steerable angles, and maneuverability $\\delta_m$ is their sum [^s39]. A bicycle has 1, a differential drive has 2, and a car-like base has 2. One steerable axle gains back what fixed rear wheels remove. A base with no standard wheels has 3. The formula is a budget, not a ranking. A car still reaches every planar pose, just not along every path.',
        }),
        Block.Aside({
          text: 'Do not read δm as usefulness. A car has the same number as a differential drive and is far worse at parking, because it cannot recover the missing direction instantaneously. It has to recover that direction over time and space.',
        }),
        Block.Paragraph({
          text: 'The missing direction is the nonholonomic constraint. This is a velocity condition that cannot be integrated into a position condition. The robot can reach a pose beside the wall but cannot slide into it [^s41]. That is why parallel parking is a sequence of arcs. A planner that treats the base as a point with three free velocities will hand the controller paths it cannot execute.',
        }),
        Block.Figure({
          figureId: 'amr04-maneuverability',
          description:
            'Three bars for four base types: instantaneous mobility, independently steerable angles, and their sum. The radio changes the base, and the bars show which term supplies the maneuverability.',
          caption:
            '**Figure 3 · Where maneuverability comes from.** Mobility and steerability are separate budgets that add to the controllable total [^s39]. The car-like case is the instructive one. It loses a mobility direction to its fixed rear wheels and gains one back through steering. So the total matches a differential drive, while the way it moves does not.',
          band: 'outset',
          radiusOntology: 'tile',
        }),
      ],
    },
    {
      id: 'practice',
      title: 'The model meets the floor',
      blocks: [
        Block.Paragraph({
          text: 'Odometry integrates the model. It reads wheel angles, converts their differences to rates, computes $v$ and $\\dot{\\theta}$, adds a body-frame displacement, and rotates the result into the world. A wheel-radius error scales distance. A track error scales every turn. The second is worse, because a heading error rotates every subsequent metre of travel.',
        }),
        Block.Paragraph({
          text: 'A one-percent radius error on a 20 m run leaves the robot about 20 cm out. That error is survivable. A one-percent track error over ten 90° turns leaves the final heading about 9° off. It also leaves the end of a long corridor a metre to the side. The model is not wrong. The parameters are. Calibration and an external pose reference keep the integral accurate.',
        }),
        Block.Paragraph({
          text: 'The forward model is a foundation, not a finished localiser. It supplies the prediction a filter corrects, and it defines the velocity a controller tracks. It also marks the next lecture\'s boundary. Before planning where to go, the robot needs a representation of what is there and a belief about where it is. Kinematics says how it can move. The map says where that motion is allowed.',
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
            'A differential drive has wheel radius 0.08 m and a half-track l = 0.18 m. Both wheels turn at 3 rad/s. What are v and θ̇, and how far does the base travel in 4 s? Then set the left wheel to −3 rad/s and describe the motion.',
            'Using the same base, find the turn radius when vR = 0.24 m/s and vL = 0.16 m/s. What happens to the radius if the speed difference is halved while the mean speed is held constant? Which term in Figure 2 does that move along?',
            'A planner returns a path with a 0.4 m turning radius, and the controller is asked to traverse it at 1.2 m/s. The base has l = 0.25 m and wheel speeds limited to ±0.6 m/s. Is the commanded motion feasible? If not, name two ways to make it feasible without changing the base.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's13', text: 'Lecture 04, slide 13: kinematics as a motion model that predicts pose from wheel velocities, distinct from dynamics.' },
    { id: 's14', text: 'Lecture 04, slide 14: forward versus inverse kinematics for a mobile base.' },
    { id: 's15', text: 'Lecture 04, slide 15: global and local coordinate frames and the rotation between them.' },
    { id: 's17', text: 'Lecture 04, slide 17: the differential-drive layout, equal wheel radii, and a point centred between the wheel axes.' },
    { id: 's18', text: 'Lecture 04, slide 18: linear motion from the two wheel speeds, including the no-sideways condition.' },
    { id: 's20', text: 'Lecture 04, slide 20: angular motion, the instantaneous centre of rotation, and the distance from the base to it.' },
    { id: 's21', text: 'Lecture 04, slide 21: the complete forward kinematics model of a differential-drive platform.' },
    { id: 's27', text: 'Lecture 04, slide 27: rolling and sliding constraints on instantaneous wheel motion.' },
    { id: 's39', text: 'Lecture 04, slide 39: degree of maneuverability as the sum of mobility and steerability.' },
    { id: 's41', text: 'Lecture 04, slide 41: holonomic and nonholonomic constraints, with the standard-wheel sliding constraint as the nonholonomic example.' },
  ],
  bibtex: '',
}
