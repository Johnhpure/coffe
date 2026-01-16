<template>
  <view class="menu">
    <!-- Store selector -->
    <view class="menu__store" @click="selectStore">
      <text class="menu__store-name">{{ currentStoreName }}</text>
      <text class="menu__store-arrow">›</text>
    </view>

    <!-- Category tabs + Product list -->
    <view class="menu__main">
      <!-- Categories sidebar -->
      <scroll-view class="menu__categories" scroll-y>
        <view
          v-for="category in categories"
          :key="category.id"
          class="menu__category"
          :class="{ 'menu__category--active': currentCategory === category.id }"
          @click="selectCategory(category)"
        >
          {{ category.name }}
        </view>
      </scroll-view>

      <!-- Products list -->
      <scroll-view
        class="menu__products"
        scroll-y
        @scrolltolower="loadMore"
      >
        <view v-if="loading" class="menu__loading">Loading...</view>
        <view v-else-if="products.length === 0" class="menu__empty">
          No products found
        </view>
        <view v-else>
          <ProductCard
            v-for="product in products"
            :key="product.id"
            :product="product"
            mode="list"
            class="menu__product-item"
            @click="goToProduct(product)"
            @add="showSpecSelector(product)"
          />
        </view>
      </scroll-view>
    </view>

    <!-- Cart bar -->
    <view v-if="cartCount > 0" class="menu__cart" @click="goToCart">
      <view class="menu__cart-info">
        <text class="menu__cart-icon">🛒</text>
        <text class="menu__cart-count">{{ cartCount }} items</text>
      </view>
      <view class="menu__cart-price">
        <text>¥{{ cartTotal.toFixed(2) }}</text>
      </view>
      <view class="menu__cart-btn">
        Checkout
      </view>
    </view>

    <!-- Spec selector popup -->
    <view v-if="showSpecs" class="spec-popup" @click.self="closeSpecSelector">
      <view class="spec-popup__content">
        <view class="spec-popup__header">
          <text class="spec-popup__title">{{ selectedProduct?.name }}</text>
          <text class="spec-popup__close" @click="closeSpecSelector">×</text>
        </view>

        <!-- Cup size -->
        <view v-if="selectedProduct?.specs?.cup_sizes" class="spec-popup__section">
          <text class="spec-popup__label">Size</text>
          <view class="spec-popup__options">
            <view
              v-for="size in selectedProduct.specs.cup_sizes"
              :key="size.name"
              class="spec-popup__option"
              :class="{ 'spec-popup__option--active': selectedSpecs.cup_size === size.name }"
              @click="selectSpec('cup_size', size.name)"
            >
              {{ size.name }}
              <text v-if="size.price_delta" class="spec-popup__option-price">
                +¥{{ size.price_delta }}
              </text>
            </view>
          </view>
        </view>

        <!-- Temperature -->
        <view v-if="selectedProduct?.specs?.temperatures" class="spec-popup__section">
          <text class="spec-popup__label">Temperature</text>
          <view class="spec-popup__options">
            <view
              v-for="temp in selectedProduct.specs.temperatures"
              :key="temp"
              class="spec-popup__option"
              :class="{ 'spec-popup__option--active': selectedSpecs.temperature === temp }"
              @click="selectSpec('temperature', temp)"
            >
              {{ temp }}
            </view>
          </view>
        </view>

        <!-- Sugar level -->
        <view v-if="selectedProduct?.specs?.sugar_levels" class="spec-popup__section">
          <text class="spec-popup__label">Sugar</text>
          <view class="spec-popup__options">
            <view
              v-for="sugar in selectedProduct.specs.sugar_levels"
              :key="sugar"
              class="spec-popup__option"
              :class="{ 'spec-popup__option--active': selectedSpecs.sugar_level === sugar }"
              @click="selectSpec('sugar_level', sugar)"
            >
              {{ sugar }}
            </view>
          </view>
        </view>

        <view class="spec-popup__footer">
          <CButton type="primary" size="large" @click="confirmAdd">
            Add to Cart - ¥{{ calculatedPrice.toFixed(2) }}
          </CButton>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useAppStore, useCartStore } from '@/store'
import { getCategories } from '@/api/product'
import { getStoreProducts } from '@/api/store'
import ProductCard from '@/components/coffee-ui/business/ProductCard.vue'
import CButton from '@/components/coffee-ui/base/CButton.vue'

const appStore = useAppStore()
const cartStore = useCartStore()

const categories = ref([])
const products = ref([])
const currentCategory = ref(null)
const loading = ref(false)

// Spec selector
const showSpecs = ref(false)
const selectedProduct = ref(null)
const selectedSpecs = ref({
  cup_size: '',
  temperature: '',
  sugar_level: '',
})

const currentStoreName = computed(() => {
  return appStore.currentStore?.name || 'Select Store'
})

const cartCount = computed(() => cartStore.totalCount)
const cartTotal = computed(() => cartStore.totalPrice)

const calculatedPrice = computed(() => {
  if (!selectedProduct.value) return 0
  let price = parseFloat(selectedProduct.value.price || selectedProduct.value.base_price)
  if (selectedSpecs.value.cup_size && selectedProduct.value.specs?.cup_sizes) {
    const size = selectedProduct.value.specs.cup_sizes.find(
      (s) => s.name === selectedSpecs.value.cup_size
    )
    if (size) price += size.price_delta || 0
  }
  return price
})

onMounted(async () => {
  await loadCategories()
})

watch(() => appStore.currentStore, async (newStore) => {
  if (newStore) {
    await loadProducts()
  }
}, { immediate: true })

const loadCategories = async () => {
  try {
    categories.value = await getCategories()
    if (categories.value.length > 0) {
      currentCategory.value = categories.value[0].id
    }
  } catch (error) {
    console.error('Load categories failed:', error)
  }
}

const loadProducts = async () => {
  if (!appStore.currentStore) return

  loading.value = true
  try {
    const params = currentCategory.value ? { categoryId: currentCategory.value } : {}
    products.value = await getStoreProducts(appStore.currentStore.id, params)
  } catch (error) {
    console.error('Load products failed:', error)
  } finally {
    loading.value = false
  }
}

const selectCategory = (category) => {
  currentCategory.value = category.id
  loadProducts()
}

const selectStore = () => {
  uni.showToast({ title: 'Store selector', icon: 'none' })
}

const goToProduct = (product) => {
  uni.navigateTo({ url: `/pages/subpages/goods/detail?id=${product.id}` })
}

const showSpecSelector = (product) => {
  if (!appStore.currentStore) {
    uni.showToast({ title: 'Please select a store first', icon: 'none' })
    return
  }

  selectedProduct.value = product
  selectedSpecs.value = {
    cup_size: product.specs?.cup_sizes?.[0]?.name || '',
    temperature: product.specs?.temperatures?.[0] || '',
    sugar_level: product.specs?.sugar_levels?.[0] || '',
  }
  showSpecs.value = true
}

const closeSpecSelector = () => {
  showSpecs.value = false
  selectedProduct.value = null
}

const selectSpec = (type, value) => {
  selectedSpecs.value[type] = value
}

const confirmAdd = () => {
  cartStore.setStore(appStore.currentStore)
  cartStore.addItem(selectedProduct.value, { ...selectedSpecs.value })
  closeSpecSelector()
  uni.showToast({ title: 'Added to cart', icon: 'success' })
}

const goToCart = () => {
  uni.navigateTo({ url: '/pages/subpages/checkout/cart' })
}

const loadMore = () => {
  // TODO: Implement pagination
}
</script>

<style lang="scss" scoped>
.menu {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: $bg-secondary;

  &__store {
    @include flex-between;
    padding: $spacing-md;
    background-color: $bg-primary;
    border-bottom: 1rpx solid $border-light;

    &-name {
      font-size: $font-md;
      font-weight: $font-medium;
    }

    &-arrow {
      color: $text-secondary;
    }
  }

  &__main {
    flex: 1;
    display: flex;
    overflow: hidden;
  }

  &__categories {
    width: 180rpx;
    background-color: $bg-secondary;
  }

  &__category {
    padding: $spacing-md;
    font-size: $font-sm;
    color: $text-secondary;
    text-align: center;

    &--active {
      background-color: $bg-primary;
      color: $primary-color;
      font-weight: $font-medium;
      border-left: 6rpx solid $primary-color;
    }
  }

  &__products {
    flex: 1;
    background-color: $bg-primary;
    padding: $spacing-sm;
  }

  &__product-item {
    margin-bottom: $spacing-sm;
  }

  &__loading,
  &__empty {
    padding: $spacing-xl;
    text-align: center;
    color: $text-secondary;
  }

  &__cart {
    @include flex-between;
    padding: $spacing-md;
    background-color: #333;
    color: $text-white;

    &-info {
      display: flex;
      align-items: center;
    }

    &-icon {
      margin-right: 8rpx;
    }

    &-count {
      font-size: $font-sm;
    }

    &-price {
      font-size: $font-lg;
      font-weight: $font-bold;
    }

    &-btn {
      padding: $spacing-sm $spacing-lg;
      background-color: $primary-color;
      border-radius: $radius-pill;
      font-weight: $font-medium;
    }
  }
}

// Spec popup
.spec-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 100;
  display: flex;
  align-items: flex-end;

  &__content {
    width: 100%;
    background-color: $bg-primary;
    border-radius: $radius-lg $radius-lg 0 0;
    padding: $spacing-lg;
    max-height: 80vh;
    overflow-y: auto;
  }

  &__header {
    @include flex-between;
    margin-bottom: $spacing-lg;
  }

  &__title {
    font-size: $font-lg;
    font-weight: $font-bold;
  }

  &__close {
    font-size: 48rpx;
    color: $text-secondary;
    line-height: 1;
  }

  &__section {
    margin-bottom: $spacing-lg;
  }

  &__label {
    display: block;
    margin-bottom: $spacing-sm;
    font-size: $font-sm;
    color: $text-secondary;
  }

  &__options {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;
  }

  &__option {
    padding: $spacing-sm $spacing-md;
    background-color: $bg-secondary;
    border-radius: $radius-md;
    font-size: $font-sm;
    border: 2rpx solid transparent;

    &--active {
      background-color: $primary-light;
      border-color: $primary-color;
      color: $primary-color;
    }

    &-price {
      margin-left: 8rpx;
      color: $text-secondary;
      font-size: $font-xs;
    }
  }

  &__footer {
    margin-top: $spacing-lg;
  }
}
</style>
