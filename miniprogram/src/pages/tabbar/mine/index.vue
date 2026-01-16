<template>
  <view class="mine">
    <!-- User info -->
    <view class="mine__header">
      <view class="mine__avatar" @click="login">
        <image
          v-if="userInfo?.avatar_url"
          :src="userInfo.avatar_url"
          mode="aspectFill"
        />
        <text v-else class="mine__avatar-placeholder">👤</text>
      </view>
      <view class="mine__info">
        <text class="mine__name">{{ userInfo?.nickname || 'Tap to Login' }}</text>
        <text v-if="userInfo?.phone" class="mine__phone">{{ userInfo.phone }}</text>
      </view>
    </view>

    <!-- Stats -->
    <view class="mine__stats card">
      <view class="mine__stat">
        <text class="mine__stat-value">0</text>
        <text class="mine__stat-label">Stars</text>
      </view>
      <view class="mine__stat">
        <text class="mine__stat-value">{{ couponCount }}</text>
        <text class="mine__stat-label">Coupons</text>
      </view>
      <view class="mine__stat">
        <text class="mine__stat-value">0</text>
        <text class="mine__stat-label">Points</text>
      </view>
    </view>

    <!-- Menu items -->
    <view class="mine__menu card">
      <view class="mine__menu-item" @click="goToCoupons">
        <text class="mine__menu-icon">🎫</text>
        <text class="mine__menu-text">My Coupons</text>
        <text class="mine__menu-arrow">›</text>
      </view>
      <view class="mine__menu-item" @click="goToOrders">
        <text class="mine__menu-icon">📋</text>
        <text class="mine__menu-text">Order History</text>
        <text class="mine__menu-arrow">›</text>
      </view>
      <view class="mine__menu-item" @click="goToAddress">
        <text class="mine__menu-icon">📍</text>
        <text class="mine__menu-text">Addresses</text>
        <text class="mine__menu-arrow">›</text>
      </view>
      <view class="mine__menu-item" @click="goToSettings">
        <text class="mine__menu-icon">⚙️</text>
        <text class="mine__menu-text">Settings</text>
        <text class="mine__menu-arrow">›</text>
      </view>
    </view>

    <!-- Logout button -->
    <view v-if="isLoggedIn" class="mine__logout">
      <CButton type="ghost" @click="handleLogout">Logout</CButton>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store'
import { getMyCoupons } from '@/api/payment'
import CButton from '@/components/coffee-ui/base/CButton.vue'

const userStore = useUserStore()

const couponCount = ref(0)

const userInfo = computed(() => userStore.userInfo)
const isLoggedIn = computed(() => userStore.isLoggedIn)

onMounted(async () => {
  if (isLoggedIn.value) {
    await loadCoupons()
  }
})

const loadCoupons = async () => {
  try {
    const coupons = await getMyCoupons(0) // Unused coupons
    couponCount.value = coupons.length
  } catch (error) {
    console.error('Load coupons failed:', error)
  }
}

const login = async () => {
  if (isLoggedIn.value) return

  try {
    await userStore.login()
    uni.showToast({ title: 'Login successful', icon: 'success' })
    await loadCoupons()
  } catch (error) {
    console.error('Login failed:', error)
  }
}

const handleLogout = () => {
  uni.showModal({
    title: 'Confirm',
    content: 'Are you sure you want to logout?',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.showToast({ title: 'Logged out', icon: 'success' })
      }
    },
  })
}

const goToCoupons = () => {
  uni.showToast({ title: 'Coupons page coming soon', icon: 'none' })
}

const goToOrders = () => {
  uni.switchTab({ url: '/pages/tabbar/order/index' })
}

const goToAddress = () => {
  uni.navigateTo({ url: '/pages/subpages/address/list' })
}

const goToSettings = () => {
  uni.showToast({ title: 'Settings page coming soon', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.mine {
  min-height: 100vh;
  background-color: $bg-secondary;
  padding-bottom: $spacing-xl;

  &__header {
    display: flex;
    align-items: center;
    padding: $spacing-xl $spacing-lg;
    background: linear-gradient(135deg, $primary-color 0%, $primary-dark 100%);
    color: $text-white;
  }

  &__avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    overflow: hidden;
    background-color: rgba(255, 255, 255, 0.2);
    @include flex-center;
    margin-right: $spacing-md;

    image {
      width: 100%;
      height: 100%;
    }

    &-placeholder {
      font-size: 60rpx;
    }
  }

  &__info {
    flex: 1;
  }

  &__name {
    display: block;
    font-size: $font-lg;
    font-weight: $font-bold;
  }

  &__phone {
    display: block;
    margin-top: 8rpx;
    font-size: $font-sm;
    opacity: 0.8;
  }

  &__stats {
    display: flex;
    margin: -40rpx $spacing-md $spacing-md;
    padding: $spacing-lg;
  }

  &__stat {
    flex: 1;
    text-align: center;

    &-value {
      display: block;
      font-size: $font-xl;
      font-weight: $font-bold;
      color: $primary-color;
    }

    &-label {
      display: block;
      margin-top: 8rpx;
      font-size: $font-sm;
      color: $text-secondary;
    }
  }

  &__menu {
    margin: 0 $spacing-md;

    &-item {
      display: flex;
      align-items: center;
      padding: $spacing-md;
      border-bottom: 1rpx solid $border-light;

      &:last-child {
        border-bottom: none;
      }
    }

    &-icon {
      width: 48rpx;
      font-size: 36rpx;
    }

    &-text {
      flex: 1;
      font-size: $font-md;
    }

    &-arrow {
      color: $text-secondary;
      font-size: $font-lg;
    }
  }

  &__logout {
    margin: $spacing-xl $spacing-md 0;
  }
}
</style>
