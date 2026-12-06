import GroupSummaryCard from './GroupSummaryCard'

function GroupList({ groups }) {
  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-lg font-medium text-slate-700">No groups yet</p>
        <p className="mt-1 text-slate-500">When you join or create a susu group, it will show up here.</p>
      </div>
    )
  }

  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {groups.map((group) => (
        <li key={group._id}>
          <GroupSummaryCard group={group} />
        </li>
      ))}
    </ul>
  )
}

export default GroupList
