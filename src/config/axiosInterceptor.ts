import axios from 'axios'
import { CONFIG } from './appConfig'
import { refreshAuthToken } from '../helpers/client/refreshAuthToken.helper'
import { clearCurrentUser } from '../redux/client/auth.redux'
import { store, persistor } from '../redux/store'
import { reconnectIfNeeded } from '../socket/socket'
import { attachAuthRefreshInterceptor } from './createAuthRefreshInterceptor'

const axiosInterceptor = axios.create({
  baseURL: CONFIG.API_HOST,
  withCredentials: true,
})

attachAuthRefreshInterceptor(axiosInterceptor, {
  refreshUrlKeyword: '/auth/refresh',
  loginUrlKeyword: '/auth/login',
  ignoreBanned: true,
  onRefresh: refreshAuthToken,
  onRefreshSuccess: reconnectIfNeeded,
  onRefreshFailure: async () => {
    store.dispatch(clearCurrentUser())
    await persistor.purge()
  },
})

export default axiosInterceptor