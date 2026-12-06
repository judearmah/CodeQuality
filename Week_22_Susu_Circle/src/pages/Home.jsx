import { Link } from 'react-router-dom'
import DataGate from '../components/DataGate'
import { calculateTotals, formatAmount } from '../utils/totals'

function Home({ groups, status, error, onRetry }) {
  return (
    <div>
      <section className="rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome to Susu Circle</h1>
        <p className="mt-3 max-w-2xl text-lg text-slate-600">
          A susu is a savings group where members contribute regularly and take turns receiving the pot.
          Keep track of who has paid, who is still due, and how much has been collected.
        </p>
        <Link
          to="/groups"
          className="mt-6 inline-block rounded-md bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          View all groups
        </Link>
      </section>

      <section aria-labelledby="overview-title" className="mt-8">
        <h2 id="overview-title" className="mb-4 text-lg font-semibold text-slate-900">
          At a glance
        </h2>
        <DataGate status={status} error={error} onRetry={onRetry}>
          <HomeStats groups={groups} />
        </DataGate>
      </section>
    </div>
  )
}

function HomeStats({ groups }) {
  const totals = groups.map(calculateTotals)
  const memberCount = totals.reduce((sum, t) => sum + t.memberCount, 0)
  const collected = totals.reduce((sum, t) => sum + t.totalCollected, 0)
  const due = totals.reduce((sum, t) => sum + t.totalDue, 0)

  const stats = [
    { label: 'Groups', value: groups.length },
    { label: 'Members', value: memberCount },
    { label: 'Collected', value: formatAmount(collected) },
    { label: 'Still due', value: formatAmount(due) },
  ]

  return (
    <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <dt className="text-sm text-slate-500">{stat.label}</dt>
          <dd className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default Home
