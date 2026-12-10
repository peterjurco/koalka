import type { Party, PartyId, Poll } from '../../data/types.ts'
import type { Threshold } from '../allocation/types.ts'
import { getMonthKey, parseISODate } from '../../utils/index.ts'
import { buildCoalition } from './coalitionBuilder.ts'

export interface CoalitionPollPoint {
  pollId: string
  agency: string
  /** Fieldwork end, ISO date */
  date: string
  seats: number
}

export interface CoalitionMonthPoint {
  /** YYYY-MM */
  monthKey: string
  /** Average of the coalition's seats over the month's polls (not rounded) */
  seats: number
  pollCount: number
}

export interface CoalitionTrend {
  polls: CoalitionPollPoint[]
  months: CoalitionMonthPoint[]
}

/**
 * How a coalition's seat count develops over time.
 *
 * Seats are computed per poll from that poll's own numbers and only then averaged by month.
 * Averaging vote shares first would mix polls that report PS + Demokrati as a joint list
 * with polls that still report them separately, and count the list twice.
 */
export function computeCoalitionTrend(
  polls: Poll[],
  partyIds: PartyId[],
  totalSeats: number,
  threshold: Threshold,
  parties: Party[],
): CoalitionTrend {
  if (partyIds.length === 0) return { polls: [], months: [] }

  const points: CoalitionPollPoint[] = polls
    .map((poll) => ({
      pollId: poll.id,
      agency: poll.agency,
      date: poll.fieldworkEnd,
      seats: buildCoalition({
        voteShare: poll.results,
        partyIds,
        totalSeats,
        thresholdPercent: threshold,
        parties,
      }).totalSeats,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))

  const byMonth = new Map<string, { sum: number; count: number }>()
  for (const p of points) {
    const key = getMonthKey(parseISODate(p.date))
    const bucket = byMonth.get(key) ?? { sum: 0, count: 0 }
    bucket.sum += p.seats
    bucket.count += 1
    byMonth.set(key, bucket)
  }

  const months = [...byMonth.entries()]
    .map(([monthKey, { sum, count }]) => ({ monthKey, seats: sum / count, pollCount: count }))
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))

  return { polls: points, months }
}
