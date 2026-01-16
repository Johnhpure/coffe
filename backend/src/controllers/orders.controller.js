const ordersService = require('../services/orders.service');

class OrdersController {
  async createOrder(ctx) {
    const order = await ordersService.createOrder(ctx.state.userId, ctx.request.body);
    ctx.body = {
      success: true,
      data: order,
    };
  }

  async getOrders(ctx) {
    const result = await ordersService.getUserOrders(ctx.state.userId, ctx.query);
    ctx.body = {
      success: true,
      data: result,
    };
  }

  async getOrder(ctx) {
    const order = await ordersService.getOrderById(ctx.params.id, ctx.state.userId);
    ctx.body = {
      success: true,
      data: order,
    };
  }

  async cancelOrder(ctx) {
    const order = await ordersService.cancelOrder(ctx.params.id, ctx.state.userId);
    ctx.body = {
      success: true,
      data: order,
    };
  }
}

module.exports = new OrdersController();
