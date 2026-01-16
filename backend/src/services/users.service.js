const { User } = require('../models');
const { createError, ErrorCodes } = require('../utils/errors');

class UsersService {
  async getProfile(userId) {
    const user = await User.findByPk(userId, {
      attributes: ['id', 'nickname', 'avatar_url', 'phone', 'created_at'],
    });

    if (!user) {
      throw createError(ErrorCodes.USER_NOT_FOUND);
    }

    return user;
  }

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
}

module.exports = new UsersService();
