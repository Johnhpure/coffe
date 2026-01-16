const { Category } = require('../models');
const { Status } = require('../utils/constants');

class CategoriesService {
  async getCategories() {
    return Category.findAll({
      where: { status: Status.ENABLED },
      order: [['sort', 'ASC']],
      attributes: ['id', 'name', 'icon', 'sort'],
    });
  }
}

module.exports = new CategoriesService();
