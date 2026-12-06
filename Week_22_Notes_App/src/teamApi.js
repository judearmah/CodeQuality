import axios from 'axios'

export const TEAM_TOKEN_STORAGE_KEY = 'team_auth_token'

const teamApi = axios.create({
  baseURL: import.meta.env.VITE_TEAM_API_URL || 'http://localhost:4001',
  timeout: 15000,
})

teamApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(TEAM_TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

teamApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || ''
    const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')
    if (error.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TEAM_TOKEN_STORAGE_KEY)
      window.dispatchEvent(new Event('team-auth:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default teamApi
