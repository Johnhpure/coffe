import request from '@/utils/request'

// 获取优惠券列表
export function getCoupons(params) {
  return request.get('/admin/coupons', { params })
}

// 获取优惠券详情
export function getCoupon(id) {
  return request.get(`/admin/coupons/${id}`)
}

// 创建优惠券
export function createCoupon(data) {
  return request.post('/admin/coupons', data)
}

// 更新优惠券
export function updateCoupon(id, data) {
  return request.put(`/admin/coupons/${id}`, data)
}

// 删除优惠券
export function deleteCoupon(id) {
  return request.delete(`/admin/coupons/${id}`)
}

// 获取优惠券使用统计
export function getCouponStats(id) {
  return request.get(`/admin/coupons/${id}/stats`)
}
