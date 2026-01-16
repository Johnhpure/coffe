const config = require('./env');
const crypto = require('crypto');
const axios = require('axios');

// WeChat Pay API endpoints
const API_BASE = config.wechatPay.isSandbox
  ? 'https://api.mch.weixin.qq.com/sandboxnew'
  : 'https://api.mch.weixin.qq.com';

const paymentConfig = {
  mchId: config.wechatPay.mchId,
  apiKey: config.wechatPay.apiKey,
  notifyUrl: config.wechatPay.notifyUrl,
  isSandbox: config.wechatPay.isSandbox,

  endpoints: {
    unifiedOrder: `${API_BASE}/pay/unifiedorder`,
    orderQuery: `${API_BASE}/pay/orderquery`,
    refund: `${API_BASE}/secapi/pay/refund`,
    refundQuery: `${API_BASE}/pay/refundquery`,
  },

  // Generate sign for WeChat Pay
  generateSign(params) {
    const sortedKeys = Object.keys(params).sort();
    const stringA = sortedKeys
      .filter((key) => params[key] !== '' && params[key] !== undefined)
      .map((key) => `${key}=${params[key]}`)
      .join('&');
    const stringSignTemp = `${stringA}&key=${this.apiKey}`;
    return crypto.createHash('md5').update(stringSignTemp).digest('hex').toUpperCase();
  },

  // Verify callback sign
  verifySign(params) {
    const sign = params.sign;
    delete params.sign;
    const calculatedSign = this.generateSign(params);
    return sign === calculatedSign;
  },

  // Generate nonce string
  generateNonceStr(length = 32) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },
};

module.exports = paymentConfig;
