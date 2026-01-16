const sequelize = require('../config/database');

// Import all models
const User = require('./user');
const Store = require('./store');
const Category = require('./category');
const Product = require('./product');
const StoreProduct = require('./store_product');
const Order = require('./order');
const OrderItem = require('./order_item');
const Coupon = require('./coupon');
const UserCoupon = require('./user_coupon');
const Payment = require('./payment');

// Define associations

// Category -> Products
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Store <-> Product (many-to-many through StoreProduct)
Store.belongsToMany(Product, { through: StoreProduct, foreignKey: 'store_id', as: 'products' });
Product.belongsToMany(Store, { through: StoreProduct, foreignKey: 'product_id', as: 'stores' });
Store.hasMany(StoreProduct, { foreignKey: 'store_id', as: 'storeProducts' });
Product.hasMany(StoreProduct, { foreignKey: 'product_id', as: 'storeProducts' });
StoreProduct.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });
StoreProduct.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// User -> Orders
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Store -> Orders
Store.hasMany(Order, { foreignKey: 'store_id', as: 'orders' });
Order.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

// Order -> OrderItems
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// OrderItem -> Product
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Order -> Payment
Order.hasMany(Payment, { foreignKey: 'order_id', as: 'payments' });
Payment.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// User <-> Coupon (many-to-many through UserCoupon)
User.belongsToMany(Coupon, { through: UserCoupon, foreignKey: 'user_id', as: 'coupons' });
Coupon.belongsToMany(User, { through: UserCoupon, foreignKey: 'coupon_id', as: 'users' });
User.hasMany(UserCoupon, { foreignKey: 'user_id', as: 'userCoupons' });
Coupon.hasMany(UserCoupon, { foreignKey: 'coupon_id', as: 'userCoupons' });
UserCoupon.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
UserCoupon.belongsTo(Coupon, { foreignKey: 'coupon_id', as: 'coupon' });
UserCoupon.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

module.exports = {
  sequelize,
  User,
  Store,
  Category,
  Product,
  StoreProduct,
  Order,
  OrderItem,
  Coupon,
  UserCoupon,
  Payment,
};
