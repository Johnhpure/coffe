// Pagination helper

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

/**
 * Parse pagination params from query
 */
const parsePagination = (query) => {
  let page = parseInt(query.page, 10) || 1;
  let pageSize = parseInt(query.pageSize, 10) || DEFAULT_PAGE_SIZE;

  if (page < 1) page = 1;
  if (pageSize < 1) pageSize = DEFAULT_PAGE_SIZE;
  if (pageSize > MAX_PAGE_SIZE) pageSize = MAX_PAGE_SIZE;

  const offset = (page - 1) * pageSize;
  const limit = pageSize;

  return { page, pageSize, offset, limit };
};

/**
 * Format pagination response
 */
const formatPaginatedResponse = (data, total, pagination) => {
  const { page, pageSize } = pagination;
  const totalPages = Math.ceil(total / pageSize);

  return {
    list: data,
    pagination: {
      page,
      pageSize,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
  };
};

module.exports = {
  parsePagination,
  formatPaginatedResponse,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
};
