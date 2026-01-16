const authService = require('../services/auth.service');

class AuthController {
  /**
   * POST /api/v1/auth/login
   * WeChat mini program login
   */
  async login(ctx) {
    const { code } = ctx.request.body;

    const result = await authService.wxLogin(code);

    ctx.body = {
      success: true,
      data: result,
    };
  }

  /**
   * POST /api/v1/auth/refresh
   * Refresh token (placeholder for future implementation)
   */
  async refresh(ctx) {
    // For now, just return current user info
    const userId = ctx.state.userId;
    const user = await authService.getUserById(userId);

    ctx.body = {
      success: true,
      data: {
        user: {
          id: user.id,
          nickname: user.nickname,
          avatar_url: user.avatar_url,
          phone: user.phone,
        },
      },
    };
  }

  /**
   * POST /api/v1/auth/bind-phone
   * Bind phone number
   */
  async bindPhone(ctx) {
    const userId = ctx.state.userId;
    const { encryptedData, iv, phone } = ctx.request.body;

    // For testing, allow direct phone binding
    if (phone) {
      const { User } = require('../models');
      await User.update({ phone }, { where: { id: userId } });
      const user = await authService.getUserById(userId);
      ctx.body = {
        success: true,
        data: { user },
      };
      return;
    }

    const user = await authService.bindPhone(userId, encryptedData, iv);

    ctx.body = {
      success: true,
      data: { user },
    };
  }
}

module.exports = new AuthController();
