const couponsService = require('../services/coupons.service');

class CouponsController {
  async getAvailable(ctx) {
    const coupons = await couponsService.getAvailableCoupons();
    ctx.body = {
      success: true,
      data: coupons,
    };
  }

  async claim(ctx) {
    const userCoupon = await couponsService.claimCoupon(ctx.state.userId, ctx.request.body.couponId);
    ctx.body = {
      success: true,
      data: userCoupon,
    };
  }

  async getUserCoupons(ctx) {
    const coupons = await couponsService.getUserCoupons(
      ctx.state.userId,
      ctx.query.status !== undefined ? parseInt(ctx.query.status) : null
    );
    ctx.body = {
      success: true,
      data: coupons,
    };
  }
}

module.exports = new CouponsController();
