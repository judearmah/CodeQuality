import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import useTeamAuth from '../hooks/useTeamAuth'

function TeamProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, isLoadingUser } = useTeamAuth()
  const location = useLocation()

  if (isLoadingUser) {
    return (
      <div
        role="status"
        className="animate-pulse rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500"
      >
        Checking Team Directory session...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/team/login" replace state={{ from: location }} />
  }

  if (requireAdmin && !isAdmin) {
    return (
      <section className="mx-auto max-w-lg rounded-xl border border-amber-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-700">403 Forbidden</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">You need admin access</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your account has the <span className="font-semibold">member</span> role. Only admins can add,
          edit, or delete people in the Team Directory.
        </p>
        <Link
          to="/team"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Back to Team Directory
        </Link>
      </section>
    )
  }

  return children || <Outlet />
}

export default TeamProtectedRoute
