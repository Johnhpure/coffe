import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    storeId: null,
    storeName: '',
  }),

  getters: {
    // Total count of items
    totalCount: (state) => {
      return state.items.reduce((sum, item) => sum + item.quantity, 0)
    },

    // Total price
    totalPrice: (state) => {
      return state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    },

    // Is cart empty
    isEmpty: (state) => state.items.length === 0,

    // Get items grouped by category
    groupedItems: (state) => {
      const groups = {}
      state.items.forEach((item) => {
        const category = item.categoryName || 'Other'
        if (!groups[category]) {
          groups[category] = []
        }
        groups[category].push(item)
      })
      return groups
    },
  },

  actions: {
    // Set current store
    setStore(store) {
      if (this.storeId && this.storeId !== store.id && this.items.length > 0) {
        // Store changed, clear cart
        this.clearCart()
      }
      this.storeId = store.id
      this.storeName = store.name
    },

    // Add item to cart
    addItem(product, specs = {}) {
      // Generate unique key based on product and specs
      const specKey = JSON.stringify(specs)
      const existingIndex = this.items.findIndex(
        (item) => item.productId === product.id && JSON.stringify(item.specs) === specKey
      )

      if (existingIndex > -1) {
        // Update quantity
        this.items[existingIndex].quantity += 1
      } else {
        // Calculate price with specs
        let price = parseFloat(product.price || product.base_price)
        if (specs.cup_size && product.specs?.cup_sizes) {
          const cupSize = product.specs.cup_sizes.find((s) => s.name === specs.cup_size)
          if (cupSize) {
            price += cupSize.price_delta || 0
          }
        }

        // Add new item
        this.items.push({
          productId: product.id,
          productName: product.name,
          productImage: product.image_url,
          price,
          quantity: 1,
          specs,
          categoryName: product.category?.name,
        })
      }
    },

    // Update item quantity
    updateQuantity(index, delta) {
      if (index < 0 || index >= this.items.length) return

      const newQuantity = this.items[index].quantity + delta
      if (newQuantity <= 0) {
        this.items.splice(index, 1)
      } else {
        this.items[index].quantity = newQuantity
      }
    },

    // Remove item
    removeItem(index) {
      if (index >= 0 && index < this.items.length) {
        this.items.splice(index, 1)
      }
    },

    // Clear cart
    clearCart() {
      this.items = []
    },

    // Get cart data for order
    getOrderItems() {
      return this.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        specs: item.specs,
      }))
    },
  },

  // Persist to storage
  persist: {
    key: 'coffee-cart',
    storage: {
      getItem: (key) => uni.getStorageSync(key),
      setItem: (key, value) => uni.setStorageSync(key, value),
    },
  },
})
