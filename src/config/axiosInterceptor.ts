import axios from 'axios'
import { enqueueSnackbar } from 'notistack'
import { CONFIG } from './appConfig'
import { refreshAuthToken } from '../helpers/client/refreshAuthToken.helper'
import { clearCurrentUser } from '../redux/client/auth.redux'
import { store, persistor } from '../redux/store'
import { connectSocket } from '../socket/socket'

const axiosInterceptor = axios.create({
  baseURL: CONFIG.API_HOST,
  withCredentials: true,
})

let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: unknown) => void
  reject: (reason?: any) => void
}> = []

const processQueue = (error: any = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve()
    }
  })
  failedQueue = []
}

axiosInterceptor.interceptors.response.use(
  (res) => res,
  async (error: any) => {
    const originalRequest = error?.config

    if (!originalRequest) {
      enqueueSnackbar('An unknown error occurred.', { variant: 'error' })
      return Promise.reject(error)
    }

    const isUnauthorized = error.response?.status === 401
    const isRefreshRequest = originalRequest.url?.includes('/auth/refresh')
    const isLoginRequest = originalRequest.url?.includes('/auth/login')
    const message =
      error.response?.data?.message || error.message || 'An error occurred'

    const isBanned = error.response?.data?.isBanned
    if (isBanned) {
      return Promise.reject(error)
    }

    if (isRefreshRequest) {
      return Promise.reject(error)
    }

    if (!isUnauthorized || isLoginRequest) {
      enqueueSnackbar(message, { variant: 'error' })
      return Promise.reject(error)
    }

    if (originalRequest._retry) {
      enqueueSnackbar('Session expired. Please sign in again.', {
        variant: 'error',
      })
      return Promise.reject(error)
    }

    originalRequest._retry = true

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: () => resolve(axiosInterceptor(originalRequest)),
          reject,
        })
      })
    }

    isRefreshing = true

    try {
      await refreshAuthToken()
      connectSocket() // Kết nối lại socket sau khi refresh token thành công
      processQueue()
      return axiosInterceptor(originalRequest)

    } catch (refreshError: any) {

      processQueue(refreshError)

      enqueueSnackbar(
        refreshError?.response?.data?.message ||
        'Session expired. Please sign in again.',
        { variant: 'error' }
      )

      store.dispatch(clearCurrentUser())
      await persistor.purge()

      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

export default axiosInterceptor