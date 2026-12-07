import { describe, it, expect } from 'vitest'
import type { Party } from '../../data/types.ts'
import type { MonthlyAggregate } from '../../core/aggregation/index.ts'
import { sortPartiesByLatestAverage } from './partyOrder.ts'

const party = (id: string, order: number): Party => ({
  id,
  name: id,
  shortName: id,
  color: '#000',
  order,
})

const month = (monthKey: string, results: Record<string, number>): MonthlyAggregate => ({
  month: monthKey,
  monthKey,
  pollCount: 1,
  results,
})

const ids = (ps: Party[]) => ps.map((p) => p.id)

describe('sortPartiesByLatestAverage', () => {
  const parties = [party('a', 1), party('b', 2), party('c', 3), party('d', 4), party('e', 5)]

  it('zoradí podľa priemeru z posledného mesiaca, nie podľa staršieho', () => {
    const aggs = [
      month('2026-11', { a: 10, b: 20, c: 5 }),
      month('2026-10', { a: 30, b: 1, c: 2 }),
    ]
    expect(ids(sortPartiesByLatestAverage(parties.slice(0, 3), aggs))).toEqual(['b', 'a', 'c'])
  })

  it('strany bez merania v poslednom mesiaci idú za merané, potom nikdy nemerané podľa order', () => {
    const aggs = [
      month('2026-10', { d: 40, a: 3 }),
      month('2026-11', { a: 10, b: 20 }),
    ]
    expect(ids(sortPartiesByLatestAverage(parties, aggs))).toEqual(['b', 'a', 'd', 'c', 'e'])
  })

  it('bez prieskumov zachová order', () => {
    expect(ids(sortPartiesByLatestAverage([...parties].reverse(), []))).toEqual(ids(parties))
  })
})
