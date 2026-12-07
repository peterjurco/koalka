import type { Party, PartyId } from '../../data/types.ts'
import type { MonthlyAggregate } from '../../core/aggregation/index.ts'

/**
 * Orders parties by their average in the latest month with polls, highest first.
 * A party not measured that month (e.g. PS after it joined a joint list) goes after the
 * measured ones, ranked by its own latest monthly average; a party never polled goes last.
 * Ties keep the configured `order`.
 */
export function sortPartiesByLatestAverage(
  parties: Party[],
  monthlyAggregates: MonthlyAggregate[],
): Party[] {
  const months = [...monthlyAggregates].sort((a, b) => b.monthKey.localeCompare(a.monthKey))
  const latest = months[0]?.results ?? {}

  const lastKnown = (id: PartyId): number | undefined => {
    for (const m of months) {
      const v = m.results[id]
      if (v !== undefined) return v
    }
    return undefined
  }

  const rank = (p: Party): [number, number] => {
    const now = latest[p.id]
    if (now !== undefined) return [0, now]
    const before = lastKnown(p.id)
    return before !== undefined ? [1, before] : [2, 0]
  }

  return [...parties]
    .map((p) => ({ p, r: rank(p) }))
    .sort((a, b) => a.r[0] - b.r[0] || b.r[1] - a.r[1] || a.p.order - b.p.order)
    .map(({ p }) => p)
}
