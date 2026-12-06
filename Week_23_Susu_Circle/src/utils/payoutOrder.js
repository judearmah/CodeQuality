import { isValidDate } from './dates.js'
import { FREQUENCIES } from './validation.js'

function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Advances a YYYY-MM-DD start date by roundIndex weekly or monthly rounds.
// Monthly rounds clamp to the last day of the target month (e.g. Jan 31 -> Feb 28).
export function addRoundToDate(startDate, frequency, roundIndex) {
  if (!isValidDate(startDate) || !FREQUENCIES.includes(frequency)) return null
  if (!Number.isInteger(roundIndex) || roundIndex < 0) return null

  const [year, month, day] = startDate.split('-').map(Number)

  if (frequency === 'weekly') {
    return toISODate(new Date(year, month - 1, day + roundIndex * 7))
  }

  const totalMonths = month - 1 + roundIndex
  const targetYear = year + Math.floor(totalMonths / 12)
  const targetMonth = totalMonths % 12
  // JS Date rolls overflow days into the next month (e.g. Feb 31 -> Mar 3), so clamp to the month's last day.
  const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate()
  return toISODate(new Date(targetYear, targetMonth, Math.min(day, lastDay)))
}

// Builds the payout rotation in member order; totals are always derived, never stored.
export function getPayoutOrder(group) {
  if (!group || !Array.isArray(group.members) || group.members.length === 0) {
    return []
  }

  const numericAmount = Number(group.amount)
  const safeAmount = Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 0
  const pot = safeAmount * group.members.length

  return group.members.map((member, index) => ({
    position: index + 1,
    memberId: member._id ?? member.id,
    memberName: String(member.name ?? '').trim() || 'Unnamed member',
    payoutDate: addRoundToDate(group.startDate, group.frequency, index),
    payoutAmount: pot,
  }))
}
