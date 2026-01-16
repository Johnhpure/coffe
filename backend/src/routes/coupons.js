const Router = require('koa-router');
const couponsController = require('../controllers/coupons.controller');
const { auth } = require('../middlewares/auth');
const { validate, Joi } = require('../middlewares/validate');

const router = new Router();

const claimSchema = {
  body: Joi.object({
    couponId: Joi.number().integer().positive().required(),
  }),
};

router.get('/', couponsController.getAvailable);
router.post('/claim', auth(), validate(claimSchema), couponsController.claim);
router.get('/mine', auth(), couponsController.getUserCoupons);

module.exports = router;
