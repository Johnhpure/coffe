// API base URL - change this in production
const BASE_URL = 'http://localhost:3000/api/v1'

// Request interceptor
const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token')

    uni.request({
      url: `${BASE_URL}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.header,
      },
      success: (res) => {
        if (res.statusCode === 200) {
          if (res.data.success) {
            resolve(res.data.data)
          } else {
            uni.showToast({
              title: res.data.error?.message || 'Request failed',
              icon: 'none',
            })
            reject(res.data.error)
          }
        } else if (res.statusCode === 401) {
          // Token expired, clear and redirect to login
          uni.removeStorageSync('token')
          uni.showToast({
            title: 'Please login again',
            icon: 'none',
          })
          reject({ code: 'UNAUTHORIZED', message: 'Please login' })
        } else {
          uni.showToast({
            title: res.data.error?.message || 'Request failed',
            icon: 'none',
          })
          reject(res.data.error || { message: 'Request failed' })
        }
      },
      fail: (err) => {
        uni.showToast({
          title: 'Network error',
          icon: 'none',
        })
        reject(err)
      },
    })
  })
}

export default request

export const get = (url, data) => request({ url, method: 'GET', data })
export const post = (url, data) => request({ url, method: 'POST', data })
export const put = (url, data) => request({ url, method: 'PUT', data })
export const patch = (url, data) => request({ url, method: 'PATCH', data })
export const del = (url, data) => request({ url, method: 'DELETE', data })
