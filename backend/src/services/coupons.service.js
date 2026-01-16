const { Coupon, UserCoupon } = require('../models');
const { Op } = require('sequelize');
const { Status, UserCouponStatus } = require('../utils/constants');
const { createError, ErrorCodes } = require('../utils/errors');
const { generateCouponCode } = require('../utils/crypto');

class CouponsService {
  /**
   * Get available coupons
   */
  async getAvailableCoupons() {
    const now = new Date();
    return Coupon.findAll({
      where: {
        status: Status.ENABLED,
        start_at: { [Op.lte]: now },
        end_at: { [Op.gte]: now },
        [Op.or]: [
          { total_count: -1 },
          { total_count: { [Op.gt]: Coupon.sequelize.col('used_count') } },
        ],
      },
      order: [['created_at', 'DESC']],
    });
  }

  /**
   * Claim a coupon for user
   */
  async claimCoupon(userId, couponId) {
    const coupon = await Coupon.findByPk(couponId);
    if (!coupon) {
      throw createError(ErrorCodes.COUPON_NOT_FOUND);
    }

    const now = new Date();
    if (now < coupon.start_at || now > coupon.end_at) {
      throw createError(ErrorCodes.COUPON_EXPIRED);
    }

    // Check if already claimed
    const existing = await UserCoupon.findOne({
      where: { user_id: userId, coupon_id: couponId },
    });
    if (existing) {
      throw createError(ErrorCodes.COUPON_ALREADY_USED, null, 'You have already claimed this coupon');
    }

    // Check stock
    if (coupon.total_count !== -1 && coupon.used_count >= coupon.total_count) {
      throw createError(ErrorCodes.COUPON_NOT_APPLICABLE, null, 'Coupon is out of stock');
    }

    // Create user coupon
    const userCoupon = await UserCoupon.create({
      code: generateCouponCode(),
      user_id: userId,
      coupon_id: couponId,
      status: UserCouponStatus.UNUSED,
    });

    // Increment used count
    await coupon.increment('used_count');

    return {
      ...userCoupon.toJSON(),
      coupon,
    };
  }

  /**
   * Get user's coupons
   */
  async getUserCoupons(userId, status = null) {
    const where = { user_id: userId };
    if (status !== null) {
      where.status = status;
    }

    const userCoupons = await UserCoupon.findAll({
      where,
      include: [{ model: Coupon, as: 'coupon' }],
      order: [['assigned_at', 'DESC']],
    });

    // Filter expired coupons
    const now = new Date();
    return userCoupons.map((uc) => {
      const isExpired = now > uc.coupon.end_at;
      return {
        ...uc.toJSON(),
        is_expired: isExpired,
        effective_status: isExpired && uc.status === UserCouponStatus.UNUSED
          ? UserCouponStatus.EXPIRED
          : uc.status,
      };
    });
  }
}

module.exports = new CouponsService();
