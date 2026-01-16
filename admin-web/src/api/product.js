import request from '@/utils/request'

// 获取商品列表
export function getProducts(params) {
  return request.get('/admin/products', { params })
}

// 获取商品详情
export function getProduct(id) {
  return request.get(`/admin/products/${id}`)
}

// 创建商品
export function createProduct(data) {
  return request.post('/admin/products', data)
}

// 更新商品
export function updateProduct(id, data) {
  return request.put(`/admin/products/${id}`, data)
}

// 删除商品
export function deleteProduct(id) {
  return request.delete(`/admin/products/${id}`)
}

// 更新商品状态（上架/下架）
export function updateProductStatus(id, status) {
  return request.patch(`/admin/products/${id}/status`, { status })
}
