import request from '@/utils/request'

// 获取分类列表
export function getCategories(params) {
  return request.get('/admin/categories', { params })
}

// 获取分类详情
export function getCategory(id) {
  return request.get(`/admin/categories/${id}`)
}

// 创建分类
export function createCategory(data) {
  return request.post('/admin/categories', data)
}

// 更新分类
export function updateCategory(id, data) {
  return request.put(`/admin/categories/${id}`, data)
}

// 删除分类
export function deleteCategory(id) {
  return request.delete(`/admin/categories/${id}`)
}

// 更新分类排序
export function updateCategorySortOrder(id, sortOrder) {
  return request.patch(`/admin/categories/${id}/sort`, { sort_order: sortOrder })
}
