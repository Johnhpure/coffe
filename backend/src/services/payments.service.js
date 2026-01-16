const { sequelize, Order, Payment } = require('../models');
const { OrderStatus, PayStatus } = require('../utils/constants');
const { createError, ErrorCodes } = require('../utils/errors');
const { generateOutTradeNo } = require('../utils/crypto');
const paymentConfig = require('../config/payment');
const { logger } = require('../middlewares/logger');

class PaymentsService {
  /**
   * Create prepay order for WeChat Pay
   */
  async createPrepay(userId, orderId) {
    const order = await Order.findOne({
      where: { id: orderId, user_id: userId },
    });

    if (!order) {
      throw createError(ErrorCodes.ORDER_NOT_FOUND);
    }

    if (order.pay_status === PayStatus.PAID) {
      throw createError(ErrorCodes.ORDER_ALREADY_PAID);
    }

    // Check if payment record exists
    let payment = await Payment.findOne({
      where: { order_id: orderId, status: PayStatus.UNPAID },
    });

    if (!payment) {
      payment = await Payment.create({
        order_id: orderId,
        amount: order.pay_amount,
        out_trade_no: generateOutTradeNo(),
        status: PayStatus.UNPAID,
      });
    }

    // In sandbox mode, return mock prepay data
    if (paymentConfig.isSandbox) {
      const timeStamp = Math.floor(Date.now() / 1000).toString();
      const nonceStr = paymentConfig.generateNonceStr();

      return {
        timeStamp,
        nonceStr,
        package: `prepay_id=wx_sandbox_${payment.out_trade_no}`,
        signType: 'MD5',
        paySign: paymentConfig.generateSign({
          appId: process.env.WX_APPID || 'wx_test_appid',
          timeStamp,
          nonceStr,
          package: `prepay_id=wx_sandbox_${payment.out_trade_no}`,
          signType: 'MD5',
        }),
        outTradeNo: payment.out_trade_no,
      };
    }

    // TODO: Implement real WeChat Pay unified order API
    // const result = await this.unifiedOrder(order, payment);
    // return result;

    throw createError(ErrorCodes.PAYMENT_FAILED, null, 'Real payment not implemented');
  }

  /**
   * Handle payment notification from WeChat
   */
  async handleNotify(xmlData) {
    // Parse XML notification
    // In production, verify signature and process payment

    // For sandbox testing, accept simulated callbacks
    const outTradeNo = xmlData.out_trade_no;
    const transactionId = xmlData.transaction_id || `SANDBOX_${Date.now()}`;

    const payment = await Payment.findOne({
      where: { out_trade_no: outTradeNo },
    });

    if (!payment) {
      logger.warn('Payment not found for notification', { outTradeNo });
      return { success: false, message: 'Payment not found' };
    }

    // Idempotent check
    if (payment.status === PayStatus.PAID) {
      return { success: true, message: 'Already processed' };
    }

    const transaction = await sequelize.transaction();

    try {
      // Update payment
      await payment.update({
        status: PayStatus.PAID,
        transaction_id: transactionId,
        notify_raw: JSON.stringify(xmlData),
        paid_at: new Date(),
      }, { transaction });

      // Update order
      await Order.update({
        status: OrderStatus.PAID,
        pay_status: PayStatus.PAID,
        paid_at: new Date(),
      }, {
        where: { id: payment.order_id },
        transaction,
      });

      await transaction.commit();

      logger.info('Payment processed successfully', { outTradeNo, transactionId });
      return { success: true };
    } catch (error) {
      await transaction.rollback();
      logger.error('Payment processing failed', { error: error.message, outTradeNo });
      throw error;
    }
  }

  /**
   * Query payment status
   */
  async queryPayment(outTradeNo) {
    const payment = await Payment.findOne({
      where: { out_trade_no: outTradeNo },
      include: [{ model: Order, as: 'order' }],
    });

    if (!payment) {
      throw createError(ErrorCodes.NOT_FOUND, null, 'Payment not found');
    }

    return payment;
  }

  /**
   * Simulate payment success (for sandbox testing)
   */
  async simulatePayment(outTradeNo) {
    if (!paymentConfig.isSandbox) {
      throw createError(ErrorCodes.FORBIDDEN, null, 'Only available in sandbox mode');
    }

    return this.handleNotify({
      out_trade_no: outTradeNo,
      transaction_id: `SANDBOX_${Date.now()}`,
      result_code: 'SUCCESS',
    });
  }

  /**
   * Process refund
   */
  async refund(orderId, amount, reason) {
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw createError(ErrorCodes.ORDER_NOT_FOUND);
    }

    if (order.pay_status !== PayStatus.PAID) {
      throw createError(ErrorCodes.REFUND_FAILED, null, 'Order is not paid');
    }

    const payment = await Payment.findOne({
      where: { order_id: orderId, status: PayStatus.PAID },
    });

    if (!payment) {
      throw createError(ErrorCodes.REFUND_FAILED, null, 'Payment record not found');
    }

    const transaction = await sequelize.transaction();

    try {
      // Update payment
      await payment.update({
        status: PayStatus.REFUNDED,
        refund_amount: amount || payment.amount,
        refund_at: new Date(),
      }, { transaction });

      // Update order
      await order.update({
        status: OrderStatus.REFUNDED,
        pay_status: PayStatus.REFUNDED,
      }, { transaction });

      await transaction.commit();

      return { success: true, payment };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = new PaymentsService();
