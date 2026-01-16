const Router = require('koa-router');
const usersController = require('../controllers/users.controller');
const { auth } = require('../middlewares/auth');
const { validate, Joi } = require('../middlewares/validate');

const router = new Router();

const updateProfileSchema = {
  body: Joi.object({
    nickname: Joi.string().max(64),
    avatar_url: Joi.string().uri().max(255),
  }),
};

router.get('/me', auth(), usersController.getMe);
router.patch('/me', auth(), validate(updateProfileSchema), usersController.updateMe);

module.exports = router;
