const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  category_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING(128),
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING(512),
    allowNull: true,
  },
  image_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  base_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  // Specs JSON: cup_sizes, temperatures, sugar_levels
  specs: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {
      cup_sizes: [
        { name: 'Tall', price_delta: 0 },
        { name: 'Grande', price_delta: 4 },
        { name: 'Venti', price_delta: 7 },
      ],
      temperatures: ['Hot', 'Iced'],
      sugar_levels: ['Standard', 'Less Sugar', 'No Sugar'],
    },
  },
  is_featured: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  is_new: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  sort: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
  },
}, {
  tableName: 'products',
  indexes: [
    { fields: ['category_id'] },
    { fields: ['status'] },
    { fields: ['is_featured'] },
  ],
});

module.exports = Product;
