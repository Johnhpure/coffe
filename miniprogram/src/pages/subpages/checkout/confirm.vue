<template>
  <view class="confirm">
    <!-- Store info -->
    <view class="confirm__store card">
      <view class="confirm__store-header">
        <text class="confirm__store-icon">📍</text>
        <text class="confirm__store-title">Pickup Store</text>
      </view>
      <text class="confirm__store-name">{{ storeName }}</text>
    </view>

    <!-- Items -->
    <view class="confirm__items card">
      <view class="confirm__items-header">
        <text>Order Items</text>
        <text class="confirm__items-count">{{ totalCount }} items</text>
      </view>
      <view v-for="(item, index) in items" :key="index" class="confirm__item">
        <text class="confirm__item-name">{{ item.productName }}</text>
        <text class="confirm__item-specs">{{ formatSpecs(item.specs) }}</text>
        <view class="confirm__item-footer">
          <text class="confirm__item-price">¥{{ item.price.toFixed(2) }}</text>
          <text class="confirm__item-qty">x{{ item.quantity }}</text>
        </view>
      </view>
    </view>

    <!-- Summary -->
    <view class="confirm__summary card">
      <view class="confirm__summary-row">
        <text>Subtotal</text>
        <text>¥{{ totalPrice.toFixed(2) }}</text>
      </view>
      <view class="confirm__summary-row">
        <text>Discount</text>
        <text class="confirm__summary-discount">-¥0.00</text>
      </view>
      <view class="confirm__summary-row confirm__summary-total">
        <text>Total</text>
        <CPrice :value="totalPrice" size="large" />
      </view>
    </view>

    <!-- Footer -->
    <view class="confirm__footer">
      <view class="confirm__footer-price">
        <text class="confirm__footer-label">Total:</text>
        <CPrice :value="totalPrice" size="large" />
      </view>
      <CButton type="primary" size="large" :loading="submitting" @click="submit">
        Place Order
      </CButton>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useCartStore, useAppStore } from '@/store'
import { createOrder } from '@/api/order'
import { createPrepay, simulatePayment } from '@/api/payment'
import CButton from '@/components/coffee-ui/base/CButton.vue'
import CPrice from '@/components/coffee-ui/base/CPrice.vue'

const cartStore = useCartStore()
const appStore = useAppStore()

const submitting = ref(false)

const items = computed(() => cartStore.items)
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

const submit = async () => {
  if (submitting.value) return

  submitting.value = true
  try {
    // Create order
    const order = await createOrder({
      storeId: cartStore.storeId,
      items: cartStore.getOrderItems(),
      pickupType: 1,
    })

    // Get prepay data
    const prepayData = await createPrepay(order.id)

    // Simulate payment in sandbox mode
    await simulatePayment(prepayData.outTradeNo)

    // Clear cart
    cartStore.clearCart()

    // Navigate to status page
    uni.redirectTo({ url: `/pages/subpages/checkout/status?id=${order.id}` })
  } catch (error) {
    console.error('Submit order failed:', error)
    uni.showToast({ title: error.message || 'Order failed', icon: 'none' })
  } finally {
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.confirm {
  min-height: 100vh;
  background-color: $bg-secondary;
  padding: $spacing-md;
  padding-bottom: 200rpx;

  &__store {
    padding: $spacing-md;
    margin-bottom: $spacing-md;

    &-header {
      display: flex;
      align-items: center;
      margin-bottom: $spacing-sm;
    }

    &-icon {
      margin-right: 8rpx;
    }

    &-title {
      font-size: $font-sm;
      color: $text-secondary;
    }

    &-name {
      font-weight: $font-medium;
    }
  }

  &__items {
    padding: $spacing-md;
    margin-bottom: $spacing-md;

    &-header {
      @include flex-between;
      margin-bottom: $spacing-md;
      font-weight: $font-medium;
    }

    &-count {
      font-size: $font-sm;
      color: $text-secondary;
    }
  }

  &__item {
    padding: $spacing-sm 0;
    border-bottom: 1rpx solid $border-light;

    &:last-child {
      border-bottom: none;
    }

    &-name {
      display: block;
      font-weight: $font-medium;
    }

    &-specs {
      display: block;
      margin-top: 4rpx;
      font-size: $font-sm;
      color: $text-secondary;
    }

    &-footer {
      @include flex-between;
      margin-top: $spacing-sm;
    }

    &-price {
      color: $text-primary;
    }

    &-qty {
      color: $text-secondary;
    }
  }

  &__summary {
    padding: $spacing-md;

    &-row {
      @include flex-between;
      padding: $spacing-sm 0;
    }

    &-discount {
      color: $primary-color;
    }

    &-total {
      border-top: 1rpx solid $border-light;
      margin-top: $spacing-sm;
      padding-top: $spacing-md;
      font-weight: $font-medium;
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

    &-price {
      @include flex-between;
      margin-bottom: $spacing-md;
    }

    &-label {
      color: $text-secondary;
    }
  }
}
</style>
