import { Link } from 'react-router-dom'
import Navbar from './Navbar'
import useNotes from '../hooks/useNotes'
import useAuth from '../hooks/useAuth'

function Header() {
  const { notes, status } = useNotes()
  const { user, logout } = useAuth()
  const isReady = status === 'ready'
  const pinnedCount = notes.filter((note) => note.pinned).length

  return (
    <header className="border-b border-indigo-800 bg-indigo-600 text-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-6">
        <div className="flex items-baseline gap-4">
          <Link
            to="/"
            className="rounded text-2xl font-bold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {isReady ? `Notes (${notes.length})` : 'Notes'}
          </Link>
          {isReady && <p className="text-indigo-100">{pinnedCount} pinned</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Navbar />
          {user ? (
            <div className="flex items-center gap-2 border-l border-indigo-400/60 pl-3 text-sm">
              <span className="text-indigo-100">Hello, {user.email}</span>
              <button
                type="button"
                onClick={logout}
                className="rounded-md bg-indigo-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
