import { formatDate } from '../utils/dates'
import { getPayoutOrder } from '../utils/payoutOrder'
import { formatAmount } from '../utils/totals'

function PayoutOrder({ group }) {
  const schedule = getPayoutOrder(group)
  const pot = schedule.length > 0 ? schedule[0].payoutAmount : 0

  return (
    <section
      aria-labelledby="payout-order-title"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="payout-order-title" className="text-xl font-semibold text-slate-900">
        Payout order
      </h2>

      {schedule.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">
          Add members to see the payout rotation.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-slate-600">
            Members take turns receiving the {formatAmount(pot)} pot ({group.frequency}).
          </p>
          <ol className="mt-3 divide-y divide-slate-100">
            {schedule.map((entry) => (
              <li
                key={entry.memberId ?? entry.position}
                className="flex items-center justify-between gap-3 py-2 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-800">
                    {entry.position}
                  </span>
                  <span className="min-w-0 break-words text-slate-700">
                    {entry.memberName}
                    <span className="block text-xs text-slate-500">
                      {entry.payoutDate ? formatDate(entry.payoutDate) : 'Date unavailable'}
                    </span>
                  </span>
                </div>
                <span className="shrink-0 font-semibold text-emerald-700">
                  {formatAmount(entry.payoutAmount)}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  )
}

export default PayoutOrder
