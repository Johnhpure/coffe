<template>
  <view class="orders">
    <!-- Tabs -->
    <view class="orders__tabs">
      <view
        v-for="tab in tabs"
        :key="tab.value"
        class="orders__tab"
        :class="{ 'orders__tab--active': currentTab === tab.value }"
        @click="switchTab(tab.value)"
      >
        {{ tab.label }}
      </view>
    </view>

    <!-- Order list -->
    <scroll-view
      class="orders__list"
      scroll-y
      @scrolltolower="loadMore"
    >
      <view v-if="loading && orders.length === 0" class="orders__loading">
        Loading...
      </view>
      <view v-else-if="orders.length === 0" class="orders__empty">
        <text class="orders__empty-icon">📋</text>
        <text class="orders__empty-text">No orders yet</text>
      </view>
      <view v-else>
        <view
          v-for="order in orders"
          :key="order.id"
          class="orders__item card"
          @click="goToDetail(order)"
        >
          <view class="orders__item-header">
            <text class="orders__item-store">{{ order.store?.name }}</text>
            <text
              class="orders__item-status"
              :style="{ color: getStatus(order.status).color }"
            >
              {{ getStatus(order.status).text }}
            </text>
          </view>

          <view class="orders__item-products">
            <view
              v-for="item in order.items?.slice(0, 3)"
              :key="item.id"
              class="orders__item-product"
            >
              <image
                class="orders__item-image"
                :src="item.product_image || '/static/images/placeholder.png'"
                mode="aspectFill"
              />
            </view>
            <view v-if="order.items?.length > 3" class="orders__item-more">
              +{{ order.items.length - 3 }}
            </view>
          </view>

          <view class="orders__item-footer">
            <text class="orders__item-total">
              {{ order.items?.length }} items · ¥{{ order.pay_amount }}
            </text>
            <view class="orders__item-actions">
              <view
                v-if="order.status === 0"
                class="orders__item-btn orders__item-btn--primary"
                @click.stop="payOrder(order)"
              >
                Pay Now
              </view>
              <view
                v-else-if="order.status === 3"
                class="orders__item-btn"
                @click.stop="confirmPickup(order)"
              >
                Picked Up
              </view>
              <view
                v-else
                class="orders__item-btn"
                @click.stop="reorder(order)"
              >
                Reorder
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getOrders } from '@/api/order'
import { getOrderStatus } from '@/utils/format'

const tabs = [
  { label: 'All', value: '' },
  { label: 'Unpaid', value: '0' },
  { label: 'Processing', value: '1,2' },
  { label: 'Ready', value: '3' },
  { label: 'Completed', value: '4' },
]

const currentTab = ref('')
const orders = ref([])
const loading = ref(false)
const page = ref(1)
const hasMore = ref(true)

onMounted(() => {
  loadOrders()
})

const loadOrders = async () => {
  loading.value = true
  try {
    const params = { page: page.value, pageSize: 10 }
    if (currentTab.value) {
      params.status = currentTab.value.split(',').map(Number)[0]
    }
    const result = await getOrders(params)
    if (page.value === 1) {
      orders.value = result.list
    } else {
      orders.value = [...orders.value, ...result.list]
    }
    hasMore.value = result.pagination.hasMore
  } catch (error) {
    console.error('Load orders failed:', error)
  } finally {
    loading.value = false
  }
}

const switchTab = (value) => {
  currentTab.value = value
  page.value = 1
  loadOrders()
}

const loadMore = () => {
  if (!hasMore.value || loading.value) return
  page.value++
  loadOrders()
}

const getStatus = (status) => getOrderStatus(status)

const goToDetail = (order) => {
  uni.navigateTo({ url: `/pages/subpages/checkout/status?id=${order.id}` })
}

const payOrder = (order) => {
  uni.navigateTo({ url: `/pages/subpages/checkout/confirm?orderId=${order.id}` })
}

const confirmPickup = (order) => {
  uni.showToast({ title: 'Pickup confirmed', icon: 'success' })
}

const reorder = (order) => {
  uni.showToast({ title: 'Reorder feature coming soon', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.orders {
  min-height: 100vh;
  background-color: $bg-secondary;

  &__tabs {
    display: flex;
    background-color: $bg-primary;
    border-bottom: 1rpx solid $border-light;
  }

  &__tab {
    flex: 1;
    padding: $spacing-md 0;
    text-align: center;
    font-size: $font-sm;
    color: $text-secondary;

    &--active {
      color: $primary-color;
      font-weight: $font-medium;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 60rpx;
        height: 4rpx;
        background-color: $primary-color;
        border-radius: 2rpx;
      }
    }
  }

  &__list {
    height: calc(100vh - 88rpx);
    padding: $spacing-md;
  }

  &__loading,
  &__empty {
    padding: 120rpx 0;
    text-align: center;

    &-icon {
      display: block;
      font-size: 80rpx;
      margin-bottom: $spacing-md;
    }

    &-text {
      color: $text-secondary;
    }
  }

  &__item {
    padding: $spacing-md;
    margin-bottom: $spacing-md;

    &-header {
      @include flex-between;
      margin-bottom: $spacing-md;
    }

    &-store {
      font-weight: $font-medium;
    }

    &-status {
      font-size: $font-sm;
    }

    &-products {
      display: flex;
      margin-bottom: $spacing-md;
    }

    &-product {
      margin-right: $spacing-sm;
    }

    &-image {
      width: 120rpx;
      height: 120rpx;
      border-radius: $radius-sm;
    }

    &-more {
      @include flex-center;
      width: 120rpx;
      height: 120rpx;
      background-color: $bg-secondary;
      border-radius: $radius-sm;
      color: $text-secondary;
      font-size: $font-sm;
    }

    &-footer {
      @include flex-between;
    }

    &-total {
      font-size: $font-sm;
      color: $text-secondary;
    }

    &-actions {
      display: flex;
    }

    &-btn {
      padding: $spacing-xs $spacing-md;
      border: 1rpx solid $border-color;
      border-radius: $radius-pill;
      font-size: $font-sm;
      margin-left: $spacing-sm;

      &--primary {
        background-color: $primary-color;
        border-color: $primary-color;
        color: $text-white;
      }
    }
  }
}
</style>
