import { defineStore } from 'pinia'
import { wxLogin, getProfile, updateProfile } from '@/api/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: uni.getStorageSync('token') || '',
    userInfo: null,
    isLoggedIn: false,
  }),

  getters: {
    hasToken: (state) => !!state.token,
  },

  actions: {
    // WeChat login
    async login() {
      try {
        const [, res] = await uni.login({ provider: 'weixin' })
        if (res.code) {
          const data = await wxLogin(res.code)
          this.token = data.token
          this.userInfo = data.user
          this.isLoggedIn = true
          uni.setStorageSync('token', data.token)
          return data
        }
      } catch (error) {
        console.error('Login failed:', error)
        throw error
      }
    },

    // Fetch user profile
    async fetchProfile() {
      if (!this.token) return null
      try {
        const user = await getProfile()
        this.userInfo = user
        this.isLoggedIn = true
        return user
      } catch (error) {
        console.error('Fetch profile failed:', error)
        return null
      }
    },

    // Update profile
    async updateProfile(data) {
      try {
        const user = await updateProfile(data)
        this.userInfo = { ...this.userInfo, ...user }
        return user
      } catch (error) {
        console.error('Update profile failed:', error)
        throw error
      }
    },

    // Logout
    logout() {
      this.token = ''
      this.userInfo = null
      this.isLoggedIn = false
      uni.removeStorageSync('token')
    },

    // Check login status
    async checkLogin() {
      if (this.token) {
        await this.fetchProfile()
      }
    },
  },
})
