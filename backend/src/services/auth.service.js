const axios = require('axios');
const config = require('../config/env');
const { User } = require('../models');
const { generateToken } = require('../middlewares/auth');
const { createError, ErrorCodes } = require('../utils/errors');
const { logger } = require('../middlewares/logger');

class AuthService {
  /**
   * WeChat mini program login
   * @param {string} code - wx.login code
   */
  async wxLogin(code) {
    // Get openid and session_key from WeChat
    const wxRes = await this.code2Session(code);

    if (!wxRes.openid) {
      throw createError(ErrorCodes.INVALID_PARAMS, null, 'Invalid WeChat login code');
    }

    // Find or create user
    let user = await User.findOne({ where: { openid: wxRes.openid } });

    if (!user) {
      user = await User.create({
        openid: wxRes.openid,
        unionid: wxRes.unionid || null,
      });
      logger.info('New user created', { userId: user.id, openid: wxRes.openid });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      openid: user.openid,
    });

    return {
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        phone: user.phone,
      },
      isNewUser: !user.nickname,
    };
  }

  /**
   * Call WeChat code2Session API
   */
  async code2Session(code) {
    try {
      const url = 'https://api.weixin.qq.com/sns/jscode2session';
      const response = await axios.get(url, {
        params: {
          appid: config.wechat.appId,
          secret: config.wechat.appSecret,
          js_code: code,
          grant_type: 'authorization_code',
        },
      });

      if (response.data.errcode) {
        logger.error('WeChat code2Session failed', response.data);
        throw createError(ErrorCodes.INVALID_TOKEN, null, response.data.errmsg);
      }

      return response.data;
    } catch (error) {
      if (error.code) throw error;
      logger.error('WeChat API error', { error: error.message });
      throw createError(ErrorCodes.INTERNAL_ERROR, null, 'WeChat API error');
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, data) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw createError(ErrorCodes.USER_NOT_FOUND);
    }

    const allowedFields = ['nickname', 'avatar_url'];
    const updateData = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    await user.update(updateData);
    return user;
  }

  /**
   * Bind phone number
   */
  async bindPhone(userId, encryptedData, iv, sessionKey) {
    // In production, decrypt phone number using session_key
    // For now, we'll accept phone directly for testing
    const user = await User.findByPk(userId);
    if (!user) {
      throw createError(ErrorCodes.USER_NOT_FOUND);
    }

    // TODO: Implement phone decryption using WeChat crypto
    // const phone = this.decryptPhone(encryptedData, iv, sessionKey);

    // For testing, accept phone from request body
    // await user.update({ phone });

    return user;
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw createError(ErrorCodes.USER_NOT_FOUND);
    }
    return user;
  }
}

module.exports = new AuthService();
