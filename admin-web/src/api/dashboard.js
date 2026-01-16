import request from '@/utils/request'

// 获取仪表盘数据
export function getDashboardData() {
  return request.get('/admin/dashboard')
}

// 获取销售趋势
export function getSalesTrend(params) {
  return request.get('/admin/dashboard/sales-trend', { params })
}

// 获取热销商品
export function getTopProducts(params) {
  return request.get('/admin/dashboard/top-products', { params })
}

// 获取门店销售排行
export function getStoreRanking(params) {
  return request.get('/admin/dashboard/store-ranking', { params })
}
