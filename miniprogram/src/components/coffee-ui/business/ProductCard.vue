<template>
  <view
    class="product-card"
    :class="{ 'product-card--horizontal': mode === 'list' }"
    @click="handleClick"
  >
    <view class="product-card__image-wrap">
      <image
        class="product-card__image"
        :src="product.image_url || '/static/images/placeholder.png'"
        mode="aspectFill"
      />
      <view v-if="product.is_new" class="product-card__badge product-card__badge--new">
        NEW
      </view>
    </view>

    <view class="product-card__content">
      <view class="product-card__name">{{ product.name }}</view>
      <view v-if="mode === 'list'" class="product-card__desc">
        {{ product.description }}
      </view>
      <view class="product-card__footer">
        <CPrice :value="product.price || product.base_price" />
        <view class="product-card__add" @click.stop="handleAdd">
          <text class="product-card__add-icon">+</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import CPrice from '../base/CPrice.vue'

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
  mode: {
    type: String,
    default: 'grid', // grid, list
  },
})

const emit = defineEmits(['click', 'add'])

const handleClick = () => {
  emit('click', props.product)
}

const handleAdd = () => {
  emit('add', props.product)
}
</script>

<style lang="scss" scoped>
.product-card {
  background-color: $bg-card;
  border-radius: $radius-md;
  overflow: hidden;

  &__image-wrap {
    position: relative;
    width: 100%;
    padding-top: 100%;
  }

  &__image {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__badge {
    position: absolute;
    top: 8rpx;
    left: 8rpx;
    padding: 4rpx 12rpx;
    border-radius: 4rpx;
    font-size: $font-xs;
    font-weight: $font-bold;

    &--new {
      background-color: $primary-color;
      color: $text-white;
    }
  }

  &__content {
    padding: $spacing-sm;
  }

  &__name {
    font-size: $font-md;
    font-weight: $font-medium;
    color: $text-primary;
    @include text-ellipsis;
  }

  &__desc {
    margin-top: 4rpx;
    font-size: $font-sm;
    color: $text-secondary;
    @include text-ellipsis-multi(2);
  }

  &__footer {
    @include flex-between;
    margin-top: $spacing-sm;
  }

  &__add {
    @include flex-center;
    width: 48rpx;
    height: 48rpx;
    background-color: $primary-color;
    border-radius: 50%;
    color: $text-white;

    &-icon {
      font-size: $font-lg;
      line-height: 1;
    }
  }

  // Horizontal mode
  &--horizontal {
    display: flex;

    .product-card__image-wrap {
      flex-shrink: 0;
      width: 180rpx;
      padding-top: 180rpx;
    }

    .product-card__content {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: $spacing-md;
    }

    .product-card__name {
      font-size: $font-lg;
    }
  }
}
</style>
