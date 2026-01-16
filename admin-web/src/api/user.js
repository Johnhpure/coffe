import request from '@/utils/request'

// 获取用户列表
export function getUsers(params) {
  return request.get('/admin/users', { params })
}

// 获取用户详情
export function getUser(id) {
  return request.get(`/admin/users/${id}`)
}

// 获取用户订单列表
export function getUserOrders(id, params) {
  return request.get(`/admin/users/${id}/orders`, { params })
}

// 禁用/启用用户
export function updateUserStatus(id, status) {
  return request.patch(`/admin/users/${id}/status`, { status })
}
