import { Array, Option, pipe } from 'effect'

import { amrIntroduction } from './01-amr-introduction'
import { amrPerception } from './02-amr-perception'
import { amrLocomotion } from './03-amr-locomotion'
import { amrKinematics } from './04-amr-kinematics'
import { amrRepresentations } from './05-amr-representations'
import { amrPlanning } from './06-amr-planning'
import { amrKalman } from './07-amr-kalman-localisation'
import { amrMonteCarlo } from './08-amr-monte-carlo-localisation'
import { crSwarm } from './09-cr-swarm-intelligence'
import { crPopulation } from './10-cr-population-models'
import { crScenarios } from './11-cr-scenarios'
import { crLocalSampling } from './12-cr-local-sampling'
import { crModeling } from './13-cr-modeling'
import { crDecisions } from './14-cr-collective-decisions'
import { crAggregation } from './15-cr-adaptive-aggregation'
import { crCyborg } from './16-cr-cyborg-swarms'
import { aboutNote } from './about'
import type { Article } from './types'

/* One report per lecture, in lecture order, with the single About note last.
   Later phases insert 03–08 between `02` and `09`, and 11–16 after `10`. */
export const allArticles: ReadonlyArray<Article> = [
  amrIntroduction,
  amrPerception,
  amrLocomotion,
  amrKinematics,
  amrRepresentations,
  amrPlanning,
  amrKalman,
  amrMonteCarlo,
  crSwarm,
  crPopulation,
  crScenarios,
  crLocalSampling,
  crModeling,
  crDecisions,
  crAggregation,
  crCyborg,
  aboutNote,
]

export const findArticle = (slug: string): Option.Option<Article> =>
  pipe(
    allArticles,
    Array.findFirst((article) => article.slug === slug),
  )

export type { Article } from './types'
