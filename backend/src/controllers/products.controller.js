const productsService = require('../services/products.service');

class ProductsController {
  async getProducts(ctx) {
    const result = await productsService.getProducts(ctx.query);
    ctx.body = {
      success: true,
      data: result,
    };
  }

  async getProduct(ctx) {
    const product = await productsService.getProductById(ctx.params.id);
    ctx.body = {
      success: true,
      data: product,
    };
  }

  async getFeatured(ctx) {
    const products = await productsService.getFeaturedProducts();
    ctx.body = {
      success: true,
      data: products,
    };
  }

  async getNew(ctx) {
    const products = await productsService.getNewProducts();
    ctx.body = {
      success: true,
      data: products,
    };
  }
}

module.exports = new ProductsController();
