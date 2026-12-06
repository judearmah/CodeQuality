import axios from 'axios'

const TOKEN_KEY = 'susu_auth_token'
const USER_KEY = 'susu_auth_user'

export function getStoredAuth() {
  const token = localStorage.getItem(TOKEN_KEY)
  const rawUser = localStorage.getItem(USER_KEY)
  if (!token || !rawUser) return null
  try {
    return { token, user: JSON.parse(rawUser) }
  } catch {
    return null
  }
}

export function setStoredAuth({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

// One axios instance for the whole app. Every request is relative to this baseURL,
// so pages only write api.get('/groups'), api.post('/members', ...), and so on.
const api = axios.create({
  baseURL: import.meta.env?.VITE_API_URL,
  timeout: 8000,
})

// Attach the saved JWT token to every outgoing Axios request when logged in.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Turns any axios error into one short sentence a person can read.
export function getErrorMessage(error) {
  if (error.response) {
    if (typeof error.response.data?.error === 'string' && error.response.data.error.trim()) {
      return error.response.data.error
    }
    if (error.response.status >= 500) {
      return 'The server is having trouble right now. Please try again in a moment.'
    }
    return `The server answered with status ${error.response.status}.`
  }
  if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) {
    return 'The server took too long to answer. Please try again.'
  }
  if (error.request) {
    return 'Could not reach the server. Please check your connection and try again.'
  }
  return error.message || 'Something went wrong. Please try again.'
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new axios.CanceledError('Request canceled'))
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(timer)
      reject(new axios.CanceledError('Request canceled'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function isRetryableReadError(error) {
  if (axios.isCancel(error)) return false
  // Retrying only network/5xx errors on GET prevents double-submitting non-idempotent POST/PATCH/DELETE writes.
  if (!error.response) return true // Network error or timeout
  return error.response.status >= 500 // Transient server/gateway failure (e.g. 502/503)
}

/**
 * Performs a GET request with automatic retries for transient network/5xx errors.
 * Use ONLY for idempotent read requests — never for POST, PATCH, or DELETE.
 */
export async function getWithRetry(url, config = {}, retries = 2, delayMs = 600) {
  let lastError
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await api.get(url, config)
    } catch (error) {
      lastError = error
      const canRetry = attempt < retries && !config.signal?.aborted && isRetryableReadError(error)
      if (!canRetry) throw error
      await wait(delayMs * (attempt + 1), config.signal)
    }
  }
  throw lastError
}

export default api
