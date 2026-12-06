import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DataGate from '../components/DataGate'
import NoteForm from '../components/NoteForm'
import NoteList from '../components/NoteList'
import useAuth from '../hooks/useAuth'
import useNotes from '../hooks/useNotes'

function NotesPage() {
  const {
    notes,
    tags,
    page,
    totalPages,
    totalNotes,
    setPage,
    search,
    setSearch,
    selectedTag,
    setSelectedTag,
    onlyMine,
    setOnlyMine,
    addNote,
    clearAll,
    isKeySaving,
  } = useNotes()
  const { isAuthenticated } = useAuth()
  const [lastAddedId, setLastAddedId] = useState(null)
  const [searchInput, setSearchInput] = useState(search)

  const lastAdded = notes.find((note) => note._id === lastAddedId)
  const isClearing = isKeySaving('clear')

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

  async function handleAddNote(values) {
    const newId = await addNote(values)
    if (newId !== null) setLastAddedId(newId)
    return newId !== null
  }

  function clearSearch() {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  function handleTagChange(event) {
    setSelectedTag(event.target.value)
    setPage(1)
  }

  function handleToggleMine(mine) {
    setOnlyMine(mine)
    setPage(1)
  }

  const pageNumbers = Array.from({ length: Math.max(1, totalPages) }, (_, index) => index + 1)

  return (
    <DataGate>
      <div className="space-y-6">
        <h1 className="sr-only">All notes</h1>
        <NoteForm onSubmit={handleAddNote} />

        {lastAdded && (
          <p role="status" className="rounded-md bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
            Added &ldquo;{lastAdded.title}&rdquo; to your notes.{' '}
            <Link
              to={`/note/${lastAdded._id}`}
              className="font-medium underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              View note
            </Link>
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <form onSubmit={(event) => event.preventDefault()} className="flex flex-1 flex-wrap items-center gap-2">
            <label htmlFor="search-notes" className="sr-only">
              Search notes by title
            </label>
            <input
              id="search-notes"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search notes by title..."
              className="w-full max-w-xs rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            {searchInput && (
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Clear
              </button>
            )}

            {tags.length > 0 && (
              <div>
                <label htmlFor="filter-tag" className="sr-only">
                  Filter by tag
                </label>
                <select
                  id="filter-tag"
                  value={selectedTag}
                  onChange={handleTagChange}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  <option value="">All tags</option>
                  {tags.map((tag) => (
                    <option key={tag._id} value={tag._id}>
                      {tag.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {isAuthenticated && (
              <div className="inline-flex rounded-md border border-slate-300 bg-white p-0.5 text-sm">
                <button
                  type="button"
                  onClick={() => handleToggleMine(false)}
                  className={`rounded px-2.5 py-1 font-medium ${
                    !onlyMine ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:text-indigo-700'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleMine(true)}
                  className={`rounded px-2.5 py-1 font-medium ${
                    onlyMine ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:text-indigo-700'
                  }`}
                >
                  Mine
                </button>
              </div>
            )}
          </form>

          {notes.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              disabled={isClearing}
              className="self-end rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-red-400 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              {isClearing ? 'Saving...' : 'Clear all'}
            </button>
          )}
        </div>

        <NoteList
          notes={notes}
          emptyMessage={search ? `No notes matching "${search}"` : 'No notes yet'}
        />

        {totalPages > 1 && (
          <nav aria-label="Notes pagination" className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-sm text-slate-600">
              Page {page} of {totalPages} ({totalNotes} total)
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  aria-current={num === page ? 'page' : undefined}
                  className={`rounded-md border px-3 py-1.5 text-sm font-medium ${
                    num === page
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700'
                  }`}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </nav>
        )}
      </div>
    </DataGate>
  )
}

export default NotesPage
