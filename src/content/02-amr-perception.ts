import { Block, type Article } from './types'

export const amrPerception: Article = {
  slug: '02-amr-perception',
  title: 'AMR · 02 Perception and Sensor Models',
  subtitle:
    'A range reading is an arc, an image is a projection, and a grid is a decision about what to throw away. Perception means knowing which of those you hold.',
  abstract:
    'The second lecture walks through the sensor zoo and then makes the more useful move. It asks what a measurement is worth. This reader keeps the engineering order. It classifies the sensor, reads its physical model, calibrates it, and models its error. It also pairs that order with two ideas that make the chapter examinable. A measurement constrains a set of states rather than naming one. Accuracy and precision are separate budgets that fail separately.',
  published: 'Dec 13, 2026',
  readMinutes: 14,
  badge: 'AMR',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'Re-authored from the VGU lecture by Prof. Dr. Javad Ghofrani',
    },
  ],
  heroFigure: {
    figureId: 'amr02-range-beam',
    description:
      'Side view of a range sensor. The beam has a finite opening angle, so one distance reading places the object somewhere on an arc rather than at a point. Sliders set the range and the opening angle.',
    caption:
      '**Figure 1 · What one range reading constrains.** The sensor reports $d$. Everything on the blue arc is consistent with that report, so the reading names a set of positions, not one. Widen the beam and the set grows. The arc length is the honest uncertainty of a single echo [^s25].',
    band: 'page',
    radiusOntology: 'organic',
  },
  threadLabel:
    'Reading order · follows AMR · 01. The loop\'s first arc, opened in detail.',
  sections: [
    {
      id: 'reading',
      title: 'One reading is an arc',
      blocks: [
        Block.Paragraph({
          text: 'A sonar fires a burst of ultrasound and waits for the echo. If the burst leaves at $t = 0$ and the echo returns at $t_0$, the sound has travelled out and back. The object is therefore at',
        }),
        Block.Math({
          tex: 'd = \\frac{v_s\\,t_0}{2}',
          display: true,
        }),
        Block.Paragraph({
          text: 'with $v_s \\approx 343\\ \\mathrm{m/s}$ in air at room temperature. Lidar uses the same geometry with light, $d = c\\,t/2$. But $c$ is so large that the round-trip time for a room-sized distance is tens of nanoseconds. Measuring that time directly is awkward. So a lidar modulates the beam at a frequency $f$ and measures the phase shift $\\varphi$ of the returning modulation instead:',
        }),
        Block.Math({
          tex: 'd = \\frac{c\\,\\varphi}{4\\pi f}',
          display: true,
        }),
        Block.Callout({
          tone: 'Caution',
          title: 'The sonar equation on the slide is missing its time',
          text: 'Slide 25 prints $d = v_s/2$. That is a velocity, not a distance, so the printed expression cannot be right as it stands. The sensor actually measures the round-trip travel time, and the relation is $d = v_s t_0/2$, as above. The deck\'s own diagram on the same slide shows the transmit and receive instants $t_0$ and $t_e$. That is what the equation needs. This reader keeps the deck\'s expression visible here instead of repairing it. If you copy the slide into an exam, write the time.',
        }),
        Block.Paragraph({
          text: 'The equation is the easy half. The harder half is on the same slide, and it is easy to skim past. The sound leaves as a cone, not a ray. An object anywhere inside that cone returns an echo at the same time. So a single reading is consistent with an arc of positions. This is why a sonar map looks like a set of arcs rather than a set of points. It is also why a robot that treats each echo as a point will believe in walls that are not there.',
        }),
        Block.Aside({
          text: 'The same limitation has a second face. A narrow beam localises an object better but takes longer to cover a room, because the sensor has to sweep. Beam width, angular resolution, and update rate form one trade, not three independent specifications.',
        }),
        Block.Paragraph({
          text: 'Lidar buys angular resolution by making the beam narrow and measuring many directions quickly. That is why a 2D scanner returns a cross-section of the room as a cloud of points in one sweep [^s26]. Lidar still obeys the same geometry. A single beam still returns one distance. If the beam clips a table edge, it returns a distance to the edge. That is a true statement about a surface the robot did not intend to measure.',
        }),
      ],
    },
    {
      id: 'belief',
      title: 'Perception maintains a belief',
      blocks: [
        Block.Paragraph({
          text: 'The lecture\'s definition is deliberately unglamorous. Perception is collecting data from sensors and interpreting it so that meaningful information about the environment can be extracted [^s10]. Perception needs a whole chapter because the robot never gets the state directly. The robot maintains a model of what it believes the state to be. Because measurements are never perfectly accurate, that model is usually a probability distribution rather than a number [^s11].',
        }),
        Block.Figure({
          figureId: 'amr02-perception-loop',
          description:
            'Five stages: sensing, feature extraction, matching against a prediction, updating the belief, and predicting the next observation. Step through three frames to see the loop close.',
          caption:
            '**Figure 2 · Predict, measure, correct.** The return arrow makes this perception rather than instrumentation. The model predicts what the sensor should see, and the mismatch is the information. The deck draws the same cycle with a prediction block feeding back into matching [^s13].',
          band: 'outset',
          shaded: 'cool',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'Two consequences follow, and both come back later in the course. First, features are a choice. Hand-crafted ones encode what an engineer believed mattered, and learned ones encode what a network found useful. Neither is free [^s12]. Second, perception keeps a belief honest. The deck points forward to SLAM here, and the pointer is exact. Mapping and localisation are the same predict–correct loop applied to a state that includes the robot\'s own pose.',
        }),
      ],
    },
    {
      id: 'budgets',
      title: 'Accuracy and precision are separate budgets',
      blocks: [
        Block.Paragraph({
          text: 'Two sensors can both be bad and be bad in opposite ways. Accuracy is the deviation of the measured value from the true value. Precision is the deviation of repeated measurements from their own mean [^s37]. A biased but steady sensor is precise and inaccurate. A noisy but unbiased sensor is accurate on average and imprecise.',
        }),
        Block.Figure({
          figureId: 'amr02-accuracy-precision',
          description:
            'Twelve measurements against a fixed target. The bias slider moves the mean away from the true centre. The noise slider widens the cloud around the mean.',
          caption:
            '**Figure 3 · Two dials, two failure modes.** The cross marks the true value, and the dark dot marks the mean of twelve shots. The dashed circle marks one standard deviation around that mean. Bias costs accuracy without touching precision. Noise does the reverse. The four-quadrant version of this diagram is on slide 37 [^s37].',
          band: 'outset',
          radiusOntology: 'container',
        }),
        Block.Paragraph({
          text: 'The deck\'s other sensor characteristics are worth keeping next to these two, because students routinely swap them [^s36]:',
        }),
        Block.Table({
          headers: ['Characteristic', 'What it fixes', 'Formally'],
          rows: [
            ['Resolution', 'The smallest difference the sensor can distinguish', 'the quantum of the output scale'],
            ['Range', 'The interval over which readings mean anything', '$[s_{min}, s_{max}]$'],
            ['Sensitivity', 'How much output a unit of input buys', '$dy/dx$'],
            ['Sampling rate', 'How often a new reading exists', 'Hz'],
            ['Accuracy', 'Distance from truth', 'deviation of $x^{measured}$ from $x^{true}$'],
            ['Precision', 'Spread of repeats', 'deviation of $x_j^{measured}$ from their mean'],
          ],
          caption:
            'Table 1 · Six characteristics, in the deck\'s terms. Resolution is a property of the instrument, not of the reading. A ruler with millimetre marks has 1 mm resolution whether or not you read it carefully [^s36].',
          band: 'page',
        }),
        Block.Aside({
          text: 'The deck\'s right-hand axis on slide 37 reads "increased revolution", which should be "increased resolution". This reader notes the typo here because it is the kind of thing that survives into student notes.',
        }),
      ],
    },
    {
      id: 'representations',
      title: 'A representation is a decision about loss',
      blocks: [
        Block.Paragraph({
          text: 'Sensor data becomes useful only after the robot turns it into a representation of the world\'s state. The lecture lists four families. They are raw data, grids, features, and qualitative or symbolic descriptions [^s31]. They are not ranked levels. They are different answers to the question **what am I willing to lose?**',
        }),
        Block.Paragraph({
          text: 'Raw data keeps everything and costs bandwidth, so a robot filters it and uses it at the low level. A grid discretises space, which makes the data easy to reason about and destroys anything smaller than a cell. A feature summarises, which makes matching cheap and makes the representation blind to anything that is not the feature. A qualitative description attaches meaning. A planner wants that meaning, and a controller cannot use it.',
        }),
        Block.Figure({
          figureId: 'amr02-grid-resolution',
          description:
            'A laser scan of a room with a diagonal wall and a pillar, rasterised into square cells. The slider changes the cell size. The readout shows the cell count and the worst-case quantisation offset.',
          caption:
            '**Figure 4 · Resolution is a trade with two prices.** The hairline is the true geometry. The shaded cells are what the robot keeps. Coarse cells are cheap in memory and place every wall within half a cell diagonal of where it really is. The pillar survives at every resolution shown here. At the coarse end, though, it survives as a rumour [^s33].',
          band: 'page',
          shaded: 'neutral',
          radiusOntology: 'tensor',
        }),
        Block.Callout({
          tone: 'Caution',
          title: '"Symbolic" on one slide, "qualitative" on the next',
          text: 'Slide 31 shows four branches from sensor data models and labels the last one "symbolic representation". Slide 35, the slide that actually develops it, is titled "qualitative representation" and talks about topological connections and spatial relations. The two words refer to the same family. This reader uses "qualitative" because that is the slide with the content, but the index term in the deck is "symbolic".',
        }),
      ],
    },
    {
      id: 'failures',
      title: 'Errors you can fix and errors you can only model',
      blocks: [
        Block.Paragraph({
          text: 'The lecture splits sensor error in two, and the split is operational rather than philosophical. **Systematic** errors recur at regular intervals or as a fixed offset. They have a pattern, so calibration can remove them. **Random** errors occur sporadically for environmental reasons that are hard to account for. They cannot be removed, only modelled, usually as a Gaussian [^s38].',
        }),
        Block.Paragraph({
          text: 'The modelling pipeline on slide 39 has this order for that reason. First comes a physical model, $property = f(\\text{sensor data})$, possibly through intermediate features. Then comes calibration, which estimates the parameters of that model. For a camera, those parameters are the optical centre, focal length, and distortion coefficients. Only then can an engineer estimate the error model, because an error model for an uncalibrated sensor is mostly a description of its bias [^s42].',
        }),
        Block.Paragraph({
          text: 'Coursework skips the last step, which is identifying failure conditions. Every sensor has environmental limits. A bright room defeats a camera, and a glass door defeats a sonar. Relying on bad data produces collisions rather than bad estimates [^s43]. The honest engineering answer uses a second sensor that fails differently instead of a better sensor. It also needs a rule for which one to believe.',
        }),
        Block.Table({
          headers: ['Sensor', 'Measures', 'Class'],
          rows: [
            ['Encoder', 'Rotation speed and direction of a joint or wheel', 'proprioceptive, active'],
            ['Accelerometer', 'Specific force along three axes', 'proprioceptive, passive'],
            ['Gyroscope', 'Angular velocity', 'proprioceptive, passive'],
            ['IMU', 'Linear acceleration and angular velocity together', 'proprioceptive, passive'],
            ['Sonar', 'Distance by echo time', 'exteroceptive, active'],
            ['Lidar', 'Distance by light time or phase', 'exteroceptive, active'],
            ['Camera', 'Projected light intensity', 'exteroceptive, passive'],
            ['RGB-D camera', 'Colour plus depth from a projected pattern', 'exteroceptive, active'],
            ['Tactile array', 'Contact pressure distribution', 'proprioceptive, passive'],
            ['Event camera', 'Per-pixel intensity change', 'exteroceptive, passive'],
          ],
          caption:
            'Table 2 · The sensor families of the lecture, classified on the two axes the deck defines: proprioceptive versus exteroceptive, active versus passive [^s15]. The assignment is this reader\'s application of those axes to the individual slides. The deck itself spells out the axes only for the general case.',
          band: 'page',
        }),
        Block.Aside({
          text: 'This reader calls an encoder active here because an optical encoder illuminates its own disk and reads the pattern back. Under a stricter reading, only sensors that emit into the environment are active. Under that reading, an encoder is proprioceptive and passive. The deck says "typically using active sensing" for encoders [^s19], so this reader follows the deck.',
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
            'A sonar with a 30° opening angle reports 4.0 m. Sketch the set of positions consistent with that reading and compute its arc length. Then say what a second reading from a different position would add, and what it would not.',
            'You have a sensor with a 2 cm bias and 1 mm of noise. Is it accurate? Is it precise? Which of the two can calibration fix, and what does the fixed sensor look like on the target diagram?',
            'A 10 m × 6 m room is mapped at 5 cm and at 50 cm cell size. Compute the cell counts and the worst-case quantisation offset for each. Name one task that the coarse map supports and one that it does not.',
          ],
        }),
      ],
    },
  ],
  citations: [
    {
      key: 'lec02',
      authors: 'Javad Ghofrani',
      year: '2025',
      title: 'Autonomous Mobile Robots — Part 1: Perception',
      venue: 'VGU lecture deck, Elective 2',
    },
  ],
  footnotes: [
    { id: 's10', text: 'Lecture 02, slide 10: perception as collecting and interpreting sensor data.' },
    { id: 's11', text: 'Lecture 02, slide 11: the robot maintains a probabilistic belief about its state.' },
    { id: 's12', text: 'Lecture 02, slide 12: the prototypical perception process and the role of features.' },
    { id: 's13', text: 'Lecture 02, slide 13: block diagram with feature extraction, matching, updating, model integration, and prediction.' },
    { id: 's15', text: 'Lecture 02, slide 15: proprioceptive/exteroceptive and active/passive classification.' },
    { id: 's19', text: 'Lecture 02, slide 19: encoders, quadrature, optical sensing.' },
    { id: 's25', text: 'Lecture 02, slide 25: sonar, time of flight, beam opening angle, and the printed equation $d = v_s/2$.' },
    { id: 's26', text: 'Lecture 02, slide 26: lidar, $d = ct/2$, and the phase form $d = c\\varphi/(4\\pi f)$.' },
    { id: 's31', text: 'Lecture 02, slide 31: four state representations branching from sensor data models.' },
    { id: 's33', text: 'Lecture 02, slide 33: grid representation and the resolution trade.' },
    { id: 's36', text: 'Lecture 02, slide 36: resolution, sampling rate, range, sensitivity.' },
    { id: 's37', text: 'Lecture 02, slide 37: accuracy and precision, with the four-quadrant target diagram.' },
    { id: 's38', text: 'Lecture 02, slide 38: systematic versus random errors.' },
    { id: 's42', text: 'Lecture 02, slide 42: error modelling and the covariance of a Gaussian model.' },
    { id: 's43', text: 'Lecture 02, slide 43: failure conditions and the case for a second sensor.' },
  ],
}
