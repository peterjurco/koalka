import { describe, it, expect } from 'vitest'
import type { Party, Poll } from '../../data/types.ts'
import { computeCoalitionTrend } from './coalitionTrend.ts'
import { makeThresholdFn } from './electoralLists.ts'

const party = (id: string, members?: string[]): Party => ({
  id,
  name: id,
  shortName: id,
  color: '#000',
  order: 0,
  ...(members ? { members } : {}),
})
const parties = [party('ps'), party('demokrati'), party('smer'), party('ps_demokrati', ['ps', 'demokrati'])]
const threshold = makeThresholdFn(parties, { thresholdPercent: 5 })

const poll = (id: string, date: string, results: Record<string, number>): Poll => ({
  id,
  countryId: 'sk',
  electionId: 'sk-2024',
  agency: id.split('-')[0]!,
  fieldworkStart: date,
  fieldworkEnd: date,
  results,
})

describe('computeCoalitionTrend', () => {
  it('computes seats per poll, then averages them by month', () => {
    const polls = [
      // separate: PS 30 + Dem 10 of 80 → 60 of 150 (Smer 40 → 75)
      poll('a-1', '2026-11-05', { ps: 30, demokrati: 10, smer: 40 }),
      // joint list: 40 of 80 → 75 of 150
      poll('b-1', '2026-11-20', { ps_demokrati: 40, smer: 40 }),
      poll('a-2', '2026-12-05', { ps_demokrati: 50, smer: 50 }),
    ]
    const trend = computeCoalitionTrend(polls, ['ps', 'demokrati'], 150, threshold, parties)
    expect(trend.polls.map((p) => p.seats)).toEqual([75, 75, 75])
    expect(trend.months).toEqual([
      { monthKey: '2026-11', seats: 75, pollCount: 2 },
      { monthKey: '2026-12', seats: 75, pollCount: 1 },
    ])
  })

  it('is empty for an empty coalition', () => {
    expect(computeCoalitionTrend([poll('a-1', '2026-11-05', { smer: 50 })], [], 150, threshold, parties))
      .toEqual({ polls: [], months: [] })
  })
})
