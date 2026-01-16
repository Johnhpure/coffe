# Coffee Shop Backend API

Starbucks-style coffee shop backend API built with Koa + Sequelize + MySQL.

## Tech Stack

- **Framework**: Koa 2.x
- **Database**: MySQL 8.0 (Aliyun RDS)
- **ORM**: Sequelize 6.x
- **Authentication**: JWT
- **Validation**: Joi

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- MySQL 8.0

### Installation

```bash
cd backend
npm install
```

### Configuration

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

### Database Setup

```bash
# Create tables
npm run db:migrate

# Seed initial data
npm run db:seed
```

### Development

```bash
npm run dev
```

Server will start at `http://localhost:3000`

### Production

```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - WeChat login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/bind-phone` - Bind phone number

### Users
- `GET /api/v1/users/me` - Get current user
- `PATCH /api/v1/users/me` - Update profile

### Stores
- `GET /api/v1/stores` - List stores
- `GET /api/v1/stores/:id` - Get store detail
- `GET /api/v1/stores/:id/products` - Get store products

### Categories
- `GET /api/v1/categories` - List categories

### Products
- `GET /api/v1/products` - List products
- `GET /api/v1/products/:id` - Get product detail
- `GET /api/v1/products/featured` - Get featured products
- `GET /api/v1/products/new` - Get new products

### Orders
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders` - List user orders
- `GET /api/v1/orders/:id` - Get order detail
- `POST /api/v1/orders/:id/cancel` - Cancel order

### Coupons
- `GET /api/v1/coupons` - List available coupons
- `POST /api/v1/coupons/claim` - Claim coupon
- `GET /api/v1/coupons/mine` - Get user coupons

### Payments
- `POST /api/v1/payments/prepay` - Create prepay
- `POST /api/v1/payments/notify` - WeChat Pay callback
- `GET /api/v1/payments/query` - Query payment status
- `POST /api/v1/payments/simulate` - Simulate payment (sandbox)
- `POST /api/v1/payments/refund` - Refund payment

## Project Structure

```
backend/
├── src/
│   ├── app.js              # Application entry
│   ├── config/             # Configuration
│   ├── controllers/        # Request handlers
│   ├── middlewares/        # Koa middlewares
│   ├── models/             # Sequelize models
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   └── utils/              # Utilities
├── scripts/                # Database scripts
└── test/                   # Tests
```

## License

MIT
