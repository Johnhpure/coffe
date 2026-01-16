const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { UserCouponStatus } = require('../utils/constants');

const UserCoupon = sequelize.define('UserCoupon', {
  id: {
    type: DataTypes.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  code: {
    type: DataTypes.STRING(32),
    allowNull: false,
    unique: true,
  },
  user_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  coupon_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: UserCouponStatus.UNUSED,
  },
  assigned_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  used_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  order_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: true,
  },
}, {
  tableName: 'user_coupons',
  indexes: [
    { fields: ['user_id'] },
    { fields: ['coupon_id'] },
    { fields: ['status'] },
  ],
});

module.exports = UserCoupon;
