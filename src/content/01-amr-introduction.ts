import { Block, type Article } from './types'

export const amrIntroduction: Article = {
  slug: '01-amr-introduction',
  title: 'AMR · 01 What Makes a Robot Autonomous',
  subtitle:
    'A machine that moves is not yet a mobile robot. A mobile robot that only follows a script is not yet autonomous. The difference is a closed loop and the decisions inside it.',
  abstract:
    'The opening lecture defines the course terms. These definitions are load bearing because they decide what counts as a failure later. This reader treats the sense–plan–act diagram as an engineering object. It shows why an open loop drifts without bound while a corrected loop does not. It also treats autonomy as a quantity that a designer can dial, not a property that switches on or off.',
  published: 'Dec 13, 2026',
  readMinutes: 11,
  badge: 'AMR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'amr01-feedback-aisle',
    description:
      'A robot crosses a one-metre aisle while a side disturbance pushes it off line. A slider sets the correction gain. At zero the robot is open loop and runs into the wall.',
    caption:
      '**Figure 1 · One aisle, two robots.** The solid path shows a robot that measures its offset at every metre and removes a fraction $k$ of it. The dashed path shows the same robot with $k = 0$, which means no feedback at all. Drag the gain down, and the dashed path stops being a warning and becomes the robot [^s22].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · this report opens the AMR track. Later reports fill in one arc of the loop at a time.',
  sections: [
    {
      id: 'aisle',
      title: 'The aisle test',
      blocks: [
        Block.Paragraph({
          text: 'A warehouse robot carries a tote six metres down a one-metre corridor. Nothing in the corridor moves except a draught from the loading bay. That draught nudges the robot sideways by roughly twenty centimetres on every metre of travel. Whether the tote arrives has very little to do with the motors. It depends on how often the robot checks where it actually is. It also depends on what the robot does with the number it reads.',
        }),
        Block.Paragraph({
          text: 'Write $e_k$ for the lateral offset at the $k$-th correction point and $d_k$ for the disturbance over the leg that follows. A controller that removes a fraction $k$ of the measured offset, with $0 \\le k \\le 1$, produces',
        }),
        Block.Math({
          tex: 'e_{k+1} = (1 - k)\\,(e_k + d_k)',
          display: true,
        }),
        Block.Paragraph({
          text: 'At $k = 0$ this is $e_{k+1} = e_k + d_k$. The errors simply add up, and after six legs the robot is wherever the draughts left it. At $k > 0$ the recursion contracts. If every disturbance is bounded by $|d_k| \\le D$, the offset is bounded too:',
        }),
        Block.Math({
          tex: '|e| \\le \\frac{1-k}{k}\\,D \\quad \\text{for } 0 < k \\le 1',
          display: true,
        }),
        Block.Aside({
          text: 'The bound is a fixed point of the recursion, not an average. It says the worst case stays finite as soon as $k > 0$. That is the entire argument for closing the loop. The hero figure uses this model with $D$ varying per leg. The numbers are a teaching model, not a measurement from the deck.',
        }),
        Block.Paragraph({
          text: 'Two results follow, and both are easy to get wrong. First, gain is not free. A large $k$ corrects aggressively, and if the offset measurement itself is noisy, the robot will chase its own noise. Second, gain is not optional. No amount of careful motor command substitutes for it, because the disturbance is not in the motor command. The loop turns a trajectory into a behaviour [^s22].',
        }),
      ],
    },
    {
      id: 'loop',
      title: 'Four stations, one loop',
      blocks: [
        Block.Paragraph({
          text: 'The course diagram for this idea is a ring with four working stations. **Sense** turns the physical world into signals. **Interpret** turns signals into features and a belief about the state. **Decide** picks the next action, waypoint, or motion. **Act** turns that choice into wheel and joint commands. The important arrow is the one that is not a wire. The last station affects the world, and the world affects the first station.',
        }),
        Block.Figure({
          figureId: 'amr01-loop-stations',
          description:
            'The four stations of the autonomy loop as a strip, with a return path through the world. Selecting a station shows what it does and which lectures develop it.',
          caption:
            '**Figure 2 · The same ring, as a course map.** Pick a station to see its job and the lectures that open that arc. Nothing here is drawn from the slide. The deck draws the loop as four nested blocks with named inputs and outputs [^s22].',
          band: 'page',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Read the stations as a division of labour, not a pipeline. Perception without a decision is instrumentation. A decision without actuation is a plan on a whiteboard. Actuation without perception is a machine that will eventually be found somewhere it should not be. The course spends a lecture or two on each arc. That is why the ring is worth memorising before the details arrive.',
        }),
        Block.Aside({
          text: 'Deliberation and reactivity are not two schools of thought to choose between. The deck defines decision-making as either explicit reasoning about actions or a direct response to sensory input [^s26]. A real robot usually does both at different time scales. A slow planner sets the route, and a fast reactive layer keeps it out of the doorframe.',
        }),
        Block.Paragraph({
          text: 'The deck also draws the loop with named data on the arrows. Perception hands a position and a global map to planning. Planning hands a path to motion control, and motion control hands actuator commands to the world [^s22]. Those names matter later. A path is not a trajectory. The path is where to go, and the trajectory adds when. Most navigation failures in student projects come from confusing the two.',
        }),
      ],
    },
    {
      id: 'autonomy',
      title: 'Autonomy is a dial',
      blocks: [
        Block.Paragraph({
          text: 'The word **autonomous** does a lot of unearned work in robotics marketing. The lecture pins it down. A robot is autonomous when it has some means of choosing its actions without external intervention. The robot can choose at the level of a task (pick up the plate) or of a motor command (set both wheel velocities) [^s20].',
        }),
        Block.Figure({
          figureId: 'amr01-autonomy-dial',
          description:
            'A ten-minute mission timeline with operator intervention marks. A slider sets how many decisions are delegated, and the marks thin out as delegation rises.',
          caption:
            '**Figure 3 · Delegation, not a boolean.** The ticks are decisions the operator had to make. Raising the delegated level removes decisions, not work. The robot still drives every metre. The deck makes the distinction between replacing effort and replacing decisions [^s20].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Automation and autonomy are different nouns. Automation replaces human effort with machinery, and a smart sensor can be automation. Autonomy is a property an agent may or may not have. A conveyor belt is automated and not autonomous. A robot vacuum is both, in a narrow domain. A teleoperated bomb-disposal machine is neither, however impressive its actuators.',
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'Two definitions of autonomy in the same lecture',
          text: 'Slide 20 defines autonomy as choosing actions "without external intervention". Slide 21 defines it as deciding how to act "independently of other agents in the environment". The second is about peers. A swarm robot that follows a majority rule is autonomous in the second sense. Its neighbours still continuously influence it in the first sense. Both sentences are on the slides. They are not the same claim. This reader uses the first sense for single robots and returns to the second in the collective-robotics track.',
        }),
      ],
    },
    {
      id: 'tasks',
      title: 'Six tasks, one loop',
      blocks: [
        Block.Paragraph({
          text: 'The lecture closes with the tasks an autonomous mobile robot is expected to perform [^s29]. They look like a list of applications. They are better read as six different loads on the same four stations. That is why the challenge lists attached to each one read like a checklist of the loop.',
        }),
        Block.Table({
          headers: ['Task', 'Station under most strain', 'The question the deck attaches to it'],
          rows: [
            ['Move to a goal', 'Decide, then act', 'How is a goal represented, and how do you know you arrived?'],
            ['Avoid obstacles', 'Sense, then act', 'Which sensor, which detection, and static or moving obstacles?'],
            ['Build a map', 'Interpret', 'Which map, which sensor, which content, and how do dynamic changes enter?'],
            ['Localise', 'Interpret, then decide', 'Which features, how is motion fused in, and how is uncertainty handled?'],
            ['Identify objects or people', 'Sense, then interpret', 'Which features, how are false detections handled, what about unknown objects?'],
            ['Interact with objects', 'Decide, then act', 'Which object, which motion, what about occlusion and surprises?'],
          ],
          caption:
            'Table 1 · The six tasks, sorted by which arc of the loop they stress. The challenge column paraphrases the deck\'s own bullets. The sorting is this reader\'s [^s32] [^s33] [^s34] [^s35] [^s36] [^s37].',
          band: 'page',
        }),
        Block.Paragraph({
          text: 'One row is not like the others. Interacting with objects is manipulation. The deck says plainly that the course is about navigation with a single manipulation lecture at the end [^s6]. The exception is worth keeping visible. A mobile manipulator must solve the loop twice, once for the base and once for the arm. The two loops interact through the same body.',
        }),
        Block.Aside({
          text: 'Nothing in this report needs a particular robot. The deck uses warehouse drive units, research platforms, and a mobile manipulator as illustrations. The loop is the same object in all three cases.',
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
          text: 'These three questions were written for this companion edition. They are not exam questions released by the instructor, and they are not on the slides.',
        }),
        Block.List({
          ordered: true,
          items: [
            'A robot follows a pre-recorded wheel-velocity sequence down a corridor and arrives 40 cm off target. It has a camera and a map. Name the specific station of the loop whose output is missing, and the quantity that station would have supplied.',
            'Your correction gain is $k = 1$ and the offset sensor has a standard deviation of 2 cm. Explain why the robot\'s path is not perfect, using the recursion rather than intuition, and say what you would change.',
            'The deck calls a factory manipulator non-mobile but not necessarily non-autonomous. Construct a one-sentence example of a machine that is autonomous in the slide 20 sense but not mobile. Then give one that is mobile but not autonomous in that sense.',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec01',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Autonomous Mobile Robots — Part 0: Introduction',
      venue: 'VGU lecture deck, Elective 2',
    },
  ],
  footnotes: [
    { id: 's22', text: 'Lecture 01, slide 22: the sense–plan–act diagram, labelled "see–think–act".' },
    { id: 's26', text: 'Lecture 01, slide 26: decision-making by deliberation or by reactivity.' },
    { id: 's20', text: 'Lecture 01, slide 20: autonomy versus automation, and the two levels of action selection.' },
    { id: 's21', text: 'Lecture 01, slide 21: "autonomy is the ability … independently of other agents in its environment".' },
    { id: 's29', text: 'Lecture 01, slide 29: the six common tasks for mobile robots.' },
    { id: 's32', text: 'Lecture 01, slide 32: moving to a goal, four challenges.' },
    { id: 's33', text: 'Lecture 01, slide 33: avoiding obstacles, four challenges.' },
    { id: 's34', text: 'Lecture 01, slide 34: environment mapping, four challenges.' },
    { id: 's35', text: 'Lecture 01, slide 35: localisation, four challenges.' },
    { id: 's36', text: 'Lecture 01, slide 36: identifying objects or people, five challenges.' },
    { id: 's37', text: 'Lecture 01, slide 37: interacting with objects, four challenges.' },
    { id: 's6', text: 'Lecture 01, slide 6: the course is not about manipulation, with one lecture at the end.' },
  ],
}
