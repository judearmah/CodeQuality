export function formatAmount(amount) {
  return `GH\u20B5${amount.toLocaleString('en-GH')}`
}

// Totals are worked out from the members every time. They are never stored.
export function calculateTotals(group) {
  const { amount, members } = group
  const paidCount = members.filter((member) => member.paid).length
  const memberCount = members.length

  return {
    paidCount,
    memberCount,
    totalCollected: amount * paidCount,
    totalDue: amount * (memberCount - paidCount),
    pot: amount * memberCount,
    percentPaid: memberCount === 0 ? 0 : Math.round((paidCount / memberCount) * 100),
    progressText: `${paidCount} of ${memberCount} ${memberCount === 1 ? 'member' : 'members'} paid`,
  }
}
