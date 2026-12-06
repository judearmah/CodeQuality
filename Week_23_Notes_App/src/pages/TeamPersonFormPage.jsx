import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import teamApi from '../teamApi'
import { getErrorMessage } from '../utils/getErrorMessage'

function TeamPersonFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [departments, setDepartments] = useState([])
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [email, setEmail] = useState('')
  const [department, setDepartment] = useState('')
  const [available, setAvailable] = useState(true)

  const [isLoading, setIsLoading] = useState(isEdit)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    teamApi
      .get('/departments')
      .then(({ data }) => {
        if (!cancelled && Array.isArray(data)) {
          setDepartments(data)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!isEdit) return undefined
    let cancelled = false
    setIsLoading(true)
    setError('')

    teamApi
      .get(`/people/${id}`)
      .then(({ data }) => {
        if (cancelled) return
        setName(data.name || '')
        setRole(data.role || '')
        setEmail(data.email || '')
        setDepartment(data.department?._id || data.department || '')
        setAvailable(Boolean(data.available))
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(getErrorMessage(caught, 'Could not load person details.'))
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id, isEdit])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const payload = {
      name: name.trim(),
      role: role.trim(),
      email: email.trim(),
      available,
      department: department || null,
    }

    try {
      if (isEdit) {
        await teamApi.patch(`/people/${id}`, payload)
      } else {
        await teamApi.post('/people', payload)
      }
      navigate('/team')
    } catch (caught) {
      setError(getErrorMessage(caught, 'Could not save person.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link
        to="/team"
        className="inline-block rounded text-sm font-medium text-indigo-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        &larr; Back to Team Directory
      </Link>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          {isEdit ? 'Edit person' : 'Add person'}
        </h1>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        {isLoading ? (
          <p className="mt-4 text-sm text-slate-500">Loading person...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="person-name" className="block text-sm font-medium text-slate-700">
                Name
              </label>
              <input
                id="person-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="person-role" className="block text-sm font-medium text-slate-700">
                Role / Title
              </label>
              <input
                id="person-role"
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Software Engineer"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="person-email" className="block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="person-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@team.local"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="person-dept" className="block text-sm font-medium text-slate-700">
                Department
              </label>
              <select
                id="person-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="">No department</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name} ({dept.location})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="person-available"
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="person-available" className="text-sm font-medium text-slate-700">
                Available
              </label>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {isSubmitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add person'}
              </button>
              <Link
                to="/team"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}

export default TeamPersonFormPage
