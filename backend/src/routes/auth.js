const Router = require('koa-router');
const authController = require('../controllers/auth.controller');
const { auth } = require('../middlewares/auth');
const { validate, Joi } = require('../middlewares/validate');

const router = new Router();

// Login validation schema
const loginSchema = {
  body: Joi.object({
    code: Joi.string().required().messages({
      'any.required': 'WeChat login code is required',
    }),
  }),
};

// Bind phone validation schema
const bindPhoneSchema = {
  body: Joi.object({
    encryptedData: Joi.string(),
    iv: Joi.string(),
    phone: Joi.string().pattern(/^1[3-9]\d{9}$/),
  }).or('encryptedData', 'phone'),
};

// POST /api/v1/auth/login - WeChat login
router.post('/login', validate(loginSchema), authController.login);

// POST /api/v1/auth/refresh - Refresh token (requires auth)
router.post('/refresh', auth(), authController.refresh);

// POST /api/v1/auth/bind-phone - Bind phone number (requires auth)
router.post('/bind-phone', auth(), validate(bindPhoneSchema), authController.bindPhone);

module.exports = router;
