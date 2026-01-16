const storesService = require('../services/stores.service');

class StoresController {
  async getStores(ctx) {
    const stores = await storesService.getStores(ctx.query);
    ctx.body = {
      success: true,
      data: stores,
    };
  }

  async getStore(ctx) {
    const store = await storesService.getStoreById(ctx.params.id);
    ctx.body = {
      success: true,
      data: store,
    };
  }

  async getStoreProducts(ctx) {
    const products = await storesService.getStoreProducts(ctx.params.id, ctx.query);
    ctx.body = {
      success: true,
      data: products,
    };
  }
}

module.exports = new StoresController();
