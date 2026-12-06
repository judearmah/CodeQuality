import { Link } from 'react-router-dom'
import PaginatedGroupsView from '../components/PaginatedGroupsView'

function MyGroupsPage({ user, members, contributions }) {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Groups</h1>
          <p className="mt-1 text-sm text-slate-600">
            Savings circles created by {user ? user.email : 'your account'}.
          </p>
        </div>
        {user && (
          <Link
            to="/groups/new"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Create group
          </Link>
        )}
      </div>

      {!user ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-lg font-medium text-slate-700">Sign in to view your groups</p>
          <p className="mt-1 text-slate-500">
            Log in to see the susu circles you own and manage them.
          </p>
          <Link
            to="/login"
            className="mt-4 inline-block rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Log in
          </Link>
        </div>
      ) : (
        <PaginatedGroupsView
          endpoint="/groups/mine"
          members={members}
          contributions={contributions}
        />
      )}
    </div>
  )
}

export default MyGroupsPage
