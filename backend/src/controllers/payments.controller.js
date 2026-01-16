const paymentsService = require('../services/payments.service');

class PaymentsController {
  /**
   * POST /api/v1/payments/prepay
   */
  async prepay(ctx) {
    const result = await paymentsService.createPrepay(
      ctx.state.userId,
      ctx.request.body.orderId
    );
    ctx.body = {
      success: true,
      data: result,
    };
  }

  /**
   * POST /api/v1/payments/notify
   * WeChat Pay callback
   */
  async notify(ctx) {
    try {
      // In production, parse XML body
      // For testing, accept JSON
      const data = ctx.request.body;
      const result = await paymentsService.handleNotify(data);

      if (result.success) {
        ctx.body = '<xml><return_code><![CDATA[SUCCESS]]></return_code></xml>';
      } else {
        ctx.body = '<xml><return_code><![CDATA[FAIL]]></return_code></xml>';
      }
    } catch (error) {
      ctx.body = '<xml><return_code><![CDATA[FAIL]]></return_code></xml>';
    }
  }

  /**
   * GET /api/v1/payments/query
   */
  async query(ctx) {
    const payment = await paymentsService.queryPayment(ctx.query.outTradeNo);
    ctx.body = {
      success: true,
      data: payment,
    };
  }

  /**
   * POST /api/v1/payments/simulate
   * Simulate payment success (sandbox only)
   */
  async simulate(ctx) {
    const result = await paymentsService.simulatePayment(ctx.request.body.outTradeNo);
    ctx.body = {
      success: true,
      data: result,
    };
  }

  /**
   * POST /api/v1/payments/refund
   */
  async refund(ctx) {
    const { orderId, amount, reason } = ctx.request.body;
    const result = await paymentsService.refund(orderId, amount, reason);
    ctx.body = {
      success: true,
      data: result,
    };
  }
}

module.exports = new PaymentsController();
