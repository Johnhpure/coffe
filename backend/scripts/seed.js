/**
 * Database seed script
 * Populates tables with initial data
 */

require('dotenv').config();
const { sequelize, Category, Product, Store, StoreProduct, Coupon } = require('../src/models');
const { logger } = require('../src/middlewares/logger');
const { CouponRuleType, Status } = require('../src/utils/constants');

const seedData = async () => {
  try {
    logger.info('Starting database seeding...');

    // Seed Categories
    const categories = await Category.bulkCreate([
      { name: 'Espresso Drinks', icon: '/static/icons/espresso.png', sort: 1 },
      { name: 'Frappuccino', icon: '/static/icons/frappuccino.png', sort: 2 },
      { name: 'Cold Brew', icon: '/static/icons/coldbrew.png', sort: 3 },
      { name: 'Tea', icon: '/static/icons/tea.png', sort: 4 },
      { name: 'Refreshers', icon: '/static/icons/refreshers.png', sort: 5 },
      { name: 'Food', icon: '/static/icons/food.png', sort: 6 },
    ]);
    logger.info(`Created ${categories.length} categories`);

    // Seed Products
    const products = await Product.bulkCreate([
      // Espresso Drinks
      {
        category_id: 1,
        name: 'Caffè Latte',
        description: 'Our dark, rich espresso balanced with steamed milk and a light layer of foam.',
        image_url: '/static/products/latte.png',
        base_price: 32.00,
        is_featured: true,
        sort: 1,
      },
      {
        category_id: 1,
        name: 'Cappuccino',
        description: 'Dark, rich espresso lies in wait under a smoothed and stretched layer of thick milk foam.',
        image_url: '/static/products/cappuccino.png',
        base_price: 32.00,
        sort: 2,
      },
      {
        category_id: 1,
        name: 'Americano',
        description: 'Espresso shots topped with hot water create a light layer of crema.',
        image_url: '/static/products/americano.png',
        base_price: 28.00,
        sort: 3,
      },
      {
        category_id: 1,
        name: 'Caramel Macchiato',
        description: 'Freshly steamed milk with vanilla-flavored syrup marked with espresso and topped with caramel drizzle.',
        image_url: '/static/products/caramel-macchiato.png',
        base_price: 36.00,
        is_featured: true,
        is_new: true,
        sort: 4,
      },
      {
        category_id: 1,
        name: 'Flat White',
        description: 'Bold ristretto shots of espresso get the perfect amount of whole milk.',
        image_url: '/static/products/flat-white.png',
        base_price: 34.00,
        sort: 5,
      },
      // Frappuccino
      {
        category_id: 2,
        name: 'Mocha Frappuccino',
        description: 'Coffee, mocha sauce and milk blended with ice then topped with whipped cream.',
        image_url: '/static/products/mocha-frappuccino.png',
        base_price: 38.00,
        is_featured: true,
        sort: 1,
      },
      {
        category_id: 2,
        name: 'Caramel Frappuccino',
        description: 'Ice, milk, coffee and caramel syrup blended together and topped with whipped cream.',
        image_url: '/static/products/caramel-frappuccino.png',
        base_price: 38.00,
        sort: 2,
      },
      {
        category_id: 2,
        name: 'Java Chip Frappuccino',
        description: 'Mocha sauce and Frappuccino chips blended with milk and ice.',
        image_url: '/static/products/java-chip-frappuccino.png',
        base_price: 40.00,
        is_new: true,
        sort: 3,
      },
      // Cold Brew
      {
        category_id: 3,
        name: 'Cold Brew',
        description: 'Handcrafted in small batches daily, slow-steeped in cool water for 20 hours.',
        image_url: '/static/products/cold-brew.png',
        base_price: 30.00,
        sort: 1,
      },
      {
        category_id: 3,
        name: 'Vanilla Sweet Cream Cold Brew',
        description: 'Our slow-steeped Cold Brew topped with vanilla sweet cream.',
        image_url: '/static/products/vanilla-cold-brew.png',
        base_price: 34.00,
        is_featured: true,
        sort: 2,
      },
      // Tea
      {
        category_id: 4,
        name: 'Matcha Tea Latte',
        description: 'Smooth and creamy matcha sweetened just right and served with steamed milk.',
        image_url: '/static/products/matcha-latte.png',
        base_price: 34.00,
        is_featured: true,
        sort: 1,
      },
      {
        category_id: 4,
        name: 'Chai Tea Latte',
        description: 'Black tea infused with cinnamon, clove and other warming spices.',
        image_url: '/static/products/chai-latte.png',
        base_price: 34.00,
        sort: 2,
      },
    ]);
    logger.info(`Created ${products.length} products`);

    // Seed Stores
    const stores = await Store.bulkCreate([
      {
        name: 'Starbucks - Downtown',
        address: '123 Main Street, Downtown',
        geo_lat: 31.230416,
        geo_lng: 121.473701,
        phone: '021-12345678',
        open_time: '07:00',
        close_time: '22:00',
      },
      {
        name: 'Starbucks - Mall',
        address: '456 Shopping Center, Level 1',
        geo_lat: 31.235000,
        geo_lng: 121.480000,
        phone: '021-87654321',
        open_time: '09:00',
        close_time: '22:00',
      },
      {
        name: 'Starbucks - Business District',
        address: '789 Office Tower, Ground Floor',
        geo_lat: 31.240000,
        geo_lng: 121.470000,
        phone: '021-11112222',
        open_time: '07:30',
        close_time: '21:00',
      },
    ]);
    logger.info(`Created ${stores.length} stores`);

    // Seed Store Products (link all products to all stores)
    const storeProductData = [];
    for (const store of stores) {
      for (const product of products) {
        storeProductData.push({
          store_id: store.id,
          product_id: product.id,
          price: product.base_price,
          stock: 999,
          status: Status.ENABLED,
        });
      }
    }
    await StoreProduct.bulkCreate(storeProductData);
    logger.info(`Created ${storeProductData.length} store-product links`);

    // Seed Coupons
    const now = new Date();
    const oneMonthLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const coupons = await Coupon.bulkCreate([
      {
        name: 'Welcome Discount',
        description: '¥10 off for new users',
        rule_type: CouponRuleType.FIXED,
        rule_value: 10.00,
        min_amount: 30.00,
        total_count: -1,
        start_at: now,
        end_at: oneMonthLater,
      },
      {
        name: '20% Off',
        description: '20% discount on all drinks',
        rule_type: CouponRuleType.PERCENTAGE,
        rule_value: 20.00,
        min_amount: 50.00,
        total_count: 100,
        start_at: now,
        end_at: oneMonthLater,
      },
    ]);
    logger.info(`Created ${coupons.length} coupons`);

    logger.info('Database seeding completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Seeding failed', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

seedData();
