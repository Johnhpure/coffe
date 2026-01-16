const { Product, Category, StoreProduct } = require('../models');
const { Status } = require('../utils/constants');
const { createError, ErrorCodes } = require('../utils/errors');
const { parsePagination, formatPaginatedResponse } = require('../utils/pagination');

class ProductsService {
  async getProducts(query = {}) {
    const { offset, limit, page, pageSize } = parsePagination(query);

    const where = { status: Status.ENABLED };

    if (query.categoryId) {
      where.category_id = query.categoryId;
    }

    if (query.isFeatured) {
      where.is_featured = true;
    }

    if (query.isNew) {
      where.is_new = true;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name'],
      }],
      order: [['sort', 'ASC'], ['id', 'DESC']],
      offset,
      limit,
    });

    return formatPaginatedResponse(rows, count, { page, pageSize });
  }

  async getProductById(id) {
    const product = await Product.findOne({
      where: { id, status: Status.ENABLED },
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name'],
      }],
    });

    if (!product) {
      throw createError(ErrorCodes.PRODUCT_NOT_FOUND);
    }

    return product;
  }

  async getFeaturedProducts(limit = 6) {
    return Product.findAll({
      where: {
        status: Status.ENABLED,
        is_featured: true,
      },
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name'],
      }],
      order: [['sort', 'ASC']],
      limit,
    });
  }

  async getNewProducts(limit = 6) {
    return Product.findAll({
      where: {
        status: Status.ENABLED,
        is_new: true,
      },
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name'],
      }],
      order: [['created_at', 'DESC']],
      limit,
    });
  }
}

module.exports = new ProductsService();
