import { get } from '@/utils/request'

// Get stores
export const getStores = (params) => get('/stores', params)

// Get store detail
export const getStore = (id) => get(`/stores/${id}`)

// Get store products
export const getStoreProducts = (id, params) => get(`/stores/${id}/products`, params)
