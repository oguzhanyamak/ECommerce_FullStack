import type { AxiosError } from 'axios'

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<{ message?: string; title?: string }>
    const data = axiosError.response?.data
    if (typeof data?.message === 'string') return data.message
    if (typeof data?.title === 'string') return data.title

    const status = axiosError.response?.status
    if (status === 401) return 'Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.'
    if (status === 403) return 'Bu işlem için yetkiniz yok.'
  }

  return fallback
}
