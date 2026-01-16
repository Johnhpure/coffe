const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  order_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  product_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  product_name: {
    type: DataTypes.STRING(128),
    allowNull: false,
  },
  product_image: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  // Spec snapshot: cup_size, temperature, sugar_level
  specs: {
    type: DataTypes.JSON,
    allowNull: true,
  },
}, {
  tableName: 'order_items',
  timestamps: true,
  updatedAt: false,
  indexes: [
    { fields: ['order_id'] },
  ],
});

module.exports = OrderItem;
