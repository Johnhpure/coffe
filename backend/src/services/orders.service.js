const { sequelize, Order, OrderItem, StoreProduct, Product, Store, UserCoupon, Coupon } = require('../models');
const { OrderStatus, PayStatus, UserCouponStatus, CouponRuleType } = require('../utils/constants');
const { createError, ErrorCodes } = require('../utils/errors');
const { generateOrderNo } = require('../utils/crypto');
const { parsePagination, formatPaginatedResponse } = require('../utils/pagination');

class OrdersService {
  /**
   * Create a new order
   */
  async createOrder(userId, data) {
    const { storeId, items, couponCode, pickupType, remark } = data;

    // Validate store
    const store = await Store.findByPk(storeId);
    if (!store) {
      throw createError(ErrorCodes.STORE_NOT_FOUND);
    }

    // Start transaction
    const transaction = await sequelize.transaction();

    try {
      let totalAmount = 0;
      let discountAmount = 0;
      const orderItems = [];

      // Validate and calculate items
      for (const item of items) {
        const storeProduct = await StoreProduct.findOne({
          where: { store_id: storeId, product_id: item.productId },
          include: [{ model: Product, as: 'product' }],
          transaction,
        });

        if (!storeProduct) {
          throw createError(ErrorCodes.PRODUCT_NOT_FOUND, null, `Product ${item.productId} not available at this store`);
        }

        if (storeProduct.stock < item.quantity) {
          throw createError(ErrorCodes.INSUFFICIENT_STOCK, null, `Insufficient stock for ${storeProduct.product.name}`);
        }

        // Calculate price with specs
        let itemPrice = parseFloat(storeProduct.price);
        if (item.specs?.cup_size) {
          const cupSize = storeProduct.product.specs?.cup_sizes?.find(
            (s) => s.name === item.specs.cup_size
          );
          if (cupSize) {
            itemPrice += cupSize.price_delta || 0;
          }
        }

        const itemTotal = itemPrice * item.quantity;
        totalAmount += itemTotal;

        orderItems.push({
          product_id: item.productId,
          product_name: storeProduct.product.name,
          product_image: storeProduct.product.image_url,
          price: itemPrice,
          quantity: item.quantity,
          specs: item.specs,
        });

        // Deduct stock
        await storeProduct.decrement('stock', { by: item.quantity, transaction });
      }

      // Apply coupon if provided
      let userCoupon = null;
      if (couponCode) {
        userCoupon = await UserCoupon.findOne({
          where: { code: couponCode, user_id: userId, status: UserCouponStatus.UNUSED },
          include: [{ model: Coupon, as: 'coupon' }],
          transaction,
        });

        if (!userCoupon) {
          throw createError(ErrorCodes.COUPON_NOT_FOUND);
        }

        const now = new Date();
        if (now < userCoupon.coupon.start_at || now > userCoupon.coupon.end_at) {
          throw createError(ErrorCodes.COUPON_EXPIRED);
        }

        if (totalAmount < userCoupon.coupon.min_amount) {
          throw createError(ErrorCodes.COUPON_NOT_APPLICABLE, null, `Minimum amount: ¥${userCoupon.coupon.min_amount}`);
        }

        // Calculate discount
        if (userCoupon.coupon.rule_type === CouponRuleType.FIXED) {
          discountAmount = parseFloat(userCoupon.coupon.rule_value);
        } else if (userCoupon.coupon.rule_type === CouponRuleType.PERCENTAGE) {
          discountAmount = totalAmount * (parseFloat(userCoupon.coupon.rule_value) / 100);
        }

        discountAmount = Math.min(discountAmount, totalAmount);
      }

      const payAmount = totalAmount - discountAmount;

      // Generate pickup code
      const pickupCode = Math.random().toString().slice(2, 6);

      // Create order
      const order = await Order.create({
        order_no: generateOrderNo(),
        user_id: userId,
        store_id: storeId,
        status: OrderStatus.CREATED,
        pay_status: PayStatus.UNPAID,
        total_amount: totalAmount,
        discount_amount: discountAmount,
        pay_amount: payAmount,
        pickup_type: pickupType || 1,
        pickup_code: pickupCode,
        remark,
        coupon_id: userCoupon?.coupon_id,
      }, { transaction });

      // Create order items
      for (const item of orderItems) {
        await OrderItem.create({
          order_id: order.id,
          ...item,
        }, { transaction });
      }

      // Mark coupon as used
      if (userCoupon) {
        await userCoupon.update({
          status: UserCouponStatus.USED,
          used_at: new Date(),
          order_id: order.id,
        }, { transaction });
      }

      await transaction.commit();

      // Return order with items
      return this.getOrderById(order.id, userId);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Get user orders
   */
  async getUserOrders(userId, query = {}) {
    const { offset, limit, page, pageSize } = parsePagination(query);

    const where = { user_id: userId };

    if (query.status !== undefined) {
      where.status = query.status;
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        { model: Store, as: 'store', attributes: ['id', 'name', 'address'] },
        { model: OrderItem, as: 'items' },
      ],
      order: [['created_at', 'DESC']],
      offset,
      limit,
    });

    return formatPaginatedResponse(rows, count, { page, pageSize });
  }

  /**
   * Get order by ID
   */
  async getOrderById(orderId, userId = null) {
    const where = { id: orderId };
    if (userId) {
      where.user_id = userId;
    }

    const order = await Order.findOne({
      where,
      include: [
        { model: Store, as: 'store', attributes: ['id', 'name', 'address', 'phone'] },
        { model: OrderItem, as: 'items' },
      ],
    });

    if (!order) {
      throw createError(ErrorCodes.ORDER_NOT_FOUND);
    }

    return order;
  }

  /**
   * Cancel order
   */
  async cancelOrder(orderId, userId) {
    const order = await Order.findOne({
      where: { id: orderId, user_id: userId },
    });

    if (!order) {
      throw createError(ErrorCodes.ORDER_NOT_FOUND);
    }

    if (order.status !== OrderStatus.CREATED) {
      throw createError(ErrorCodes.ORDER_CANNOT_CANCEL);
    }

    // Start transaction
    const transaction = await sequelize.transaction();

    try {
      // Restore stock
      const items = await OrderItem.findAll({ where: { order_id: orderId }, transaction });
      for (const item of items) {
        await StoreProduct.increment('stock', {
          by: item.quantity,
          where: { store_id: order.store_id, product_id: item.product_id },
          transaction,
        });
      }

      // Restore coupon if used
      if (order.coupon_id) {
        await UserCoupon.update(
          { status: UserCouponStatus.UNUSED, used_at: null, order_id: null },
          { where: { order_id: orderId }, transaction }
        );
      }

      // Update order status
      await order.update({
        status: OrderStatus.CANCELED,
        canceled_at: new Date(),
      }, { transaction });

      await transaction.commit();

      return order;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Update order status (for store operations)
   */
  async updateOrderStatus(orderId, status) {
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw createError(ErrorCodes.ORDER_NOT_FOUND);
    }

    const updates = { status };
    if (status === OrderStatus.COMPLETED) {
      updates.completed_at = new Date();
    }

    await order.update(updates);
    return order;
  }
}

module.exports = new OrdersService();
