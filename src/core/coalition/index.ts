export { buildCoalition } from './coalitionBuilder.ts'
export {
  isElectoralList,
  makeThresholdFn,
  resolveSelection,
  sumSelection,
  thresholdForParty,
} from './electoralLists.ts'
export type { BlockedList, ResolvedSelection } from './electoralLists.ts'
export type { CoalitionInput, CoalitionResult } from './types.ts'
export { computeCoalitionTrend } from './coalitionTrend.ts'
export type { CoalitionMonthPoint, CoalitionPollPoint, CoalitionTrend } from './coalitionTrend.ts'
