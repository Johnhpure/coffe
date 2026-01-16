<template>
  <view class="cart">
    <view v-if="isEmpty" class="cart__empty">
      <text class="cart__empty-icon">🛒</text>
      <text class="cart__empty-text">Your cart is empty</text>
      <CButton type="primary" @click="goToMenu">Start Ordering</CButton>
    </view>

    <view v-else>
      <view class="cart__store">
        <text class="cart__store-icon">📍</text>
        <text class="cart__store-name">{{ storeName }}</text>
      </view>

      <view class="cart__items">
        <view v-for="(item, index) in items" :key="index" class="cart__item card">
          <image
            class="cart__item-image"
            :src="item.productImage || '/static/images/placeholder.png'"
            mode="aspectFill"
          />
          <view class="cart__item-info">
            <text class="cart__item-name">{{ item.productName }}</text>
            <text class="cart__item-specs">
              {{ formatSpecs(item.specs) }}
            </text>
            <view class="cart__item-footer">
              <CPrice :value="item.price" />
              <view class="cart__item-qty">
                <view class="cart__item-btn" @click="updateQty(index, -1)">-</view>
                <text class="cart__item-num">{{ item.quantity }}</text>
                <view class="cart__item-btn" @click="updateQty(index, 1)">+</view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="cart__footer">
        <view class="cart__total">
          <text class="cart__total-label">Total:</text>
          <CPrice :value="totalPrice" size="large" />
        </view>
        <CButton type="primary" size="large" @click="checkout">
          Checkout ({{ totalCount }})
        </CButton>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useCartStore } from '@/store'
import CButton from '@/components/coffee-ui/base/CButton.vue'
import CPrice from '@/components/coffee-ui/base/CPrice.vue'

const cartStore = useCartStore()

const items = computed(() => cartStore.items)
const isEmpty = computed(() => cartStore.isEmpty)
const totalCount = computed(() => cartStore.totalCount)
const totalPrice = computed(() => cartStore.totalPrice)
const storeName = computed(() => cartStore.storeName)

const formatSpecs = (specs) => {
  if (!specs) return ''
  const parts = []
  if (specs.cup_size) parts.push(specs.cup_size)
  if (specs.temperature) parts.push(specs.temperature)
  if (specs.sugar_level) parts.push(specs.sugar_level)
  return parts.join(' · ')
}

const updateQty = (index, delta) => {
  cartStore.updateQuantity(index, delta)
}

const goToMenu = () => {
  uni.switchTab({ url: '/pages/tabbar/menu/index' })
}

const checkout = () => {
  uni.navigateTo({ url: '/pages/subpages/checkout/confirm' })
}
</script>

<style lang="scss" scoped>
.cart {
  min-height: 100vh;
  background-color: $bg-secondary;
  padding-bottom: 200rpx;

  &__empty {
    padding: 200rpx $spacing-lg;
    text-align: center;

    &-icon {
      display: block;
      font-size: 120rpx;
      margin-bottom: $spacing-lg;
    }

    &-text {
      display: block;
      margin-bottom: $spacing-lg;
      color: $text-secondary;
    }
  }

  &__store {
    display: flex;
    align-items: center;
    padding: $spacing-md;
    background-color: $bg-primary;

    &-icon {
      margin-right: 8rpx;
    }

    &-name {
      font-weight: $font-medium;
    }
  }

  &__items {
    padding: $spacing-md;
  }

  &__item {
    display: flex;
    padding: $spacing-md;
    margin-bottom: $spacing-md;

    &-image {
      width: 160rpx;
      height: 160rpx;
      border-radius: $radius-md;
      margin-right: $spacing-md;
    }

    &-info {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    &-name {
      font-weight: $font-medium;
    }

    &-specs {
      margin-top: 8rpx;
      font-size: $font-sm;
      color: $text-secondary;
    }

    &-footer {
      @include flex-between;
      margin-top: auto;
    }

    &-qty {
      display: flex;
      align-items: center;
    }

    &-btn {
      @include flex-center;
      width: 48rpx;
      height: 48rpx;
      background-color: $bg-secondary;
      border-radius: 50%;
      font-size: $font-lg;
    }

    &-num {
      width: 60rpx;
      text-align: center;
    }
  }

  &__footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: $spacing-md $spacing-lg;
    background-color: $bg-primary;
    box-shadow: 0 -4rpx 12rpx rgba(0, 0, 0, 0.05);
  }

  &__total {
    @include flex-between;
    margin-bottom: $spacing-md;

    &-label {
      color: $text-secondary;
    }
  }
}
</style>
