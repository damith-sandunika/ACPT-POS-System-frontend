import axios from 'axios'
import { toast } from 'sonner'
import { STORAGE_KEYS } from './constants'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0
    const data = error.response?.data
    const requestUrl = error.config?.url || ''
    const isLoginRequest = requestUrl.includes('/auth/login')

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem(STORAGE_KEYS.TOKEN)
      localStorage.removeItem(STORAGE_KEYS.USER)
      window.dispatchEvent(new Event('pos:unauthorized'))
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }

    if (status === 403) {
      toast.error("You don't have permission to perform this action.")
    }

    const normalizedError = {
      status,
      error: data?.error || (status === 0 ? 'NETWORK_ERROR' : 'UNKNOWN_ERROR'),
      message:
        data?.message ||
        (status === 0
          ? 'Unable to reach the server. Please check your connection.'
          : 'An unexpected error occurred.'),
      details: Array.isArray(data?.details) ? data.details : [],
    }

    return Promise.reject(normalizedError)
  }
)

export default api
