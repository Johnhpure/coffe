import { get } from '@/utils/request'

// Get categories
export const getCategories = () => get('/categories')

// Get products
export const getProducts = (params) => get('/products', params)

// Get product detail
export const getProduct = (id) => get(`/products/${id}`)

// Get featured products
export const getFeaturedProducts = () => get('/products/featured')

// Get new products
export const getNewProducts = () => get('/products/new')
