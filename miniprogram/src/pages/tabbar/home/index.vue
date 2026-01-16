<template>
  <view class="home">
    <!-- Header with location -->
    <view class="home__header">
      <view class="home__location" @click="selectStore">
        <text class="home__location-icon">📍</text>
        <text class="home__location-name">{{ currentStoreName }}</text>
        <text class="home__location-arrow">›</text>
      </view>
    </view>

    <!-- Banner -->
    <view class="home__banner">
      <swiper class="home__swiper" circular autoplay indicator-dots>
        <swiper-item v-for="(banner, index) in banners" :key="index">
          <image class="home__swiper-image" :src="banner.image" mode="aspectFill" />
        </swiper-item>
      </swiper>
    </view>

    <!-- Quick Order -->
    <view class="home__quick card">
      <view class="home__quick-title">Quick Order</view>
      <view class="home__quick-btn" @click="goToMenu">
        <text>Start Order</text>
        <text class="home__quick-arrow">→</text>
      </view>
    </view>

    <!-- Featured Products -->
    <view class="home__section">
      <view class="home__section-header">
        <text class="home__section-title">Featured</text>
        <text class="home__section-more" @click="goToMenu">View All ›</text>
      </view>
      <scroll-view class="home__products" scroll-x>
        <view
          v-for="product in featuredProducts"
          :key="product.id"
          class="home__product-item"
        >
          <ProductCard
            :product="product"
            @click="goToProduct(product)"
            @add="addToCart(product)"
          />
        </view>
      </scroll-view>
    </view>

    <!-- New Products -->
    <view v-if="newProducts.length" class="home__section">
      <view class="home__section-header">
        <text class="home__section-title">New Arrivals</text>
      </view>
      <scroll-view class="home__products" scroll-x>
        <view
          v-for="product in newProducts"
          :key="product.id"
          class="home__product-item"
        >
          <ProductCard
            :product="product"
            @click="goToProduct(product)"
            @add="addToCart(product)"
          />
        </view>
      </scroll-view>
    </view>

    <!-- Cart Badge -->
    <view v-if="cartCount > 0" class="home__cart-badge" @click="goToCart">
      <text class="home__cart-icon">🛒</text>
      <text class="home__cart-count">{{ cartCount }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAppStore, useCartStore } from '@/store'
import { getFeaturedProducts, getNewProducts } from '@/api/product'
import ProductCard from '@/components/coffee-ui/business/ProductCard.vue'

const appStore = useAppStore()
const cartStore = useCartStore()

const featuredProducts = ref([])
const newProducts = ref([])
const banners = ref([
  { image: '/static/images/banner1.png' },
  { image: '/static/images/banner2.png' },
])

const currentStoreName = computed(() => {
  return appStore.currentStore?.name || 'Select Store'
})

const cartCount = computed(() => cartStore.totalCount)

onMounted(async () => {
  try {
    featuredProducts.value = await getFeaturedProducts()
    newProducts.value = await getNewProducts()
  } catch (error) {
    console.error('Load products failed:', error)
  }
})

const selectStore = () => {
  // TODO: Open store selector
  uni.showToast({ title: 'Store selector', icon: 'none' })
}

const goToMenu = () => {
  uni.switchTab({ url: '/pages/tabbar/menu/index' })
}

const goToProduct = (product) => {
  uni.navigateTo({ url: `/pages/subpages/goods/detail?id=${product.id}` })
}

const addToCart = (product) => {
  if (!appStore.currentStore) {
    uni.showToast({ title: 'Please select a store first', icon: 'none' })
    return
  }
  cartStore.setStore(appStore.currentStore)
  cartStore.addItem(product)
  uni.showToast({ title: 'Added to cart', icon: 'success' })
}

const goToCart = () => {
  uni.navigateTo({ url: '/pages/subpages/checkout/cart' })
}
</script>

<style lang="scss" scoped>
.home {
  min-height: 100vh;
  padding-bottom: 120rpx;

  &__header {
    background: linear-gradient(180deg, $primary-color 0%, $primary-color 60%, transparent 100%);
    padding: $spacing-md;
    padding-top: 40rpx;
  }

  &__location {
    display: flex;
    align-items: center;
    color: $text-white;

    &-icon {
      margin-right: 8rpx;
    }

    &-name {
      font-size: $font-md;
      font-weight: $font-medium;
    }

    &-arrow {
      margin-left: 8rpx;
      font-size: $font-lg;
    }
  }

  &__banner {
    margin: -40rpx $spacing-md $spacing-md;
  }

  &__swiper {
    height: 300rpx;
    border-radius: $radius-lg;
    overflow: hidden;

    &-image {
      width: 100%;
      height: 100%;
    }
  }

  &__quick {
    margin: 0 $spacing-md $spacing-md;
    padding: $spacing-lg;
    @include flex-between;

    &-title {
      font-size: $font-lg;
      font-weight: $font-bold;
    }

    &-btn {
      @include flex-center;
      padding: $spacing-sm $spacing-lg;
      background-color: $primary-color;
      border-radius: $radius-pill;
      color: $text-white;
      font-weight: $font-medium;
    }

    &-arrow {
      margin-left: 8rpx;
    }
  }

  &__section {
    margin-bottom: $spacing-lg;

    &-header {
      @include flex-between;
      padding: 0 $spacing-md $spacing-md;
    }

    &-title {
      font-size: $font-lg;
      font-weight: $font-bold;
    }

    &-more {
      font-size: $font-sm;
      color: $primary-color;
    }
  }

  &__products {
    white-space: nowrap;
    padding: 0 $spacing-md;
  }

  &__product-item {
    display: inline-block;
    width: 280rpx;
    margin-right: $spacing-md;
    vertical-align: top;

    &:last-child {
      margin-right: 0;
    }
  }

  &__cart-badge {
    position: fixed;
    right: $spacing-lg;
    bottom: 180rpx;
    @include flex-center;
    width: 100rpx;
    height: 100rpx;
    background-color: $primary-color;
    border-radius: 50%;
    box-shadow: $shadow-lg;

    &-icon {
      font-size: 40rpx;
    }

    &-count {
      position: absolute;
      top: 0;
      right: 0;
      min-width: 36rpx;
      height: 36rpx;
      padding: 0 8rpx;
      background-color: #ff4d4f;
      border-radius: 18rpx;
      color: $text-white;
      font-size: $font-xs;
      text-align: center;
      line-height: 36rpx;
    }
  }
}
</style>
