import request from '@/utils/request'

// 获取订单列表
export function getOrders(params) {
  return request.get('/admin/orders', { params })
}

// 获取订单详情
export function getOrder(id) {
  return request.get(`/admin/orders/${id}`)
}

// 更新订单状态
export function updateOrderStatus(id, status) {
  return request.patch(`/admin/orders/${id}/status`, { status })
}

// 取消订单
export function cancelOrder(id, reason) {
  return request.post(`/admin/orders/${id}/cancel`, { reason })
}

// 退款
export function refundOrder(id, amount, reason) {
  return request.post(`/admin/orders/${id}/refund`, { amount, reason })
}

// 获取订单统计
export function getOrderStats(params) {
  return request.get('/admin/orders/stats', { params })
}
