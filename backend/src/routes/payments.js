const Router = require('koa-router');
const paymentsController = require('../controllers/payments.controller');
const { auth } = require('../middlewares/auth');
const { validate, Joi } = require('../middlewares/validate');

const router = new Router();

const prepaySchema = {
  body: Joi.object({
    orderId: Joi.number().integer().positive().required(),
  }),
};

const querySchema = {
  query: Joi.object({
    outTradeNo: Joi.string().required(),
  }),
};

const simulateSchema = {
  body: Joi.object({
    outTradeNo: Joi.string().required(),
  }),
};

const refundSchema = {
  body: Joi.object({
    orderId: Joi.number().integer().positive().required(),
    amount: Joi.number().positive(),
    reason: Joi.string().max(255),
  }),
};

router.post('/prepay', auth(), validate(prepaySchema), paymentsController.prepay);
router.post('/notify', paymentsController.notify);
router.get('/query', validate(querySchema), paymentsController.query);
router.post('/simulate', auth(), validate(simulateSchema), paymentsController.simulate);
router.post('/refund', auth(), validate(refundSchema), paymentsController.refund);

module.exports = router;
