import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import useTeamAuth from '../hooks/useTeamAuth'
import teamApi from '../teamApi'
import { getErrorMessage } from '../utils/getErrorMessage'

function TeamPage() {
  const { user, isAdmin, logout } = useTeamAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const search = searchParams.get('search') || ''
  const parsedPage = Number.parseInt(searchParams.get('page') || '1', 10)
  const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage

  const [departments, setDepartments] = useState([])
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [searchInput, setSearchInput] = useState(search)
  const [reloadKey, setReloadKey] = useState(0)

  const [peopleData, setPeopleData] = useState({ people: [], page: 1, pages: 1, total: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState('')

  const setSearch = useCallback(
    (nextSearch) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (nextSearch.trim()) {
            next.set('search', nextSearch.trim())
          } else {
            next.delete('search')
          }
          next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (nextPageOrUpdater) => {
      setSearchParams((prev) => {
        const current = Math.max(1, Number.parseInt(prev.get('page') || '1', 10) || 1)
        const resolved =
          typeof nextPageOrUpdater === 'function' ? nextPageOrUpdater(current) : nextPageOrUpdater
        const safePage = Math.max(1, Number.parseInt(String(resolved), 10) || 1)
        const next = new URLSearchParams(prev)
        if (safePage <= 1) {
          next.delete('page')
        } else {
          next.set('page', String(safePage))
        }
        return next
      })
    },
    [setSearchParams],
  )

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    const timerId = setTimeout(() => {
      if (searchInput.trim() !== search) {
        setSearch(searchInput.trim())
      }
    }, 250)
    return () => clearTimeout(timerId)
  }, [searchInput, search, setSearch])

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
    let cancelled = false

    async function loadPeople() {
      setIsLoading(true)
      setError('')
      try {
        const result = selectedDepartment
          ? await teamApi.get(`/departments/${selectedDepartment}/people`).then(({ data }) => {
              const list = Array.isArray(data) ? data : []
              const filtered = search
                ? list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
                : list
              return { people: filtered, page: 1, pages: 1, total: filtered.length }
            })
          : await (() => {
              const params = new URLSearchParams()
              params.set('page', String(page))
              if (search) params.set('search', search)
              return teamApi.get(`/people?${params.toString()}`).then(({ data }) => data)
            })()

        if (!cancelled) {
          setPeopleData({
            people: result.people ?? [],
            page: result.page ?? 1,
            pages: result.pages ?? 1,
            total: result.total ?? 0,
          })
        }
      } catch (caught) {
        if (cancelled) return
        setError(getErrorMessage(caught, 'Could not load team members.'))
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadPeople()

    return () => {
      cancelled = true
    }
  }, [selectedDepartment, search, page, reloadKey])

  async function handleDelete(person) {
    setDeletingId(person._id)
    setError('')
    try {
      await teamApi.delete(`/people/${person._id}`)
      setReloadKey((k) => k + 1)
    } catch (caught) {
      setError(getErrorMessage(caught, 'Could not delete person.'))
    } finally {
      setDeletingId('')
    }
  }

  const pageNumbers = Array.from({ length: Math.max(1, peopleData.pages) }, (_, idx) => idx + 1)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Team Directory</h1>
          <p className="text-sm text-slate-600">
            {peopleData.total} people found &middot; Signed in as {user?.email} ({user?.role})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <Link
              to="/team/new"
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              + Add person
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
          >
            Sign out of Team API
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="search-people" className="sr-only">
          Search people by name
        </label>
        <input
          id="search-people"
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search people by name..."
          className="w-full max-w-xs rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => {
              setSearchInput('')
              setSearch('')
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
          >
            Clear
          </button>
        )}

        <label htmlFor="filter-department" className="sr-only">
          Filter by department
        </label>
        <select
          id="filter-department"
          value={selectedDepartment}
          onChange={(e) => {
            setSelectedDepartment(e.target.value)
            setPage(1)
          }}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        >
          <option value="">All departments</option>
          {departments.map((dept) => (
            <option key={dept._id} value={dept._id}>
              {dept.name} ({dept.location})
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Try again
          </button>
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading team members...</p>
      ) : peopleData.people.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-lg font-medium text-slate-700">No people found</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {peopleData.people.map((person) => (
            <li key={person._id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-slate-900">{person.name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      person.available ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {person.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                {person.role && <p className="mt-1 text-sm text-slate-600">{person.role}</p>}
                {person.email && <p className="mt-1 text-xs text-slate-500">{person.email}</p>}
                {person.department?.name && (
                  <p className="mt-3 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                    {person.department.name}
                  </p>
                )}
              </div>

              {isAdmin && (
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <Link
                    to={`/team/${person._id}/edit`}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(person)}
                    disabled={deletingId === person._id}
                    className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    {deletingId === person._id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {!selectedDepartment && peopleData.pages > 1 && (
        <nav aria-label="Team pagination" className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-sm text-slate-600">
            Page {peopleData.page} of {peopleData.pages} ({peopleData.total} total)
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={peopleData.page <= 1}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPage(num)}
                aria-current={num === peopleData.page ? 'page' : undefined}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${
                  num === peopleData.page
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(peopleData.pages, p + 1))}
              disabled={peopleData.page >= peopleData.pages}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </div>
  )
}

export default TeamPage
