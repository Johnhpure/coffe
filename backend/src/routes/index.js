const Router = require('koa-router');

const authRoutes = require('./auth');
const usersRoutes = require('./users');
const storesRoutes = require('./stores');
const categoriesRoutes = require('./categories');
const productsRoutes = require('./products');
const ordersRoutes = require('./orders');
const couponsRoutes = require('./coupons');
const paymentsRoutes = require('./payments');

const router = new Router({
  prefix: '/api/v1',
});

// Mount routes
router.use('/auth', authRoutes.routes(), authRoutes.allowedMethods());
router.use('/users', usersRoutes.routes(), usersRoutes.allowedMethods());
router.use('/stores', storesRoutes.routes(), storesRoutes.allowedMethods());
router.use('/categories', categoriesRoutes.routes(), categoriesRoutes.allowedMethods());
router.use('/products', productsRoutes.routes(), productsRoutes.allowedMethods());
router.use('/orders', ordersRoutes.routes(), ordersRoutes.allowedMethods());
router.use('/coupons', couponsRoutes.routes(), couponsRoutes.allowedMethods());
router.use('/payments', paymentsRoutes.routes(), paymentsRoutes.allowedMethods());

module.exports = router;
