import { Block, type Article } from './types'

export const crCyborg: Article = {
  slug: '16-cr-cyborg-swarms',
  title: 'CR · 16 Cyborg Swarms',
  subtitle:
    'A cyborg is an organism with machine parts. Put the idea inside a collective and the parts become members: some animals, some robots, one society. The design question becomes who is allowed to join.',
  abstract:
    'Lecture 16 closes the CR track with mixed societies. The lecture defines the cyborg in the 1960 sense: organic and biomechatronic parts in one body. It then re-reads the cyborg at swarm scale, where the body is a society and the parts are organisms and robots. The lecture\'s cases start with the implanted beetle, where a machine drives a flight muscle. They move through Project Assisi, where robots are accepted into bee and fish groups. They end with the cockroach shelter experiments, where a robot minority reverses a collective choice. This reader keeps the rate equations and separates chemical acceptance from social intelligence. It adds the ethical discussion the deck leaves implicit.',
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
    figureId: 'cr16-mixed-shelter',
    description:
      'A round arena with two shelters, cockroaches as small dots and robots as open squares. A robot-count slider and a robot-preference slider move the group between the dark and light shelters.',
    caption:
      '**Figure 1 · A minority with a preference.** The cockroaches prefer the darker shelter. The robots can be given the opposite preference. The same interactions that amplify the cockroaches\' own choice amplify the robots\' choice, because the cockroaches accept them as conspecifics. Six robots can reverse the group in this plate [^s13] [^s21].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · Part 8 of the CR deck. The last lecture: from robot swarms to societies that contain animals.',
  sections: [
    {
      id: 'definition',
      title: 'A body made of two kinds',
      blocks: [
        Block.Paragraph({
          text: 'The word cyborg condenses cybernetic organism: one body assembled from living tissue and machine parts. Clynes and Kline coined it in 1960, and the original sense is literal. The machine is inside the organism [^s2]. In collective robotics the "body" is a swarm, and its parts are members: natural organisms and robots.',
        }),
        Block.Paragraph({
          text: 'The translation gives two directions. A machine can be implanted in an animal, as in the beetle. Or a robot can be inserted into an animal society, as with cockroaches and chickens. The first is control with a biological actuator. The second is a social problem with a mechanical participant. The contrast is driving a body versus joining one.',
        }),
        Block.Paragraph({
          text: 'Acceptance makes the second direction hard. An animal group is not a crowd of interchangeable units. It has signals, thresholds and histories. A robot that looks, smells or moves wrong is ignored or attacked. Much of the work happens before any control law runs.',
        }),
      ],
    },
    {
      id: 'beetle',
      title: 'The beetle as a flight controller',
      blocks: [
        Block.Paragraph({
          text: 'Sato and colleagues built an implantable flight-control microsystem for a beetle [^s5]. They implanted four silver-wire electrodes, including one behind the eye in the flight-control area of the brain and others under the flight muscles. A positive pulse suppresses the wingbeat rhythm. A negative pulse restarts it [^s5].',
        }),
        Block.Paragraph({
          text: 'A pulse train can be written as a sum of signed impulses,',
        }),
        Block.Math({
          tex: 'u(t) = \\sum_k \\sigma_k\\,\\delta(t - t_k), \\qquad \\sigma_k \\in \\{+1, -1\\}',
          display: true,
        }),
        Block.Paragraph({
          text: 'with the sign selecting stop or start. The equation is trivial, and the biology is not. The electrode must sit in the right patch of tissue. The pulse must recruit the circuit without damaging it, and the assembly must be light enough to fly. The demonstration is an achievement of interfacing, not a model of insect behaviour.',
        }),
        Block.Paragraph({
          text: 'The beetle shows no conversation. The loop is open. The operator chooses the pulse, the flight circuit responds, and the beetle\'s own sensing never changes the command. A cyborg swarm built only this way is a collection of remotely driven bodies. Scaling it means many implants and channels, not a society.',
        }),
      ],
    },
    {
      id: 'assisi',
      title: 'Assisi: a society with a login',
      blocks: [
        Block.Paragraph({
          text: 'Project Assisi, Animal and Robot Societies Self-organise and Integrate by Social Interaction, takes the other direction [^s9]. Its goals are to build robots that influence the collective behaviour of bees and fish, and to establish an adaptive mixed society. The project also aims to let robots learn the animals\' social language and to pursue a human-defined common goal.',
        }),
        Block.Paragraph({
          text: 'The bee work uses temperature and vibration. The fish work uses a robot that can move and be seen as a shoal member [^s9]. The important word is "accepted". A robot that is merely present is a disturbance. An accepted robot is a participant, and only a participant can change what the group decides. The first task is membership, not control.',
        }),
        Block.Paragraph({
          text: 'This is a different architecture from a robot swarm. In a robot swarm the designer owns every member and writes the interaction rule. In a mixed society the designer owns one member and borrows the rules of the others. The loop closes through a nervous system that was not designed for the purpose.',
        }),
        Block.Figure({
          figureId: 'cr16-loop',
          description:
            'A four-stage loop with a return path: animal cue, robot sense, robot act, and animal response. A radio switches between the beetle, bee, cockroach and chicken cases.',
          caption:
            '**Figure 2 · The loop every case shares.** The stages are the same whether the actuator is an electrode, a heater, a shelter choice or a speaker. What changes is where the loop closes. The beetle\'s loop is open on the animal side, the cockroach loop closes through a social response, and the chicken loop closes through imprinting [^s5] [^s9] [^s25].',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'cockroach',
      title: 'Six robots in a room of cockroaches',
      blocks: [
        Block.Paragraph({
          text: 'The cockroach experiment shows that a robot minority can change a collective decision [^s13]. The arena holds two shelters of equal size, and either one is big enough for the entire group. One shelter is kept darker. Cockroaches prefer the darker one and amplify that preference through encounters, so the group settles under one roof without a leader [^s14].',
        }),
        Block.Paragraph({
          text: 'To gain acceptance, the robots carry the chemical signature of a male cockroach. The lab identified the identity molecules, collected them from males, and coated the robots. Natural and artificial agents became equally attractive [^s15]. The signal is a password, not proof of intelligence.',
        }),
        Block.Aside({
          text: 'The chemical camouflage is the part of the story that generalises least and teaches most. The robot did not become a cockroach. It presented the chemical signature the cockroach uses to classify a conspecific. Acceptance is a classification decision made by the animal, and the engineer\'s job is to satisfy the classifier, not to imitate the whole organism.',
        }),
        Block.Paragraph({
          text: 'The model is a rate equation. Let $x_i$ be the cockroaches in shelter $i$, $r_i$ the robots, $C$ and $M$ the totals, and $x_e$, $r_e$ the agents outside [^s18]. Entering is limited by crowding:',
        }),
        Block.Math({
          tex: 'R_i = \\mu_i\\left(1 - \\frac{x_i + \\omega r_i}{S_i}\\right), \\qquad \\dot x_i = R_i\\,x_e - Q_i\\,x_i',
          display: true,
        }),
        Block.Paragraph({
          text: 'where $S_i$ is capacity, $\\omega$ is the surface of one robot in insects, and $Q_i$ is the leaving rate, which grows with conspecifics and robot influence. The entering expression is clipped at zero when the shelter is over capacity. The trick is that a robot is not a special case. It is another agent with a different weight and darkness response.',
        }),
        Block.Paragraph({
          text: 'In the inversion experiment the robots preferred the lighter shelter, with the same model and the darkness parameters swapped [^s21]. The group chose the lighter shelter 61 per cent of the time with robots, against 27 per cent without them. They did not command. They shifted a parameter and let amplification do the rest.',
        }),
        Block.Figure({
          figureId: 'cr16-shelter-curve',
          description:
            'Fraction of the group under the darker shelter over an hour, for cockroaches alone, robots preferring dark, and robots preferring light. A slider scales the robot influence.',
          caption:
            '**Figure 3 · The choice is a trajectory, not a tally.** Without robots the dark shelter holds about 78 per cent. Robots with the same preference push it higher. Robots with the opposite preference pull it below the tie. The curve is a schematic integration of the rate model, not a logged run [^s21].',
          band: 'outset',
          shaded: 'cool',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'chicken',
      title: 'Chickens, and the limits of the trick',
      blocks: [
        Block.Paragraph({
          text: 'The chicken robot uses filial imprinting. Shortly after hatching, chicks learn that a moving, vocalising object is the mother. Gribovskiy and colleagues presented a robot in that window, and the chicks imprinted on it [^s25]. The robot carries colour LEDs, a bumper, and sixteen microphones, because vision and sound are the channels birds use [^s26]. The application is farm management: a machine that can lead a flock without a human herder.',
        }),
        Block.Paragraph({
          text: 'The chicken case exposes the ethical question that the beetle and the cockroach cases keep in the background. Imprinting is not a preference the chick can revise. It is a developmental lock. A robot that exploits the lock is not having a conversation. It is occupying a role. The same is true, less sharply, of chemical camouflage and of a bee robot that mimics a warm nestmate. The mixed society works because the animal\'s classification is simple enough to satisfy.',
        }),
        Block.Paragraph({
          text: 'Three limits follow, and they are this reader\'s discussion rather than the deck\'s. The first is consent: animals cannot agree to be managed, so the justification has to come from welfare, not participation. The second is robustness. A robot accepted in a lab may be rejected in a barn, and a robot that leads a flock may also stress it. The third is scale: a minority can shift a choice, but a society in which every member is a robot is no longer mixed.',
        }),
        Block.Aside({
          text: 'A group statistic is not a welfare measure. "61 per cent chose the lighter shelter" tells you what the collective did. It does not tell you whether the cockroaches under that shelter are in better condition. The ethical question needs a second measurement, and the deck does not provide one.',
        }),
        Block.Paragraph({
          text: 'None of this diminishes the experiments. It narrows the claim. A cyborg swarm is not a swarm with animals in it. It is a society whose boundary has been engineered so that a machine can be treated as a member. The beetle drives a body, the cockroach robot joins a decision, and the chicken robot occupies a developmental role. The differences matter.',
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
            'The beetle and the cockroach robot are both called cyborgs. State the loop that closes in each case, and say which one is a control system and which one is a social system.',
            'In the rate model, $\\omega$ is the surface of one robot in units of insects. What happens to the shelter choice as $\\omega$ grows, and why is that parameter a better description of acceptance than a robot count?',
            'The chicken robot exploits imprinting, while the cockroach robot exploits chemical identity. Which of the two gives the animal more freedom to reject the robot, and what does that imply for the ethics of each experiment?',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec16',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Collective Robotics, Part 8: Cyborg Swarms',
      venue: 'VGU lecture deck, Elective 2',
    },
    {
      key: 'halloy2007',
      authors: 'José Halloy et al.',
      year: '2007',
      title: 'Social Integration of Robots into Groups of Cockroaches to Control Self-Organized Choices',
      venue: 'Science 318(5853), 1155–1158',
    },
    {
      key: 'sato2008',
      authors: 'Hirotaka Sato et al.',
      year: '2008',
      title: 'A Cyborg Beetle: Insect Flight Control through an Implantable, Tetherless Microsystem',
      venue: 'IEEE MEMS 2008, 164–167',
    },
  ],
  footnotes: [
    { id: 's2', text: 'Lecture 16, slide 2: the cyborg definition, Clynes and Kline, and swarm members as body parts.' },
    { id: 's5', text: 'Lecture 16, slides 5–7: the cyborg beetle, its four electrodes, and the pulse-polarity control.' },
    { id: 's9', text: 'Lecture 16, slides 9–11: Project Assisi, its five goals, and the bee and fish work.' },
    { id: 's13', text: 'Lecture 16, slide 13: mixed groups of cockroaches and robots, and the minority robot result.' },
    { id: 's14', text: 'Lecture 16, slide 14: the two-shelter arena, the darker shelter, and self-organised choice.' },
    { id: 's15', text: 'Lecture 16, slide 15: the chemical signal, the male odor, and the equal attractiveness of robots.' },
    { id: 's18', text: 'Lecture 16, slides 17–19: the rate equations, crowding, and the robot influence parameters.' },
    { id: 's21', text: 'Lecture 16, slides 21–22: the shelter inversion to 61 per cent and the occupancy time series.' },
    { id: 's25', text: 'Lecture 16, slide 25: filial imprinting and the chicken robot as mother.' },
    { id: 's26', text: 'Lecture 16, slide 26: the chicken robot\'s LEDs, bumper, and sixteen microphones.' },
  ],
  bibtex: '',
}
