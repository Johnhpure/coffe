<template>
  <view class="status">
    <view class="status__header" :class="`status__header--${statusClass}`">
      <text class="status__icon">{{ statusIcon }}</text>
      <text class="status__text">{{ statusText }}</text>
      <text v-if="order.pickup_code" class="status__code">
        Pickup Code: {{ order.pickup_code }}
      </text>
    </view>

    <view class="status__info card">
      <view class="status__info-row">
        <text class="status__info-label">Order No.</text>
        <text class="status__info-value">{{ order.order_no }}</text>
      </view>
      <view class="status__info-row">
        <text class="status__info-label">Store</text>
        <text class="status__info-value">{{ order.store?.name }}</text>
      </view>
      <view class="status__info-row">
        <text class="status__info-label">Time</text>
        <text class="status__info-value">{{ formatDate(order.created_at) }}</text>
      </view>
    </view>

    <view class="status__items card">
      <view class="status__items-title">Order Items</view>
      <view v-for="item in order.items" :key="item.id" class="status__item">
        <text class="status__item-name">{{ item.product_name }}</text>
        <text class="status__item-qty">x{{ item.quantity }}</text>
        <text class="status__item-price">¥{{ item.price }}</text>
      </view>
      <view class="status__items-total">
        <text>Total</text>
        <CPrice :value="order.pay_amount" />
      </view>
    </view>

    <view class="status__actions">
      <CButton v-if="order.status === 0" type="primary" @click="pay">
        Pay Now
      </CButton>
      <CButton v-else type="ghost" @click="goHome">
        Back to Home
      </CButton>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getOrder } from '@/api/order'
import { formatDate, getOrderStatus } from '@/utils/format'
import CButton from '@/components/coffee-ui/base/CButton.vue'
import CPrice from '@/components/coffee-ui/base/CPrice.vue'

const order = ref({})

const statusInfo = computed(() => getOrderStatus(order.value.status))
const statusText = computed(() => statusInfo.value.text)
const statusClass = computed(() => {
  const status = order.value.status
  if (status === 3) return 'ready'
  if (status >= 4) return 'done'
  if (status === 0) return 'pending'
  return 'processing'
})
const statusIcon = computed(() => {
  const status = order.value.status
  if (status === 3) return '✅'
  if (status >= 4) return '🎉'
  if (status === 0) return '⏳'
  return '☕'
})

onLoad(async (options) => {
  if (options.id) {
    await loadOrder(options.id)
  }
})

const loadOrder = async (id) => {
  try {
    order.value = await getOrder(id)
  } catch (error) {
    console.error('Load order failed:', error)
  }
}

const pay = () => {
  uni.navigateTo({ url: `/pages/subpages/checkout/confirm?orderId=${order.value.id}` })
}

const goHome = () => {
  uni.switchTab({ url: '/pages/tabbar/home/index' })
}
</script>

<style lang="scss" scoped>
.status {
  min-height: 100vh;
  background-color: $bg-secondary;

  &__header {
    padding: $spacing-xl $spacing-lg;
    text-align: center;
    color: $text-white;

    &--pending {
      background-color: #faad14;
    }

    &--processing {
      background-color: #1890ff;
    }

    &--ready {
      background-color: $primary-color;
    }

    &--done {
      background-color: #8c8c8c;
    }
  }

  &__icon {
    display: block;
    font-size: 80rpx;
    margin-bottom: $spacing-sm;
  }

  &__text {
    display: block;
    font-size: $font-xl;
    font-weight: $font-bold;
  }

  &__code {
    display: block;
    margin-top: $spacing-md;
    font-size: $font-xxl;
    font-weight: $font-bold;
    letter-spacing: 8rpx;
  }

  &__info {
    margin: $spacing-md;
    padding: $spacing-md;

    &-row {
      @include flex-between;
      padding: $spacing-sm 0;
    }

    &-label {
      color: $text-secondary;
    }
  }

  &__items {
    margin: $spacing-md;
    padding: $spacing-md;

    &-title {
      font-weight: $font-medium;
      margin-bottom: $spacing-md;
    }

    &-total {
      @include flex-between;
      margin-top: $spacing-md;
      padding-top: $spacing-md;
      border-top: 1rpx solid $border-light;
      font-weight: $font-medium;
    }
  }

  &__item {
    @include flex-between;
    padding: $spacing-sm 0;

    &-name {
      flex: 1;
    }

    &-qty {
      width: 80rpx;
      text-align: center;
      color: $text-secondary;
    }

    &-price {
      width: 120rpx;
      text-align: right;
    }
  }

  &__actions {
    padding: $spacing-lg;
  }
}
</style>
