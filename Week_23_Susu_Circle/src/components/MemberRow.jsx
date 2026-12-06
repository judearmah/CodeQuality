function MemberRow({ member, onTogglePaid, onRemove, disabled }) {
  const labelClasses = member.paid
    ? 'bg-emerald-100 text-emerald-800'
    : 'bg-amber-100 text-amber-800'

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2">
      <span className="min-w-0 break-words text-slate-700">{member.name}</span>
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${labelClasses}`}>
          {member.paid ? 'Paid' : 'Pending'}
        </span>
        <button
          type="button"
          onClick={onTogglePaid}
          disabled={disabled}
          aria-label={member.paid ? `Mark ${member.name} as pending` : `Mark ${member.name} as paid`}
          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-500 hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {member.paid ? 'Mark pending' : 'Mark paid'}
        </button>
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Remove ${member.name}`}
          className="rounded-md px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          &#x2715;
        </button>
      </div>
    </li>
  )
}

export default MemberRow
