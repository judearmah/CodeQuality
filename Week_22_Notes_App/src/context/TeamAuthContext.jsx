import { useEffect, useState } from 'react'
import teamApi, { TEAM_TOKEN_STORAGE_KEY } from '../teamApi'
import { TeamAuthContext } from './TeamAuthContextObject'
import { getErrorMessage } from '../utils/getErrorMessage'

export function TeamAuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TEAM_TOKEN_STORAGE_KEY) || '')
  const [user, setUser] = useState(null)
  const [isLoadingUser, setIsLoadingUser] = useState(() =>
    Boolean(localStorage.getItem(TEAM_TOKEN_STORAGE_KEY)),
  )

  useEffect(() => {
    function handleUnauthorized() {
      localStorage.removeItem(TEAM_TOKEN_STORAGE_KEY)
      setToken('')
      setUser(null)
      setIsLoadingUser(false)
    }

    window.addEventListener('team-auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('team-auth:unauthorized', handleUnauthorized)
  }, [])

  useEffect(() => {
    if (!token) {
      setIsLoadingUser(false)
      return undefined
    }

    let cancelled = false
    setIsLoadingUser(true)

    teamApi
      .get('/auth/me')
      .then(({ data }) => {
        if (!cancelled) {
          setUser(data)
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TEAM_TOKEN_STORAGE_KEY)
          setToken('')
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingUser(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token])

  async function login(email, password) {
    try {
      const { data } = await teamApi.post('/auth/login', { email, password })
      localStorage.setItem(TEAM_TOKEN_STORAGE_KEY, data.token)
      const meResponse = await teamApi.get('/auth/me', {
        headers: { Authorization: `Bearer ${data.token}` },
      })
      setToken(data.token)
      setUser(meResponse.data)
      return { ok: true }
    } catch (caught) {
      return { ok: false, error: getErrorMessage(caught, 'Could not log in.') }
    }
  }

  async function register(email, password, role = 'member') {
    try {
      await teamApi.post('/auth/register', { email, password, role })
      return await login(email, password)
    } catch (caught) {
      return { ok: false, error: getErrorMessage(caught, 'Could not register.') }
    }
  }

  function logout() {
    localStorage.removeItem(TEAM_TOKEN_STORAGE_KEY)
    setToken('')
    setUser(null)
    setIsLoadingUser(false)
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isLoadingUser,
    login,
    register,
    logout,
  }

  return <TeamAuthContext.Provider value={value}>{children}</TeamAuthContext.Provider>
}
