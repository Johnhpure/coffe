const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { CouponRuleType, Status } = require('../utils/constants');

const Coupon = sequelize.define('Coupon', {
  id: {
    type: DataTypes.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(64),
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  rule_type: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: CouponRuleType.FIXED,
  },
  rule_value: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  min_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  total_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: -1, // -1 means unlimited
  },
  used_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  start_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  end_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: Status.ENABLED,
  },
}, {
  tableName: 'coupons',
  indexes: [
    { fields: ['status'] },
    { fields: ['start_at', 'end_at'] },
  ],
});

module.exports = Coupon;
