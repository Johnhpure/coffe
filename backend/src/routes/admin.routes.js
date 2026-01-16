const Router = require('@koa/router')
const { adminAuth } = require('./admin.auth')
const { Product, Category, Store, StoreProduct, Order, OrderItem, User, Coupon, UserCoupon } = require('../models')
const { Op } = require('sequelize')
const { sequelize } = require('../models')

const router = new Router({ prefix: '/admin' })

// 所有管理后台路由都需要管理员认证
router.use(adminAuth)

// ==================== 仪表盘 ====================

// 获取仪表盘数据
router.get('/dashboard', async (ctx) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [todayOrders, todaySales, totalUsers, totalProducts] = await Promise.all([
    Order.count({ where: { created_at: { [Op.gte]: today } } }),
    Order.sum('pay_amount', { where: { created_at: { [Op.gte]: today }, status: { [Op.gte]: 1 } } }),
    User.count(),
    Product.count({ where: { status: 1 } }),
  ])

  ctx.body = {
    code: 0,
    data: {
      todayOrders: todayOrders || 0,
      todaySales: todaySales || 0,
      totalUsers: totalUsers || 0,
      totalProducts: totalProducts || 0,
    },
  }
})

// ==================== 商品管理 ====================

// 获取商品列表
router.get('/products', async (ctx) => {
  const { page = 1, pageSize = 10, keyword, categoryId, status } = ctx.query
  const where = {}

  if (keyword) {
    where.name = { [Op.like]: `%${keyword}%` }
  }
  if (categoryId) {
    where.category_id = categoryId
  }
  if (status !== undefined && status !== '') {
    where.status = status
  }

  const { count, rows } = await Product.findAndCountAll({
    where,
    include: [{ model: Category, as: 'category', attributes: ['name'] }],
    order: [['created_at', 'DESC']],
    limit: parseInt(pageSize),
    offset: (parseInt(page) - 1) * parseInt(pageSize),
  })

  ctx.body = {
    code: 0,
    data: {
      list: rows.map((p) => ({
        ...p.toJSON(),
        category_name: p.category?.name,
      })),
      total: count,
    },
  }
})

// 获取商品详情
router.get('/products/:id', async (ctx) => {
  const product = await Product.findByPk(ctx.params.id)
  if (!product) {
    ctx.throw(404, '商品不存在')
  }
  ctx.body = { code: 0, data: product }
})

// 创建商品
router.post('/products', async (ctx) => {
  const product = await Product.create(ctx.request.body)
  ctx.body = { code: 0, data: product }
})

// 更新商品
router.put('/products/:id', async (ctx) => {
  const product = await Product.findByPk(ctx.params.id)
  if (!product) {
    ctx.throw(404, '商品不存在')
  }
  await product.update(ctx.request.body)
  ctx.body = { code: 0, data: product }
})

// 删除商品
router.delete('/products/:id', async (ctx) => {
  const product = await Product.findByPk(ctx.params.id)
  if (!product) {
    ctx.throw(404, '商品不存在')
  }
  await product.destroy()
  ctx.body = { code: 0, message: '删除成功' }
})

// 更新商品状态
router.patch('/products/:id/status', async (ctx) => {
  const product = await Product.findByPk(ctx.params.id)
  if (!product) {
    ctx.throw(404, '商品不存在')
  }
  await product.update({ status: ctx.request.body.status })
  ctx.body = { code: 0, data: product }
})

// ==================== 分类管理 ====================

// 获取分类列表
router.get('/categories', async (ctx) => {
  const categories = await Category.findAll({
    order: [['sort_order', 'ASC']],
    attributes: {
      include: [
        [
          sequelize.literal('(SELECT COUNT(*) FROM products WHERE products.category_id = Category.id)'),
          'product_count',
        ],
      ],
    },
  })
  ctx.body = { code: 0, data: categories }
})

// 创建分类
router.post('/categories', async (ctx) => {
  const category = await Category.create(ctx.request.body)
  ctx.body = { code: 0, data: category }
})

// 更新分类
router.put('/categories/:id', async (ctx) => {
  const category = await Category.findByPk(ctx.params.id)
  if (!category) {
    ctx.throw(404, '分类不存在')
  }
  await category.update(ctx.request.body)
  ctx.body = { code: 0, data: category }
})

// 删除分类
router.delete('/categories/:id', async (ctx) => {
  const category = await Category.findByPk(ctx.params.id)
  if (!category) {
    ctx.throw(404, '分类不存在')
  }
  // 检查是否有关联商品
  const productCount = await Product.count({ where: { category_id: ctx.params.id } })
  if (productCount > 0) {
    ctx.throw(400, '该分类下还有商品，无法删除')
  }
  await category.destroy()
  ctx.body = { code: 0, message: '删除成功' }
})

// ==================== 订单管理 ====================

// 获取订单列表
router.get('/orders', async (ctx) => {
  const { page = 1, pageSize = 10, orderNo, status, startDate, endDate } = ctx.query
  const where = {}

  if (orderNo) {
    where.order_no = { [Op.like]: `%${orderNo}%` }
  }
  if (status !== undefined && status !== '') {
    where.status = status
  }
  if (startDate && endDate) {
    where.created_at = {
      [Op.between]: [new Date(startDate), new Date(endDate + ' 23:59:59')],
    }
  }

  const { count, rows } = await Order.findAndCountAll({
    where,
    include: [
      { model: User, as: 'user', attributes: ['id', 'nickname', 'phone'] },
      { model: Store, as: 'store', attributes: ['id', 'name'] },
    ],
    order: [['created_at', 'DESC']],
    limit: parseInt(pageSize),
    offset: (parseInt(page) - 1) * parseInt(pageSize),
  })

  ctx.body = {
    code: 0,
    data: {
      list: rows.map((o) => ({
        ...o.toJSON(),
        user_name: o.user?.nickname,
        store_name: o.store?.name,
      })),
      total: count,
    },
  }
})

// 获取订单详情
router.get('/orders/:id', async (ctx) => {
  const order = await Order.findByPk(ctx.params.id, {
    include: [
      { model: User, as: 'user', attributes: ['id', 'nickname', 'phone'] },
      { model: Store, as: 'store', attributes: ['id', 'name', 'address'] },
      { model: OrderItem, as: 'items' },
    ],
  })

  if (!order) {
    ctx.throw(404, '订单不存在')
  }

  ctx.body = { code: 0, data: order }
})

// 更新订单状态
router.patch('/orders/:id/status', async (ctx) => {
  const order = await Order.findByPk(ctx.params.id)
  if (!order) {
    ctx.throw(404, '订单不存在')
  }
  await order.update({ status: ctx.request.body.status })
  ctx.body = { code: 0, data: order }
})

// 取消订单
router.post('/orders/:id/cancel', async (ctx) => {
  const order = await Order.findByPk(ctx.params.id)
  if (!order) {
    ctx.throw(404, '订单不存在')
  }
  if (order.status >= 4) {
    ctx.throw(400, '订单已完成，无法取消')
  }
  await order.update({ status: 5 }) // 已取消
  ctx.body = { code: 0, message: '订单已取消' }
})

// ==================== 门店管理 ====================

// 获取门店列表
router.get('/stores', async (ctx) => {
  const { keyword } = ctx.query
  const where = {}

  if (keyword) {
    where.name = { [Op.like]: `%${keyword}%` }
  }

  const stores = await Store.findAll({ where, order: [['id', 'ASC']] })
  ctx.body = { code: 0, data: stores }
})

// 获取门店详情
router.get('/stores/:id', async (ctx) => {
  const store = await Store.findByPk(ctx.params.id)
  if (!store) {
    ctx.throw(404, '门店不存在')
  }
  ctx.body = { code: 0, data: store }
})

// 创建门店
router.post('/stores', async (ctx) => {
  const store = await Store.create(ctx.request.body)
  ctx.body = { code: 0, data: store }
})

// 更新门店
router.put('/stores/:id', async (ctx) => {
  const store = await Store.findByPk(ctx.params.id)
  if (!store) {
    ctx.throw(404, '门店不存在')
  }
  await store.update(ctx.request.body)
  ctx.body = { code: 0, data: store }
})

// 删除门店
router.delete('/stores/:id', async (ctx) => {
  const store = await Store.findByPk(ctx.params.id)
  if (!store) {
    ctx.throw(404, '门店不存在')
  }
  await store.destroy()
  ctx.body = { code: 0, message: '删除成功' }
})

// 更新门店状态
router.patch('/stores/:id/status', async (ctx) => {
  const store = await Store.findByPk(ctx.params.id)
  if (!store) {
    ctx.throw(404, '门店不存在')
  }
  await store.update({ status: ctx.request.body.status })
  ctx.body = { code: 0, data: store }
})

// ==================== 优惠券管理 ====================

// 获取优惠券列表
router.get('/coupons', async (ctx) => {
  const { page = 1, pageSize = 10, keyword, type } = ctx.query
  const where = {}

  if (keyword) {
    where.name = { [Op.like]: `%${keyword}%` }
  }
  if (type) {
    where.type = type
  }

  const { count, rows } = await Coupon.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit: parseInt(pageSize),
    offset: (parseInt(page) - 1) * parseInt(pageSize),
  })

  ctx.body = {
    code: 0,
    data: { list: rows, total: count },
  }
})

// 获取优惠券详情
router.get('/coupons/:id', async (ctx) => {
  const coupon = await Coupon.findByPk(ctx.params.id)
  if (!coupon) {
    ctx.throw(404, '优惠券不存在')
  }
  ctx.body = { code: 0, data: coupon }
})

// 创建优惠券
router.post('/coupons', async (ctx) => {
  const coupon = await Coupon.create(ctx.request.body)
  ctx.body = { code: 0, data: coupon }
})

// 更新优惠券
router.put('/coupons/:id', async (ctx) => {
  const coupon = await Coupon.findByPk(ctx.params.id)
  if (!coupon) {
    ctx.throw(404, '优惠券不存在')
  }
  await coupon.update(ctx.request.body)
  ctx.body = { code: 0, data: coupon }
})

// 删除优惠券
router.delete('/coupons/:id', async (ctx) => {
  const coupon = await Coupon.findByPk(ctx.params.id)
  if (!coupon) {
    ctx.throw(404, '优惠券不存在')
  }
  await coupon.destroy()
  ctx.body = { code: 0, message: '删除成功' }
})

// ==================== 用户管理 ====================

// 获取用户列表
router.get('/users', async (ctx) => {
  const { page = 1, pageSize = 10, keyword } = ctx.query
  const where = {}

  if (keyword) {
    where[Op.or] = [
      { nickname: { [Op.like]: `%${keyword}%` } },
      { phone: { [Op.like]: `%${keyword}%` } },
    ]
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: {
      include: [
        [
          sequelize.literal('(SELECT COUNT(*) FROM orders WHERE orders.user_id = User.id)'),
          'order_count',
        ],
        [
          sequelize.literal('(SELECT COALESCE(SUM(pay_amount), 0) FROM orders WHERE orders.user_id = User.id AND orders.status >= 1)'),
          'total_spent',
        ],
        [
          sequelize.literal('(SELECT MAX(created_at) FROM orders WHERE orders.user_id = User.id)'),
          'last_order_at',
        ],
      ],
    },
    order: [['created_at', 'DESC']],
    limit: parseInt(pageSize),
    offset: (parseInt(page) - 1) * parseInt(pageSize),
  })

  ctx.body = {
    code: 0,
    data: { list: rows, total: count },
  }
})

// 获取用户详情
router.get('/users/:id', async (ctx) => {
  const user = await User.findByPk(ctx.params.id)
  if (!user) {
    ctx.throw(404, '用户不存在')
  }
  ctx.body = { code: 0, data: user }
})

// 获取用户订单
router.get('/users/:id/orders', async (ctx) => {
  const { page = 1, pageSize = 10 } = ctx.query

  const { count, rows } = await Order.findAndCountAll({
    where: { user_id: ctx.params.id },
    order: [['created_at', 'DESC']],
    limit: parseInt(pageSize),
    offset: (parseInt(page) - 1) * parseInt(pageSize),
  })

  ctx.body = {
    code: 0,
    data: { list: rows, total: count },
  }
})

module.exports = router
