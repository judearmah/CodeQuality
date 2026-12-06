import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'All notes', end: true },
  { to: '/pinned', label: 'Pinned', end: false },
  { to: '/team', label: 'Team', end: false },
]

function linkClasses({ isActive }) {
  const base =
    'rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-white'
  return isActive
    ? `${base} bg-indigo-900 text-white`
    : `${base} text-indigo-100 hover:bg-indigo-500 hover:text-white`
}

function Navbar() {
  return (
    <nav aria-label="Main navigation">
      <ul className="flex gap-1">
        {links.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end={link.end} className={linkClasses}>
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default Navbar
