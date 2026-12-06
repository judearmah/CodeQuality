import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'notes_auth_token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || ''
    const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')
    if (error.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      window.dispatchEvent(new Event('auth:unauthorized'))
    }
    return Promise.reject(error)
  },
)

function isRetryableGetError(error) {
  if (axios.isCancel(error) || error.name === 'AbortError' || error.name === 'CanceledError') {
    return false
  }
  if (!error.response || error.code === 'ECONNABORTED') {
    return true
  }
  return error.response.status >= 500
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timerId = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timerId)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true },
    )
  })
}

// Retries transient GET failures only; mutations (POST/PATCH/DELETE) must never use this.
export async function getWithRetry(url, config = {}, retries = 2, delayMs = 500) {
  let attempt = 0
  while (true) {
    try {
      return await api.get(url, config)
    } catch (error) {
      if (attempt >= retries || !isRetryableGetError(error)) {
        throw error
      }
      attempt += 1
      await wait(delayMs * attempt, config.signal)
    }
  }
}

export default api
