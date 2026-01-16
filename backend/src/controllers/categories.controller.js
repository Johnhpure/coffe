const categoriesService = require('../services/categories.service');

class CategoriesController {
  async getCategories(ctx) {
    const categories = await categoriesService.getCategories();
    ctx.body = {
      success: true,
      data: categories,
    };
  }
}

module.exports = new CategoriesController();
