import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'
import MainLayout from '@/layouts/MainLayout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import ProductList from '@/pages/product/ProductList'
import ProductEdit from '@/pages/product/ProductEdit'
import CategoryList from '@/pages/category/CategoryList'
import OrderList from '@/pages/order/OrderList'
import OrderDetail from '@/pages/order/OrderDetail'
import StoreList from '@/pages/store/StoreList'
import StoreEdit from '@/pages/store/StoreEdit'
import CouponList from '@/pages/coupon/CouponList'
import CouponEdit from '@/pages/coupon/CouponEdit'
import UserList from '@/pages/user/UserList'

// 路由守卫组件
const ProtectedRoute = ({ children }) => {
  const token = useAuthStore((state) => state.token)
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<ProductList />} />
          <Route path="products/new" element={<ProductEdit />} />
          <Route path="products/:id" element={<ProductEdit />} />
          <Route path="categories" element={<CategoryList />} />
          <Route path="orders" element={<OrderList />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="stores" element={<StoreList />} />
          <Route path="stores/new" element={<StoreEdit />} />
          <Route path="stores/:id" element={<StoreEdit />} />
          <Route path="coupons" element={<CouponList />} />
          <Route path="coupons/new" element={<CouponEdit />} />
          <Route path="coupons/:id" element={<CouponEdit />} />
          <Route path="users" element={<UserList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
