<template>
  <view class="address-list">
    <view v-if="addresses.length === 0" class="address-list__empty">
      <text class="address-list__empty-text">No addresses yet</text>
    </view>

    <view v-else>
      <view
        v-for="address in addresses"
        :key="address.id"
        class="address-list__item card"
      >
        <view class="address-list__item-info">
          <text class="address-list__item-name">{{ address.name }}</text>
          <text class="address-list__item-phone">{{ address.phone }}</text>
        </view>
        <text class="address-list__item-detail">{{ address.detail }}</text>
      </view>
    </view>

    <view class="address-list__footer">
      <CButton type="primary" @click="addAddress">Add New Address</CButton>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import CButton from '@/components/coffee-ui/base/CButton.vue'

const addresses = ref([])

const addAddress = () => {
  uni.showToast({ title: 'Address editor coming soon', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.address-list {
  min-height: 100vh;
  background-color: $bg-secondary;
  padding: $spacing-md;
  padding-bottom: 160rpx;

  &__empty {
    padding: 120rpx 0;
    text-align: center;

    &-text {
      color: $text-secondary;
    }
  }

  &__item {
    padding: $spacing-md;
    margin-bottom: $spacing-md;

    &-info {
      @include flex-between;
      margin-bottom: $spacing-sm;
    }

    &-name {
      font-weight: $font-medium;
    }

    &-phone {
      color: $text-secondary;
    }

    &-detail {
      font-size: $font-sm;
      color: $text-secondary;
    }
  }

  &__footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: $spacing-md $spacing-lg;
    background-color: $bg-primary;
  }
}
</style>
