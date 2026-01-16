// API 配置
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

// 订单状态
export const ORDER_STATUS = {
  0: { text: '待支付', color: 'warning' },
  1: { text: '已支付', color: 'processing' },
  2: { text: '制作中', color: 'processing' },
  3: { text: '待取餐', color: 'success' },
  4: { text: '已完成', color: 'default' },
  5: { text: '已取消', color: 'error' },
  6: { text: '已退款', color: 'error' },
}

// 优惠券类型
export const COUPON_TYPE = {
  1: '满减券',
  2: '折扣券',
  3: '免费券',
}

// 优惠券状态
export const COUPON_STATUS = {
  0: { text: '未开始', color: 'default' },
  1: { text: '进行中', color: 'success' },
  2: { text: '已结束', color: 'error' },
}

// 门店状态
export const STORE_STATUS = {
  0: { text: '休息中', color: 'default' },
  1: { text: '营业中', color: 'success' },
}

// 商品状态
export const PRODUCT_STATUS = {
  0: { text: '下架', color: 'error' },
  1: { text: '上架', color: 'success' },
}
