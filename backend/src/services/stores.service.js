const { Store, StoreProduct, Product, Category } = require('../models');
const { Op } = require('sequelize');
const { Status } = require('../utils/constants');
const { createError, ErrorCodes } = require('../utils/errors');

class StoresService {
  async getStores(query = {}) {
    const where = { status: Status.ENABLED };

    const stores = await Store.findAll({
      where,
      order: [['id', 'ASC']],
      attributes: ['id', 'name', 'address', 'geo_lat', 'geo_lng', 'phone', 'open_time', 'close_time'],
    });

    // Calculate distance if user location provided
    if (query.lat && query.lng) {
      const userLat = parseFloat(query.lat);
      const userLng = parseFloat(query.lng);

      return stores.map((store) => {
        const distance = this.calculateDistance(
          userLat, userLng,
          parseFloat(store.geo_lat), parseFloat(store.geo_lng)
        );
        return {
          ...store.toJSON(),
          distance: Math.round(distance),
        };
      }).sort((a, b) => a.distance - b.distance);
    }

    return stores;
  }

  async getStoreById(id) {
    const store = await Store.findOne({
      where: { id, status: Status.ENABLED },
      attributes: ['id', 'name', 'address', 'geo_lat', 'geo_lng', 'phone', 'open_time', 'close_time'],
    });

    if (!store) {
      throw createError(ErrorCodes.STORE_NOT_FOUND);
    }

    return store;
  }

  async getStoreProducts(storeId, query = {}) {
    const store = await Store.findByPk(storeId);
    if (!store) {
      throw createError(ErrorCodes.STORE_NOT_FOUND);
    }

    const where = {
      store_id: storeId,
      status: Status.ENABLED,
    };

    const include = [{
      model: Product,
      as: 'product',
      where: { status: Status.ENABLED },
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name'],
      }],
    }];

    if (query.categoryId) {
      include[0].where.category_id = query.categoryId;
    }

    const storeProducts = await StoreProduct.findAll({
      where,
      include,
      order: [[{ model: Product, as: 'product' }, 'sort', 'ASC']],
    });

    return storeProducts.map((sp) => ({
      id: sp.product.id,
      name: sp.product.name,
      description: sp.product.description,
      image_url: sp.product.image_url,
      price: sp.price,
      base_price: sp.product.base_price,
      specs: sp.product.specs,
      is_featured: sp.product.is_featured,
      is_new: sp.product.is_new,
      stock: sp.stock,
      category: sp.product.category,
    }));
  }

  // Haversine formula to calculate distance between two points
  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000; // Earth radius in meters
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  toRad(deg) {
    return deg * (Math.PI / 180);
  }
}

module.exports = new StoresService();
