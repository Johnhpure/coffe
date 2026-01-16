require('dotenv').config();

module.exports = {
  // Server
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,

  // Database
  db: {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    dialect: 'mysql',
    timezone: '+08:00',
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  // WeChat Mini Program
  wechat: {
    appId: process.env.WX_APPID,
    appSecret: process.env.WX_SECRET,
  },

  // WeChat Pay
  wechatPay: {
    mchId: process.env.WX_PAY_MCH_ID,
    apiKey: process.env.WX_PAY_API_KEY,
    notifyUrl: process.env.WX_PAY_NOTIFY_URL,
    isSandbox: process.env.WX_PAY_ENV === 'sandbox',
  },
};
