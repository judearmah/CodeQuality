import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import useTeamAuth from '../hooks/useTeamAuth'

function TeamLoginPage({ initialMode = 'login' }) {
  const { isAuthenticated, isLoadingUser, login, register } = useTeamAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('member')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setMode(initialMode)
    setError('')
  }, [initialMode])

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/team'

  if (!isLoadingUser && isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const isRegister = mode === 'register'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const result = isRegister
      ? await register(email, password, role)
      : await login(email, password)

    setIsSubmitting(false)
    if (result.ok) {
      navigate(redirectTo, { replace: true })
    } else {
      setError(result.error)
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">
        {isRegister ? 'Create Team Directory account' : 'Team Directory Login'}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        {isRegister
          ? 'Register to browse the Team Directory.'
          : 'Sign in to view people and departments.'}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="team-email" className="block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="team-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@team.local"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="team-password" className="block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            id="team-password"
            type="password"
            required
            minLength={6}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {isRegister && (
          <div>
            <label htmlFor="team-role" className="block text-sm font-medium text-slate-700">
              Role
            </label>
            <select
              id="team-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="member">Member (view only)</option>
              <option value="admin">Admin (add, edit, delete)</option>
            </select>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}
        </button>
      </form>

      <div className="mt-4 text-center text-sm text-slate-600">
        {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
        <Link
          to={isRegister ? '/team/login' : '/team/register'}
          state={location.state}
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          {isRegister ? 'Log in' : 'Register'}
        </Link>
      </div>
    </section>
  )
}

export default TeamLoginPage
