const Router = require('koa-router');
const storesController = require('../controllers/stores.controller');
const { validate, Joi, schemas } = require('../middlewares/validate');

const router = new Router();

const listStoresSchema = {
  query: Joi.object({
    lat: Joi.number().min(-90).max(90),
    lng: Joi.number().min(-180).max(180),
  }),
};

const storeProductsSchema = {
  params: Joi.object({
    id: schemas.id,
  }),
  query: Joi.object({
    categoryId: Joi.number().integer().positive(),
  }),
};

router.get('/', validate(listStoresSchema), storesController.getStores);
router.get('/:id', storesController.getStore);
router.get('/:id/products', validate(storeProductsSchema), storesController.getStoreProducts);

module.exports = router;
