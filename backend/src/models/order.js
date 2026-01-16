const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { OrderStatus, PayStatus, PickupType } = require('../utils/constants');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  order_no: {
    type: DataTypes.STRING(32),
    allowNull: false,
    unique: true,
  },
  user_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  store_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: OrderStatus.CREATED,
  },
  pay_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: PayStatus.UNPAID,
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  discount_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  pay_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  pickup_type: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: PickupType.SELF_PICKUP,
  },
  pickup_code: {
    type: DataTypes.STRING(10),
    allowNull: true,
  },
  remark: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  coupon_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: true,
  },
  paid_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  canceled_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'orders',
  indexes: [
    { fields: ['user_id'] },
    { fields: ['store_id'] },
    { fields: ['status'] },
    { fields: ['pay_status'] },
    { fields: ['created_at'] },
  ],
});

module.exports = Order;
