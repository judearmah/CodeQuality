import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage } from '../api'
import Field from '../components/Field'

function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isRegister = mode === 'register'

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setError('')
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (isRegister && !values.name.trim()) {
      setError('Name is required.')
      return
    }
    if (!values.email.trim()) {
      setError('Email is required.')
      return
    }
    if (!values.password || values.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setSubmitting(true)
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login'
      const payload = isRegister
        ? { name: values.name.trim(), email: values.email.trim(), password: values.password }
        : { email: values.email.trim(), password: values.password }

      const response = await api.post(endpoint, payload)
      onAuthSuccess(response.data)
      navigate('/groups')
    } catch (caught) {
      setError(getErrorMessage(caught))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Link
        to="/groups"
        className="mb-4 inline-block rounded text-sm font-medium text-emerald-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        &larr; Back to groups
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <div className="mb-6 flex gap-2 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              !isRegister ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              isRegister ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Register
          </button>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {isRegister ? 'Create your account' : 'Member login'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isRegister
            ? 'Register to create susu groups and record contributions.'
            : 'Sign in to create groups, manage members, and record contributions.'}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {isRegister && (
            <Field
              id="auth-name"
              name="name"
              label="Full name"
              type="text"
              value={values.name}
              onChange={handleChange}
              placeholder="e.g. Ama Mensah"
              autoComplete="name"
            />
          )}
          <Field
            id="auth-email"
            name="email"
            label="Email"
            type="email"
            value={values.email}
            onChange={handleChange}
            placeholder="ama@susu.test"
            autoComplete="email"
          />
          <Field
            id="auth-password"
            name="password"
            label="Password"
            type="password"
            value={values.password}
            onChange={handleChange}
            placeholder="At least 6 characters"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          </button>
        </form>

        {!isRegister && (
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
            Demo member: <span className="font-medium text-slate-700">ama@susu.test</span> /{' '}
            <span className="font-medium text-slate-700">password123</span>
          </p>
        )}
      </div>
    </div>
  )
}

export default LoginPage
