import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { storageKeys } from '@/constants/storageKeys'
import { useAuthStore } from '@/stores/authStore'
import type { AuthTokens } from '@/types/auth'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '/api'

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

export const httpClient = axios.create({
  baseURL,
  withCredentials: true,
})

export const tokenClient = axios.create({
  baseURL,
  withCredentials: true,
})

interface RefreshTokenResponse {
  accessToken: string
  refreshToken: string
}

let refreshPromise: Promise<AuthTokens> | null = null

const getTokens = () => {
  const storeTokens = useAuthStore.getState().tokens
  if (storeTokens?.accessToken) return storeTokens

  if (typeof window === 'undefined') return null

  const raw = window.localStorage.getItem(storageKeys.auth)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as { state?: { tokens?: AuthTokens | null } }
    return parsed.state?.tokens ?? null
  } catch {
    return null
  }
}

const extractBearerToken = (authorizationHeader?: string | null) => {
  if (!authorizationHeader) return null

  const match = authorizationHeader.match(/^Bearer\s+(.+)$/i)
  return match?.[1] ?? null
}

const refreshAccessToken = async (refreshToken: string): Promise<AuthTokens> => {
  if (refreshPromise) {
    return refreshPromise
  }

  refreshPromise = tokenClient
    .post<RefreshTokenResponse>('/auth/refresh', { refreshToken })
    .then(({ data }) => {
      const newTokens: AuthTokens = {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      }

      useAuthStore.getState().updateTokens(newTokens)
      return newTokens
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const tokens = getTokens()

  if (tokens?.accessToken) {
    config.headers.set('Authorization', `Bearer ${tokens.accessToken}`)
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status
    const originalRequest = error.config as RetryableRequestConfig | undefined

    if (status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error)
    }

    originalRequest._retry = true
    const tokens = getTokens()
    const failedToken = extractBearerToken(
      originalRequest.headers.get?.('Authorization') ??
        (originalRequest.headers.Authorization as string | undefined) ??
        null,
    )

    if (!tokens?.refreshToken) {
      return Promise.reject(error)
    }

    if (failedToken && tokens.accessToken && failedToken !== tokens.accessToken) {
      try {
        const newTokens = await refreshAccessToken(tokens.refreshToken)
        originalRequest.headers.set('Authorization', `Bearer ${newTokens.accessToken}`)
        return httpClient(originalRequest)
      } catch {
        return Promise.reject(error)
      }
    }

    try {
      const newTokens = await refreshAccessToken(tokens.refreshToken)
      originalRequest.headers.set('Authorization', `Bearer ${newTokens.accessToken}`)
      return httpClient(originalRequest)
    } catch {
      useAuthStore.getState().clearSession()
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(storageKeys.auth)
        window.dispatchEvent(new CustomEvent('auth:logout'))
      }

      return Promise.reject(error)
    }
  },
)
