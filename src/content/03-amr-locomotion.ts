import { Block, type Article } from './types'

export const amrLocomotion: Article = {
  slug: '03-amr-locomotion',
  title: 'AMR · 03 Locomotion and Wheeled Platforms',
  subtitle:
    'A robot that cannot move is a sensor mast. Locomotion turns energy into displacement. The wheel count determines which displacements are possible at all.',
  abstract:
    'The third lecture leaves perception and asks how a machine actually gets anywhere. It covers mechanisms in nature and in engineering. It lists the four wheel types and their degrees of freedom, and it explains the difference between rolling and sliding. It also gives the geometry that decides whether a base tips over. This reader keeps the deck\'s engineering line: mechanism, degrees of freedom, stability. It also adds the one calculation the lecture implies but does not print. That calculation is the lateral acceleration at which a base with a given track and centre-of-mass height lifts a wheel.',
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
    figureId: 'amr03-wheel-dof',
    description:
      'One wheel seen from the side, with the directions it permits. A standard wheel rolls forward and cannot slide sideways. A caster pivots. A Swedish wheel has passive rollers. A spherical wheel has no axis at all.',
    caption:
      '**Figure 1 · What one wheel constrains.** The wheel is the basic unit, and a base combines several wheels. Rolling is a constraint as much as a capability. The standard wheel permits one direction and forbids the other, and that forbidden direction is what a steering mechanism has to supply [^s20].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows AMR · 02. The loop\'s second arc, from sensing to moving.',
  sections: [
    {
      id: 'contact',
      title: 'Motion is a choice of contact',
      blocks: [
        Block.Paragraph({
          text: 'The lecture opens with a definition that is easy to skim. Locomotion is the act of moving from one place to another. For a mobile robot, locomotion is the part of the design that decides what terrain the machine can take. It also decides how fast the machine can take that terrain and how much energy the trip costs [^s11]. Everything downstream assumes the robot can be somewhere else. That includes localisation, planning, and control. A base that cannot climb a kerb removes a large part of the mission space.',
        }),
        Block.Paragraph({
          text: 'Nature solves the problem with a zoo. Legs exploit discrete footholds, wings exploit lift, fins exploit added mass, and snakes exploit friction anisotropy. Engineering solves it with far fewer families. The lecture lists them as wheels, tracks, legs and rotors [^s13]. The comparison is not about which is best. It is about which cost you are willing to pay. Wheels are efficient and fast, but they need a surface. Tracks gain terrain at the cost of mass and scrubbing losses. Legs gain footholds at the cost of control. Rotors remove the surface requirement entirely and cost energy and payload.',
        }),
        Block.Aside({
          text: 'The deck\'s comparison is qualitative, and that is the right level for a first pass. The numbers that decide a real platform arrive only when you name a specific terrain and duty cycle. Those numbers include rolling resistance, slip, and cost of transport.',
        }),
        Block.List({
          ordered: false,
          items: [
            'Terrain: what surfaces must be crossed, and what happens when the surface ends.',
            'Speed and duty cycle: a delivery robot and a lawnmower have different answers.',
            'Energy: the cost of transport decides battery mass, which decides the base.',
            'Complexity: every extra joint is a calibration, a failure mode and a maintenance item.',
          ],
        }),
      ],
    },
    {
      id: 'dof',
      title: 'A wheel is a constraint',
      blocks: [
        Block.Paragraph({
          text: 'A degree of freedom (DoF) is an independent way the machine can move. The lecture counts them per wheel, not per robot [^s19]. The standard wheel has two degrees of freedom. It rolls forward, and it pivots about the vertical axis when it is steered. It has no third. The contact patch cannot slide sideways without slipping. A caster also has two, but the pivot is passive, so the wheel trails behind whatever the base does. The Swedish, or mecanum, wheel has three. The passive rollers at 45 degrees convert a sideways push into rotation. So the contact can move diagonally without slipping. The spherical wheel has three as well, because it has no preferred axis at all.',
        }),
        Block.Paragraph({
          text: 'The counting matters because the base inherits the intersection of its wheels\' constraints. Three standard wheels in a triangle leave the base able to roll and to rotate. That is enough for a differential drive, but not enough to move sideways. Four Swedish wheels leave a third direction open, at the price of four motors and a control law that has to keep them consistent. The lecture\'s wheel table is therefore not a catalogue of parts. It is a table of what each part forbids.',
        }),
        Block.Table({
          headers: ['Wheel', 'DoF', 'Rolling', 'Sideways'],
          rows: [
            ['Standard', '2', 'free', 'blocked'],
            ['Caster', '2', 'free', 'blocked, but the pivot steers'],
            ['Swedish', '3', 'free', 'free along the rollers'],
            ['Spherical', '3', 'free', 'free in any direction'],
          ],
          caption:
            '**Table 1 · Degrees of freedom by wheel type.** The counts come from the deck\'s wheel descriptions [^s20]–[^s24]. The last column is the one that matters when a base has to park sideways.',
          band: 'body',
        }),
        Block.Paragraph({
          text: 'This is also where the word holonomic matters. A constraint is holonomic when it can be written as a relation between positions. A constraint that involves velocities and cannot be integrated is not holonomic. The no-sideways-slip condition of a standard wheel is the second kind. That is why a car can reach a parking space but cannot slide into it [^s41]. A Swedish wheel removes that constraint by construction. That is why forklifts in tight aisles use it, and why the kinematics become a small linear algebra problem rather than a steering problem.',
        }),
      ],
    },
    {
      id: 'stability',
      title: 'Two, three, four: the support polygon',
      blocks: [
        Block.Paragraph({
          text: 'The lecture compares two-, three- and four-wheeled structures and finds a trade that is mostly about the support polygon. The support polygon is the convex hull of the contact points [^s25]–[^s28]. A three-wheeled base always has exactly three contacts, so it never rocks on an uneven floor. A four-wheeled base is more stable at rest but needs suspension or compliance to keep all four contacts loaded. Static stability asks whether the projection of the centre of mass falls inside that polygon. Dynamic stability asks whether it stays inside while the base accelerates.',
        }),
        Block.Math({
          tex: 'a_{\\text{tip}} \\;=\\; g\\,\\frac{d}{h}',
          display: true,
        }),
        Block.Paragraph({
          text: 'That expression is this reader\'s derivation, not a printed equation in the deck. Take a base with half-track $d$ and centre-of-mass height $h$. A lateral acceleration $a$ shifts the effective gravity vector by $\\arctan(a/g)$. The base tips when that vector leaves the support polygon, which happens at $a/g = d/h$. The consequence is uncomfortable for tall robots. Stability is not a property of the wheel count alone, and doubling the height halves the lateral acceleration the base can survive.',
        }),
        Block.Figure({
          figureId: 'amr03-stability',
          description:
            'Tipping threshold against centre-of-mass height for a narrow and a wide track. The curves are inverse in height. The wide track is uniformly better but never free.',
          caption:
            '**Figure 2 · Stability is a lever.** The horizontal axis shows how high the mass sits. The vertical axis shows the lateral acceleration at which a wheel lifts. A delivery base with a tall payload box lives on the steep part of the curve. That is why payload packaging is a locomotion decision [^s28].',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'mechanisms',
      title: 'What each mechanism buys',
      blocks: [
        Block.Paragraph({
          text: 'Legs are the interesting case because biology makes them look free. A legged robot has to solve foothold selection, gait timing and body attitude at once. Each of those is a perception problem as much as a control problem. The lecture\'s framing is honest about this. Legged locomotion gains discrete footholds and loses the simplicity of a continuous contact. Tracks provide a continuous contact over rough ground and incur scrubbing losses in every turn. Rotors remove the contact entirely and shift the cost to energy and payload.',
        }),
        Block.Figure({
          figureId: 'amr03-mechanisms',
          description:
            'This qualitative comparison scores wheeled, tracked, legged and rotor locomotion on terrain capability out of five, based on the deck\'s discussion.',
          caption:
            '**Figure 3 · Mechanisms trade terrain for cost.** The scores summarise the lecture\'s discussion and are not measurements. The point is the shape of the trade, not the exact value [^s13], [^s14].',
          band: 'outset',
          radiusOntology: 'tile',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'The exam question in the comparison',
          text: 'If a question asks you to choose a mechanism, the marks are in naming the terrain and the duty cycle first. "Wheels are efficient" is not an answer until the surface is named. "Tracks are better" is not an answer until the cost of turning is counted.',
        }),
      ],
    },
    {
      id: 'carry',
      title: 'What to carry forward',
      blocks: [
        Block.Paragraph({
          text: 'Three sentences survive the lecture. A wheel is a constraint, and the base is the intersection of its wheels\' constraints. Stability is a geometric property of the support polygon and the centre of mass, and height is the lever that matters. Every mechanism trades terrain capability, speed, energy and complexity, and the trade is decidable only once you name the terrain and duty cycle. The next lecture takes the differential drive and writes the kinematics down. That is where these constraints become equations.',
        }),
        Block.Aside({
          text: 'If you remember one number from this chapter, remember that lateral tipping scales as $1/h$. That scaling explains why tall warehouse robots corner slowly and why a wide, low base is worth its footprint.',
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
            'A differential-drive base has two standard wheels and one caster. How many DoF does each wheel contribute, and what does the base inherit? Which direction is forbidden, and what would it cost to allow it?',
            'A base has a half-track of 0.22 m and its centre of mass sits 0.35 m above the floor. At what lateral acceleration does it tip? If the payload box doubles the height, what happens to that number?',
            'Name one task where tracks beat wheels and one where wheels beat tracks, and give the terrain and duty cycle that decide each. Then say which mechanism you would choose for a robot that must cross a 4 cm threshold twice per hour.',
          ],
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [
    { id: 's11', text: 'Lecture 03, slide 11: what locomotion is and why it matters for mobile robots.' },
    { id: 's13', text: 'Lecture 03, slide 13: the variety of robot locomotion mechanisms.' },
    { id: 's14', text: 'Lecture 03, slide 14: factors affecting the choice of locomotion.' },
    { id: 's19', text: 'Lecture 03, slide 19: degrees of freedom in robotics.' },
    { id: 's20', text: 'Lecture 03, slides 20–24: standard, caster, Swedish and spherical wheels.' },
    { id: 's25', text: 'Lecture 03, slides 25–27: two-, three- and four-wheeled structures.' },
    { id: 's28', text: 'Lecture 03, slide 28: stability, static and dynamic, and the support polygon.' },
    { id: 's41', text: 'Lecture 03, slide 41: holonomic versus nonholonomic constraints.' },
  ],
  bibtex: '',
}
