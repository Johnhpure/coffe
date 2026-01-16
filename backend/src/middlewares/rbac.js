const { createError, ErrorCodes } = require('../utils/errors');

/**
 * Role-based access control middleware
 * For admin panel APIs
 */
const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  STORE_MANAGER: 'store_manager',
  OPERATOR: 'operator',
};

// Role hierarchy (higher index = more permissions)
const ROLE_HIERARCHY = [
  ROLES.OPERATOR,
  ROLES.STORE_MANAGER,
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN,
];

/**
 * Check if user has required role
 */
const rbac = (requiredRole) => async (ctx, next) => {
  const user = ctx.state.user;

  if (!user) {
    throw createError(ErrorCodes.UNAUTHORIZED);
  }

  if (!user.role) {
    throw createError(ErrorCodes.FORBIDDEN, null, 'User has no role assigned');
  }

  const userRoleIndex = ROLE_HIERARCHY.indexOf(user.role);
  const requiredRoleIndex = ROLE_HIERARCHY.indexOf(requiredRole);

  if (userRoleIndex < requiredRoleIndex) {
    throw createError(ErrorCodes.FORBIDDEN, null, `Requires ${requiredRole} role or higher`);
  }

  return next();
};

/**
 * Check if user has any of the specified roles
 */
const hasAnyRole = (...roles) => async (ctx, next) => {
  const user = ctx.state.user;

  if (!user) {
    throw createError(ErrorCodes.UNAUTHORIZED);
  }

  if (!roles.includes(user.role)) {
    throw createError(ErrorCodes.FORBIDDEN);
  }

  return next();
};

module.exports = {
  rbac,
  hasAnyRole,
  ROLES,
};
