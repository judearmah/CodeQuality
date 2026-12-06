import { Link } from 'react-router-dom'
import { calculateTotals, formatAmount } from '../utils/totals'

function GroupSummaryCard({ group }) {
  const { _id, name, amount, frequency, ownerId } = group
  const totals = calculateTotals({ ...group, members: group.members ?? [] })
  const memberCount = typeof group.memberCount === 'number' ? group.memberCount : totals.memberCount
  const ownerEmail = typeof ownerId === 'object' && ownerId !== null ? ownerId.email : null

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:border-emerald-300 hover:shadow-md">
      <h2 className="text-xl font-semibold text-slate-900">{name}</h2>
      <p className="mt-1 text-sm text-slate-600">
        {formatAmount(amount)} {frequency} &middot; {memberCount}{' '}
        {memberCount === 1 ? 'member' : 'members'}
      </p>
      {ownerEmail && (
        <p className="mt-1 truncate text-xs text-slate-500">Owner: {ownerEmail}</p>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-slate-500">Total collected</dt>
          <dd className="font-semibold text-emerald-700">{formatAmount(totals.totalCollected)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Still due</dt>
          <dd className="font-semibold text-amber-700">{formatAmount(totals.totalDue)}</dd>
        </div>
      </dl>

      <div className="mt-4">
        <p className="text-sm font-medium text-slate-700">{totals.progressText}</p>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label={`${name} contributions paid`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={totals.percentPaid}
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${totals.percentPaid}%` }}
          />
        </div>
      </div>

      <Link
        to={`/groups/${_id}`}
        className="mt-5 inline-block self-start rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
      >
        View {name}
      </Link>
    </article>
  )
}

export default GroupSummaryCard
