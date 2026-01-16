# 咖啡小程序 - 全栈点单系统

一个完整的咖啡店点单系统，包含微信小程序、Node.js 后端 API 和 React 管理后台。

## 项目结构

```
咖啡小程序/
├── miniprogram/          # 微信小程序 (UniApp + Vue3)
├── backend/              # 后端 API (Node.js + Koa + Sequelize)
├── admin-web/            # 管理后台 (React + Ant Design)
└── .claude/              # 项目文档
    └── plan/             # 架构规划文档
```

## 技术栈

### 微信小程序 (miniprogram/)
- **框架**: UniApp + Vue 3
- **状态管理**: Pinia
- **UI组件**: 自建 Coffee UI 组件库
- **构建工具**: Vite

### 后端 API (backend/)
- **框架**: Koa 2.x
- **ORM**: Sequelize 6
- **数据库**: MySQL 8 (阿里云 RDS)
- **认证**: JWT
- **支付**: 微信支付 (沙盒模式)

### 管理后台 (admin-web/)
- **框架**: React 18
- **UI库**: Ant Design 5.x
- **状态管理**: Zustand
- **图表**: ECharts
- **构建工具**: Vite 5

## 功能特性

### 小程序端
- 首页推荐、新品展示
- 分类浏览、商品搜索
- 商品详情、规格选择
- 购物车管理
- 订单创建、支付
- 订单状态跟踪
- 个人中心、优惠券

### 管理后台
- 数据看板
- 商品/分类管理
- 订单管理与状态流转
- 门店管理
- 优惠券管理
- 用户管理

### 后端 API
- 用户认证 (微信登录)
- 商品/分类/门店 CRUD
- 订单创建与状态机
- 微信支付集成
- 优惠券系统
- 管理员认证

## 快速开始

### 1. 后端服务

```bash
cd backend
npm install
cp .env.example .env    # 配置环境变量
npm run migrate         # 数据库迁移
npm run seed            # 填充测试数据
npm run dev             # 启动开发服务器
```

后端服务运行在 http://localhost:3001

### 2. 管理后台

```bash
cd admin-web
npm install
npm run dev
```

管理后台运行在 http://localhost:3000

默认账号: admin / admin123

### 3. 小程序

```bash
cd miniprogram
npm install
npm run dev:mp-weixin   # 编译为微信小程序
```

使用微信开发者工具打开 `dist/dev/mp-weixin` 目录

## 环境变量配置

### 后端 (backend/.env)

```env
NODE_ENV=development
PORT=3001

# 数据库
DB_HOST=your-rds-host
DB_PORT=3306
DB_NAME=xingbake
DB_USER=your-username
DB_PASSWORD=your-password

# JWT
JWT_SECRET=your-jwt-secret

# 微信配置
WECHAT_APPID=your-appid
WECHAT_SECRET=your-secret
WECHAT_MCH_ID=your-mch-id
```

## 数据库表结构

- **users** - 用户表
- **categories** - 分类表
- **products** - 商品表
- **stores** - 门店表
- **store_products** - 门店商品库存
- **orders** - 订单表
- **order_items** - 订单商品明细
- **coupons** - 优惠券表
- **user_coupons** - 用户优惠券
- **payments** - 支付记录

## 设计规范

### 品牌色
- 主色: #00704A (星巴克绿)
- 辅色: #C39153 (金色)
- 浅色: #D4E9E2

### 间距系统 (8pt Grid)
- xs: 8rpx
- sm: 16rpx
- md: 24rpx
- lg: 32rpx
- xl: 48rpx

## 订单状态流转

```
CREATED(0) → PAID(1) → PREPARING(2) → READY(3) → COMPLETED(4)
                  ↓              ↓
            CANCELED(5)    REFUNDED(6)
```

## License

MIT
