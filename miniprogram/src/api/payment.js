import { get, post } from '@/utils/request'

// Create prepay
export const createPrepay = (orderId) => post('/payments/prepay', { orderId })

// Query payment status
export const queryPayment = (outTradeNo) => get('/payments/query', { outTradeNo })

// Simulate payment (sandbox)
export const simulatePayment = (outTradeNo) => post('/payments/simulate', { outTradeNo })

// Get coupons
export const getCoupons = () => get('/coupons')

// Claim coupon
export const claimCoupon = (couponId) => post('/coupons/claim', { couponId })

// Get my coupons
export const getMyCoupons = (status) => get('/coupons/mine', { status })
