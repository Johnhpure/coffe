import { get, post } from '@/utils/request'

// Create order
export const createOrder = (data) => post('/orders', data)

// Get user orders
export const getOrders = (params) => get('/orders', params)

// Get order detail
export const getOrder = (id) => get(`/orders/${id}`)

// Cancel order
export const cancelOrder = (id) => post(`/orders/${id}/cancel`)
