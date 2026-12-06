import { Link } from 'react-router-dom'
import PaginatedGroupsView from '../components/PaginatedGroupsView'

function GroupsPage({ user, members, contributions }) {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">All groups</h1>
        {user ? (
          <Link
            to="/groups/new"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Create group
          </Link>
        ) : (
          <Link
            to="/login"
            className="rounded-md border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Log in to create a group
          </Link>
        )}
      </div>
      <PaginatedGroupsView endpoint="/groups" members={members} contributions={contributions} />
    </div>
  )
}

export default GroupsPage
