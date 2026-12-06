import { Link } from 'react-router-dom'
import Navbar from './Navbar'

function Header({ user, onLogout }) {
  return (
    <header className="border-b border-emerald-800 bg-emerald-700 text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-6">
        <Link
          to="/"
          className="rounded text-2xl font-bold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Susu Circle
        </Link>
        <Navbar user={user} onLogout={onLogout} />
      </div>
    </header>
  )
}

export default Header
