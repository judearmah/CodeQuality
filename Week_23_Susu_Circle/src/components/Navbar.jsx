import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/groups', label: 'Groups', end: true },
  { to: '/groups/mine', label: 'My Groups', end: true },
]

function linkClasses({ isActive }) {
  const base =
    'rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-white'
  return isActive
    ? `${base} bg-emerald-900 text-white`
    : `${base} text-emerald-100 hover:bg-emerald-600 hover:text-white`
}

function Navbar({ user, onLogout }) {
  return (
    <nav aria-label="Main navigation">
      <ul className="flex flex-wrap items-center gap-2">
        {links.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end={link.end} className={linkClasses}>
              {link.label}
            </NavLink>
          </li>
        ))}
        {user ? (
          <>
            <li className="px-2 text-sm text-emerald-100">Hi, {user.name}</li>
            <li>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-md border border-emerald-400 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Log out
              </button>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/login" className={linkClasses}>
              Log in
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  )
}

export default Navbar
