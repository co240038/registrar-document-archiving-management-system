// F2: the oldest and newest year present in the archive. Input values are the
// raw year strings used by the system ("1980-1981", "2024") and may be null,
// empty or malformed; nothing here throws.
export interface YearRange {
  oldest: number
  newest: number
}

const MIN_YEAR = 1800

export function parseYear(value: unknown, maxYear = new Date().getFullYear() + 1): number | null {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value >= MIN_YEAR && value <= maxYear ? value : null
  }
  if (typeof value !== 'string') return null
  const match = value.match(/\b(1[89]\d{2}|20\d{2})\b/)
  if (!match) return null
  const year = Number(match[1])
  if (year < MIN_YEAR || year > maxYear) return null
  return year
}

export function computeYearRange(values: unknown[] | null | undefined, maxYear = new Date().getFullYear() + 1): YearRange | null {
  if (!Array.isArray(values)) return null
  const years = values
    .map((value) => parseYear(value, maxYear))
    .filter((year): year is number => year !== null)
  if (years.length === 0) return null
  return { oldest: Math.min(...years), newest: Math.max(...years) }
}

export function formatYearRange(range: YearRange | null): string {
  if (!range) return 'No documents yet'
  return range.oldest === range.newest ? String(range.oldest) : `${range.oldest} to ${range.newest}`
}

export interface DecadeCount {
  /** Decade start year, or -1 for values with no usable year. */
  decade: number
  label: string
  count: number
}

/** Groups raw year values into decades for the dashboard chart. Empty decades
 *  between the oldest and newest are included so the bars have no gaps. */
export function computeDecadeCounts(values: unknown[] | null | undefined): DecadeCount[] {
  if (!Array.isArray(values)) return []

  const counts = new Map<number, number>()
  let noYear = 0

  for (const value of values) {
    const year = parseYear(value)
    if (year === null) {
      noYear += 1
      continue
    }
    const decade = Math.floor(year / 10) * 10
    counts.set(decade, (counts.get(decade) ?? 0) + 1)
  }

  if (counts.size === 0) {
    return noYear > 0 ? [{ decade: -1, label: 'No year', count: noYear }] : []
  }

  const decades = [...counts.keys()]
  const oldest = Math.min(...decades)
  const newest = Math.max(...decades)
  const result: DecadeCount[] = []

  for (let decade = oldest; decade <= newest; decade += 10) {
    result.push({ decade, label: `${decade}s`, count: counts.get(decade) ?? 0 })
  }

  if (noYear > 0) {
    result.push({ decade: -1, label: 'No year', count: noYear })
  }

  return result
}
