// Format price to display string
export const formatPrice = (price) => {
  if (price === null || price === undefined) return '0.00'
  return parseFloat(price).toFixed(2)
}

// Format date to display string
export const formatDate = (date, format = 'YYYY-MM-DD HH:mm') => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
}

// Format distance
export const formatDistance = (meters) => {
  if (!meters) return ''
  if (meters < 1000) {
    return `${Math.round(meters)}m`
  }
  return `${(meters / 1000).toFixed(1)}km`
}

// Order status map
export const orderStatusMap = {
  0: { text: 'Awaiting Payment', color: '#faad14' },
  1: { text: 'Paid', color: '#52c41a' },
  2: { text: 'Preparing', color: '#1890ff' },
  3: { text: 'Ready', color: '#52c41a' },
  4: { text: 'Completed', color: '#8c8c8c' },
  5: { text: 'Canceled', color: '#8c8c8c' },
  6: { text: 'Refunded', color: '#ff4d4f' },
}

// Get order status info
export const getOrderStatus = (status) => {
  return orderStatusMap[status] || { text: 'Unknown', color: '#8c8c8c' }
}
