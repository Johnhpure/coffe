const usersService = require('../services/users.service');

class UsersController {
  async getMe(ctx) {
    const user = await usersService.getProfile(ctx.state.userId);
    ctx.body = {
      success: true,
      data: user,
    };
  }

  async updateMe(ctx) {
    const user = await usersService.updateProfile(ctx.state.userId, ctx.request.body);
    ctx.body = {
      success: true,
      data: user,
    };
  }
}

module.exports = new UsersController();
