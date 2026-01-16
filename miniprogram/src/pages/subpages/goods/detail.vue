<template>
  <view class="detail">
    <image class="detail__image" :src="product.image_url" mode="aspectFill" />

    <view class="detail__content">
      <view class="detail__header">
        <text class="detail__name">{{ product.name }}</text>
        <view v-if="product.is_new" class="detail__badge">NEW</view>
      </view>

      <text class="detail__desc">{{ product.description }}</text>

      <view class="detail__price">
        <CPrice :value="product.price || product.base_price" size="large" />
      </view>
    </view>

    <!-- Specs -->
    <view class="detail__specs">
      <view v-if="product.specs?.cup_sizes" class="detail__spec-group">
        <text class="detail__spec-label">Size</text>
        <view class="detail__spec-options">
          <view
            v-for="size in product.specs.cup_sizes"
            :key="size.name"
            class="detail__spec-option"
            :class="{ 'detail__spec-option--active': selectedSpecs.cup_size === size.name }"
            @click="selectSpec('cup_size', size.name)"
          >
            {{ size.name }}
            <text v-if="size.price_delta" class="detail__spec-delta">+¥{{ size.price_delta }}</text>
          </view>
        </view>
      </view>

      <view v-if="product.specs?.temperatures" class="detail__spec-group">
        <text class="detail__spec-label">Temperature</text>
        <view class="detail__spec-options">
          <view
            v-for="temp in product.specs.temperatures"
            :key="temp"
            class="detail__spec-option"
            :class="{ 'detail__spec-option--active': selectedSpecs.temperature === temp }"
            @click="selectSpec('temperature', temp)"
          >
            {{ temp }}
          </view>
        </view>
      </view>

      <view v-if="product.specs?.sugar_levels" class="detail__spec-group">
        <text class="detail__spec-label">Sugar</text>
        <view class="detail__spec-options">
          <view
            v-for="sugar in product.specs.sugar_levels"
            :key="sugar"
            class="detail__spec-option"
            :class="{ 'detail__spec-option--active': selectedSpecs.sugar_level === sugar }"
            @click="selectSpec('sugar_level', sugar)"
          >
            {{ sugar }}
          </view>
        </view>
      </view>
    </view>

    <!-- Footer -->
    <view class="detail__footer">
      <CButton type="primary" size="large" @click="addToCart">
        Add to Cart - ¥{{ calculatedPrice.toFixed(2) }}
      </CButton>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useAppStore, useCartStore } from '@/store'
import { getProduct } from '@/api/product'
import CPrice from '@/components/coffee-ui/base/CPrice.vue'
import CButton from '@/components/coffee-ui/base/CButton.vue'

const appStore = useAppStore()
const cartStore = useCartStore()

const product = ref({})
const selectedSpecs = ref({
  cup_size: '',
  temperature: '',
  sugar_level: '',
})

const calculatedPrice = computed(() => {
  let price = parseFloat(product.value.price || product.value.base_price || 0)
  if (selectedSpecs.value.cup_size && product.value.specs?.cup_sizes) {
    const size = product.value.specs.cup_sizes.find(
      (s) => s.name === selectedSpecs.value.cup_size
    )
    if (size) price += size.price_delta || 0
  }
  return price
})

onLoad(async (options) => {
  if (options.id) {
    await loadProduct(options.id)
  }
})

const loadProduct = async (id) => {
  try {
    product.value = await getProduct(id)
    // Set default specs
    selectedSpecs.value = {
      cup_size: product.value.specs?.cup_sizes?.[0]?.name || '',
      temperature: product.value.specs?.temperatures?.[0] || '',
      sugar_level: product.value.specs?.sugar_levels?.[0] || '',
    }
  } catch (error) {
    console.error('Load product failed:', error)
  }
}

const selectSpec = (type, value) => {
  selectedSpecs.value[type] = value
}

const addToCart = () => {
  if (!appStore.currentStore) {
    uni.showToast({ title: 'Please select a store first', icon: 'none' })
    return
  }
  cartStore.setStore(appStore.currentStore)
  cartStore.addItem(product.value, { ...selectedSpecs.value })
  uni.showToast({ title: 'Added to cart', icon: 'success' })
  setTimeout(() => uni.navigateBack(), 500)
}
</script>

<style lang="scss" scoped>
.detail {
  min-height: 100vh;
  padding-bottom: 160rpx;
  background-color: $bg-primary;

  &__image {
    width: 100%;
    height: 500rpx;
  }

  &__content {
    padding: $spacing-lg;
  }

  &__header {
    display: flex;
    align-items: center;
  }

  &__name {
    font-size: $font-xl;
    font-weight: $font-bold;
  }

  &__badge {
    margin-left: $spacing-sm;
    padding: 4rpx 12rpx;
    background-color: $primary-color;
    border-radius: 4rpx;
    color: $text-white;
    font-size: $font-xs;
    font-weight: $font-bold;
  }

  &__desc {
    display: block;
    margin-top: $spacing-sm;
    color: $text-secondary;
    font-size: $font-md;
  }

  &__price {
    margin-top: $spacing-md;
  }

  &__specs {
    padding: 0 $spacing-lg;
  }

  &__spec-group {
    margin-bottom: $spacing-lg;
  }

  &__spec-label {
    display: block;
    margin-bottom: $spacing-sm;
    font-size: $font-sm;
    color: $text-secondary;
  }

  &__spec-options {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;
  }

  &__spec-option {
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
  }

  &__spec-delta {
    margin-left: 8rpx;
    color: $text-secondary;
    font-size: $font-xs;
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
}
</style>
