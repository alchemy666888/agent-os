// USD per million tokens, in Preferences order (miss, hit, output).
// https://api-docs.deepseek.com/quick_start/pricing
export const peakRates = new Map([
  ['deepseek-flash', [0.30, 0.006, 1.20]],
  ['deepseek-v4-pro', [1.32, 0.044, 3.96]]
])

// Inclusive MMDD ranges from holiday-cn/{year}.json (isOffDay).
// Both potential peak windows fall on the same calendar date in UTC and China.
const holidays = new Map([
  [2026, [[101,103],[215,223],[404,406],[501,505],[619,621],[925,927],[1001,1007]]],
  [2027, [[101,103],[205,213],[403,405],[501,505],[609,609],[915,915],[1001,1007]]]
])

export function period(sentAt) {
  if (!Number.isFinite(sentAt)) return 'Time unavailable'
  const date = new Date(sentAt)
  const hour = date.getUTCHours()
  if (date.getUTCDay() % 6 === 0 || !((hour >= 1 && hour < 4) || (hour >= 6 && hour < 10))) {
    return 'Off-peak'
  }
  const ranges = holidays.get(date.getUTCFullYear())
  if (!ranges) return 'Holiday calendar unavailable'
  const day = (date.getUTCMonth() + 1) * 100 + date.getUTCDate()
  return ranges.some(([start,end]) => day >= start && day <= end) ? 'Off-peak' : 'Peak'
}

export function quote({model, sentAt, usage}, override) {
  const rates = override ?? peakRates.get(model)
  const label = override ? 'Fixed rate' : rates ? period(sentAt) : 'No rates'
  if (!usage || !rates || (!override && label !== 'Peak' && label !== 'Off-peak')) return {label}
  const [miss, hit, output] = rates
  if (usage.cached == null && miss !== hit) return {label}
  const hits = usage.cached ?? 0
  const total = (usage.input - hits) * miss + hits * hit + usage.output * output
  return {label, cost: total * (label === 'Off-peak' ? 0.5 : 1) / 1e6}
}
