import { defineStore } from 'pinia'
import { getStores } from '@/api/store'

export const useAppStore = defineStore('app', {
  state: () => ({
    currentStore: null,
    location: null,
    stores: [],
    systemInfo: null,
  }),

  getters: {
    hasLocation: (state) => !!state.location,
    hasStore: (state) => !!state.currentStore,
  },

  actions: {
    // Get current location
    async getLocation() {
      try {
        const [, res] = await uni.getLocation({
          type: 'gcj02',
        })
        if (res) {
          this.location = {
            lat: res.latitude,
            lng: res.longitude,
          }
          return this.location
        }
      } catch (error) {
        console.error('Get location failed:', error)
        return null
      }
    },

    // Fetch stores
    async fetchStores() {
      try {
        const params = this.location
          ? { lat: this.location.lat, lng: this.location.lng }
          : {}
        this.stores = await getStores(params)

        // Auto select nearest store
        if (this.stores.length > 0 && !this.currentStore) {
          this.currentStore = this.stores[0]
        }

        return this.stores
      } catch (error) {
        console.error('Fetch stores failed:', error)
        return []
      }
    },

    // Switch store
    switchStore(store) {
      this.currentStore = store
    },

    // Get system info
    async getSystemInfo() {
      try {
        const info = uni.getSystemInfoSync()
        this.systemInfo = info
        return info
      } catch (error) {
        console.error('Get system info failed:', error)
        return null
      }
    },

    // Initialize app
    async init() {
      await this.getSystemInfo()
      await this.getLocation()
      await this.fetchStores()
    },
  },
})
