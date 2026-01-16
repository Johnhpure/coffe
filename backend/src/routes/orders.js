const Router = require('koa-router');
const ordersController = require('../controllers/orders.controller');
const { auth } = require('../middlewares/auth');
const { validate, Joi, schemas } = require('../middlewares/validate');

const router = new Router();

const createOrderSchema = {
  body: Joi.object({
    storeId: Joi.number().integer().positive().required(),
    items: Joi.array().items(Joi.object({
      productId: Joi.number().integer().positive().required(),
      quantity: Joi.number().integer().min(1).required(),
      specs: Joi.object({
        cup_size: Joi.string(),
        temperature: Joi.string(),
        sugar_level: Joi.string(),
      }),
    })).min(1).required(),
    couponCode: Joi.string(),
    pickupType: Joi.number().integer().valid(1, 2).default(1),
    remark: Joi.string().max(255),
  }),
};

const listOrdersSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    pageSize: Joi.number().integer().min(1).max(100).default(20),
    status: Joi.number().integer().min(0).max(6),
  }),
};

router.post('/', auth(), validate(createOrderSchema), ordersController.createOrder);
router.get('/', auth(), validate(listOrdersSchema), ordersController.getOrders);
router.get('/:id', auth(), ordersController.getOrder);
router.post('/:id/cancel', auth(), ordersController.cancelOrder);

module.exports = router;
