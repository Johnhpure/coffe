import { get, post, patch } from '@/utils/request'

// WeChat login
export const wxLogin = (code) => post('/auth/login', { code })

// Refresh token
export const refreshToken = () => post('/auth/refresh')

// Bind phone
export const bindPhone = (data) => post('/auth/bind-phone', data)

// Get current user
export const getProfile = () => get('/users/me')

// Update profile
export const updateProfile = (data) => patch('/users/me', data)
