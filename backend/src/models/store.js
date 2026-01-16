const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Store = sequelize.define('Store', {
  id: {
    type: DataTypes.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(128),
    allowNull: false,
  },
  address: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  geo_lat: {
    type: DataTypes.DECIMAL(10, 6),
    allowNull: true,
  },
  geo_lng: {
    type: DataTypes.DECIMAL(10, 6),
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  open_time: {
    type: DataTypes.STRING(10),
    allowNull: true,
    defaultValue: '07:00',
  },
  close_time: {
    type: DataTypes.STRING(10),
    allowNull: true,
    defaultValue: '22:00',
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
  },
}, {
  tableName: 'stores',
  indexes: [
    { fields: ['status'] },
  ],
});

module.exports = Store;
