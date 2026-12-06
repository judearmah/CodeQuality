import { useMemo, useState } from 'react'
import DataGate from './DataGate'
import GroupList from './GroupList'
import useFetch from '../hooks/useFetch'

const PAGE_LIMIT = 6

const SORT_CHOICES = [
  { value: 'oldest', label: 'Oldest first' },
  { value: 'newest', label: 'Newest first' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: '-name', label: 'Name (Z–A)' },
  { value: 'amount', label: 'Amount (low–high)' },
  { value: '-amount', label: 'Amount (high–low)' },
]

function PaginatedGroupsView({ endpoint, members = [], contributions = [] }) {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('oldest')
  const [page, setPage] = useState(1)

  const queryUrl = useMemo(() => {
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (sort) params.set('sort', sort)
    params.set('page', String(page))
    params.set('limit', String(PAGE_LIMIT))
    return `${endpoint}?${params.toString()}`
  }, [endpoint, search, sort, page])

  const { data, loading, error, refetch } = useFetch(queryUrl, {
    groups: [],
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  })

  const status = error ? 'error' : loading ? 'loading' : 'ready'

  const groups = useMemo(() => {
    const rows = data?.groups ?? []
    return rows.map((group) => ({
      ...group,
      members: members.filter((member) => String(member.groupId) === String(group._id)),
      contributions: contributions.filter((item) => String(item.groupId) === String(group._id)),
    }))
  }, [data, members, contributions])

  const total = data?.total ?? 0
  const currentPage = data?.page ?? page
  const totalPages = data?.totalPages ?? 1
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

  function handleSearchSubmit(event) {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput)
  }

  function handleClearSearch() {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  function handleSortChange(event) {
    setSort(event.target.value)
    setPage(1)
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <label htmlFor="group-search" className="sr-only">
            Search groups by name
          </label>
          <input
            id="group-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search groups by name…"
            className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm hover:border-emerald-500 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </form>

        <div className="flex items-center gap-2">
          <label htmlFor="group-sort" className="text-sm font-medium text-slate-600">
            Sort
          </label>
          <select
            id="group-sort"
            value={sort}
            onChange={handleSortChange}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 hover:border-emerald-500 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {SORT_CHOICES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataGate status={status} error={error} onRetry={refetch}>
        <GroupList groups={groups} />

        {total > 0 && (
          <nav
            aria-label="Groups pagination"
            className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4"
          >
            <p className="text-sm text-slate-500">
              Page <span className="font-medium text-slate-800">{currentPage}</span> of{' '}
              <span className="font-medium text-slate-800">{totalPages}</span> &middot; {total}{' '}
              {total === 1 ? 'group' : 'groups'}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  aria-current={num === currentPage ? 'page' : undefined}
                  className={
                    num === currentPage
                      ? 'rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white'
                      : 'rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50'
                  }
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </nav>
        )}
      </DataGate>
    </div>
  )
}

export default PaginatedGroupsView
