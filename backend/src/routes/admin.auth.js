const Router = require('@koa/router')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { env } = require('../config/env')
const { AppError } = require('../utils/errors')

const router = new Router({ prefix: '/admin' })

// 模拟管理员账号（生产环境应从数据库读取）
const ADMIN_USERS = [
  {
    id: 1,
    username: 'admin',
    password: bcrypt.hashSync('admin123', 10),
    name: '管理员',
    role: 'admin',
  },
]

// 管理员登录
router.post('/login', async (ctx) => {
  const { username, password } = ctx.request.body

  const admin = ADMIN_USERS.find((u) => u.username === username)
  if (!admin) {
    throw new AppError(401, '用户名或密码错误')
  }

  const isValid = await bcrypt.compare(password, admin.password)
  if (!isValid) {
    throw new AppError(401, '用户名或密码错误')
  }

  const token = jwt.sign(
    { id: admin.id, role: admin.role, isAdmin: true },
    env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  ctx.body = {
    code: 0,
    data: {
      token,
      user: {
        id: admin.id,
        name: admin.name,
        role: admin.role,
      },
    },
  }
})

// 管理员认证中间件
const adminAuth = async (ctx, next) => {
  const authHeader = ctx.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(401, '请先登录')
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET)
    if (!decoded.isAdmin) {
      throw new AppError(403, '无管理员权限')
    }
    ctx.state.admin = decoded
    await next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError(401, '登录已过期')
    }
    throw new AppError(401, '无效的登录凭证')
  }
}

// 获取管理员信息
router.get('/info', adminAuth, async (ctx) => {
  const admin = ADMIN_USERS.find((u) => u.id === ctx.state.admin.id)
  ctx.body = {
    code: 0,
    data: {
      id: admin.id,
      name: admin.name,
      role: admin.role,
    },
  }
})

module.exports = { router, adminAuth }
