const Router = require('koa-router');
const categoriesController = require('../controllers/categories.controller');

const router = new Router();

router.get('/', categoriesController.getCategories);

module.exports = router;
