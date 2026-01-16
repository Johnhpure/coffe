# Coffee Admin - 咖啡店管理后台

基于 React 18 + Ant Design 5.x + Vite 构建的咖啡店管理后台系统。

## 技术栈

- **框架**: React 18
- **UI库**: Ant Design 5.x
- **路由**: React Router 6
- **状态管理**: Zustand
- **HTTP客户端**: Axios
- **图表**: ECharts
- **构建工具**: Vite 5

## 功能模块

### 1. 数据看板 (Dashboard)
- 今日订单/销售额统计
- 用户/商品总数统计
- 销售趋势图表
- 热销商品排行

### 2. 商品管理 (Products)
- 商品列表（搜索、筛选、分页）
- 商品新增/编辑
- 商品上架/下架
- 规格配置（杯型、温度、糖度）

### 3. 分类管理 (Categories)
- 分类列表
- 分类新增/编辑/删除
- 排序设置

### 4. 订单管理 (Orders)
- 订单列表（搜索、筛选、分页）
- 订单详情
- 订单状态流转（制作中→待取餐→已完成）
- 订单取消/退款

### 5. 门店管理 (Stores)
- 门店列表
- 门店新增/编辑
- 营业状态切换
- 今日销售数据

### 6. 优惠券管理 (Coupons)
- 优惠券列表
- 优惠券新增/编辑
- 支持满减/折扣/免费券
- 发放统计

### 7. 用户管理 (Users)
- 用户列表
- 用户详情
- 消费统计

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

## 项目结构

```
admin-web/
├── src/
│   ├── api/              # API 接口
│   │   ├── auth.js
│   │   ├── product.js
│   │   ├── category.js
│   │   ├── order.js
│   │   ├── store.js
│   │   ├── coupon.js
│   │   ├── user.js
│   │   └── dashboard.js
│   ├── config/
│   │   └── constants.js  # 常量配置
│   ├── layouts/
│   │   └── MainLayout.jsx # 主布局
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── product/
│   │   ├── category/
│   │   ├── order/
│   │   ├── store/
│   │   ├── coupon/
│   │   └── user/
│   ├── store/
│   │   └── auth.js       # 认证状态
│   ├── styles/
│   │   └── global.less   # 全局样式
│   ├── utils/
│   │   └── request.js    # HTTP 请求封装
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## 默认账号

```
用户名: admin
密码: admin123
```

## 设计规范

### 颜色主题
- 主色: #00704A (星巴克绿)
- 辅色: #C39153 (金色)
- 浅色: #D4E9E2

### 布局
- 侧边栏宽度: 200px (收起80px)
- 内容区边距: 24px
- 卡片圆角: 8px

## API 代理配置

开发环境默认代理到 `http://localhost:3001`，可在 `vite.config.js` 中修改。
