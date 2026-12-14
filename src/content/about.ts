import { Block, type Article } from './types'

export const aboutNote: Article = {
  slug: 'about',
  title: 'About this reader',
  subtitle:
    'An unofficial student companion to Elective 2: Autonomous Mobile Robots and Collective Robotics. Sixteen lectures, re-explained. Every figure is drawn from scratch.',
  abstract:
    'This site is not a conversion of the lecture decks. It is a second pass at the same material, written by a student for students. It spells out the derivations and rebuilds the diagrams as interactive canvases. It marks the places where the slides disagree with themselves rather than patching them.',
  published: 'Dec 13, 2026',
  readMinutes: 3,
  badge: 'About',
  authors: [
    {
      name: 'Elective 2 companion',
      affiliation: 'An unofficial student edition',
    },
  ],
  threadLabel: 'Not a lecture. Read this first if you are unsure what the other reports are.',
  sections: [
    {
      id: 'what',
      title: 'What this is',
      blocks: [
        Block.Paragraph({
          text: 'The course is **Elective 2: Autonomous Mobile Robots / Collective Robotics**, taught by Prof. Dr. Javad Ghofrani at VGU. The first half of the course (lectures 1–8) is the AMR track: perception, locomotion, navigation, localisation and mapping. The second half (lectures 9–16) is the collective-robotics track: from swarm intelligence and local sampling through decision-making, aggregation, and bio-hybrid systems.',
        }),
        Block.Paragraph({
          text: 'This reader follows the same order, with one report per lecture, numbered and prefixed by track. The first eight reports run from **AMR · 01** through **AMR · 08**. The next eight run from **CR · 09** through **CR · 16**. The numbering is the lecture numbering, not a reading order invented here. All sixteen reports are published. This note is the only page outside the lecture sequence.',
        }),
        Block.Paragraph({
          text: 'Each report is written as an argument rather than a summary. It opens with one interactive figure that carries the lecture\'s central idea. It states what you should be able to do afterwards, then builds the idea in dependency order. The order is a concrete instance, intuition, the equation as the deck writes it, and a sandbox to push on. It ends with three questions written for this reader.',
        }),
        Block.Figure({
          figureId: 'about-course-map',
          description:
            'Sixteen lecture slots in two rows, one per track, with published reports filled and planned ones hollow.',
          caption:
            '**Figure 1 · The sixteen reports.** Every lecture slot in the course has a report: eight from the AMR track and eight from the CR track, in lecture order. Filter by track to see each half on its own.',
          band: 'outset',
          radiusOntology: 'container',
        }),
      ],
    },
    {
      id: 'provenance',
      title: 'What is mine, and what is not',
      blocks: [
        Block.Paragraph({
          text: 'The lecture decks belong to the instructor. Nothing here reproduces their wording, their slide layout, or any image, photograph, or third-party figure that appears in them. This reader rewrites every explanation from the deck\'s content and draws every figure from scratch as an interactive canvas. This includes the figures that started as a photograph on a slide, which are rebuilt as diagrams or dropped.',
        }),
        Block.Paragraph({
          text: 'The reader footnotes each claim to the slide it came from, in the form **Lecture 04, slide 14**. Any statement can then be checked against the deck in a minute. The footnotes hover, and the appendix lists them in order. The reader attributes literature cited by the deck to the deck and does not present it as a separate bibliography.',
        }),
        Block.Paragraph({
          text: 'The prose, the framing, the figures, the tables, and the check-yourself questions are this reader\'s. That includes the mistakes. If an explanation is wrong, this reader is responsible, not the instructor.',
        }),
      ],
    },
    {
      id: 'corrections',
      title: 'A note on corrections',
      blocks: [
        Block.Paragraph({
          text: 'If a slide contains a typo, an overloaded symbol, or a claim that contradicts an earlier slide, the reader flags the difference. The reader does this in a Caution callout instead of silently repairing it. That is a deliberate choice. A reader who is revising for a closed-book exam needs to know what the slide says **and** what it should say. The reader keeps the deck\'s own symbols throughout. You meet $\\alpha$ and $\\hat\\alpha$ as the slides use them, not in a tidier notation invented here.',
        }),
        Block.Paragraph({
          text: 'Quietly fixing the slide and moving on produces notes that look cleaner than the source. Those notes fail the moment the source is quoted back at you. When slide 25 prints $v_s/2$ for a distance, this reader keeps the expression on the page. The reader adds the corrected form in the margin instead of substituting it.',
        }),
        Block.Callout({
          tone: 'Note',
          title: 'Scope',
          text: 'This is a study aid, not an official course resource, and the instructor does not endorse it. If the deck and this reader disagree, the deck wins.',
        }),
      ],
    },
  ],
  citations: [],
  footnotes: [],
}
