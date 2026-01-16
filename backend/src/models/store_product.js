const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StoreProduct = sequelize.define('StoreProduct', {
  id: {
    type: DataTypes.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  store_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  product_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 999,
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
  },
}, {
  tableName: 'store_products',
  indexes: [
    { unique: true, fields: ['store_id', 'product_id'] },
    { fields: ['store_id'] },
    { fields: ['product_id'] },
    { fields: ['status'] },
  ],
});

module.exports = StoreProduct;
