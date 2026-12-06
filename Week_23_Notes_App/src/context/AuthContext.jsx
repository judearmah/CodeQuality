import { useEffect, useState } from 'react'
import api, { TOKEN_STORAGE_KEY } from '../api'
import { AuthContext } from './AuthContextObject'
import { getErrorMessage } from '../utils/getErrorMessage'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '')
  const [user, setUser] = useState(null)
  const [isLoadingUser, setIsLoadingUser] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),
  )

  useEffect(() => {
    function handleUnauthorized() {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      setToken('')
      setUser(null)
      setIsLoadingUser(false)
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  useEffect(() => {
    if (!token) {
      setIsLoadingUser(false)
      return undefined
    }

    let cancelled = false
    setIsLoadingUser(true)

    api
      .get('/auth/me')
      .then(({ data }) => {
        if (!cancelled) {
          setUser(data)
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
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
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
      const meResponse = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${data.token}` },
      })
      setToken(data.token)
      setUser(meResponse.data)
      return { ok: true }
    } catch (caught) {
      return { ok: false, error: getErrorMessage(caught, 'Could not log in.') }
    }
  }

  async function register(email, password) {
    try {
      await api.post('/auth/register', { email, password })
      return await login(email, password)
    } catch (caught) {
      return { ok: false, error: getErrorMessage(caught, 'Could not register.') }
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
    setUser(null)
    setIsLoadingUser(false)
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoadingUser,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
