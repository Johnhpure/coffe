const Router = require('koa-router');
const productsController = require('../controllers/products.controller');
const { validate, Joi, schemas } = require('../middlewares/validate');

const router = new Router();

const listProductsSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    pageSize: Joi.number().integer().min(1).max(100).default(20),
    categoryId: Joi.number().integer().positive(),
    isFeatured: Joi.boolean(),
    isNew: Joi.boolean(),
  }),
};

router.get('/', validate(listProductsSchema), productsController.getProducts);
router.get('/featured', productsController.getFeatured);
router.get('/new', productsController.getNew);
router.get('/:id', productsController.getProduct);

module.exports = router;
