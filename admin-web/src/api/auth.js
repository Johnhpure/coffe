import request from '@/utils/request'

// 管理员登录（使用手机号+密码模式）
export function adminLogin(data) {
  return request.post('/admin/login', data)
}

// 获取当前管理员信息
export function getAdminInfo() {
  return request.get('/admin/info')
}

// 修改密码
export function changePassword(data) {
  return request.put('/admin/password', data)
}
