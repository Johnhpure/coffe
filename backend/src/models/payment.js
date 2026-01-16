const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { PayStatus, PaymentProvider } = require('../utils/constants');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  order_id: {
    type: DataTypes.BIGINT.UNSIGNED,
    allowNull: false,
  },
  provider: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: PaymentProvider.WECHAT,
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: PayStatus.UNPAID,
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  out_trade_no: {
    type: DataTypes.STRING(32),
    allowNull: false,
    unique: true,
  },
  wx_prepay_id: {
    type: DataTypes.STRING(64),
    allowNull: true,
  },
  transaction_id: {
    type: DataTypes.STRING(64),
    allowNull: true,
    unique: true,
  },
  notify_raw: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  paid_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  refund_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  refund_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'payments',
  indexes: [
    { fields: ['order_id'] },
    { fields: ['status'] },
  ],
});

module.exports = Payment;
