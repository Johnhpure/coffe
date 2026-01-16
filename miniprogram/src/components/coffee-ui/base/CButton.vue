<template>
  <button
    class="c-button"
    :class="[
      `c-button--${type}`,
      `c-button--${size}`,
      { 'c-button--disabled': disabled, 'c-button--loading': loading }
    ]"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <view v-if="loading" class="c-button__loading">
      <view class="c-button__loading-icon"></view>
    </view>
    <slot></slot>
  </button>
</template>

<script setup>
defineProps({
  type: {
    type: String,
    default: 'primary', // primary, secondary, ghost, text
  },
  size: {
    type: String,
    default: 'medium', // small, medium, large
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['click'])

const handleClick = (e) => {
  emit('click', e)
}
</script>

<style lang="scss" scoped>
.c-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: $radius-pill;
  font-weight: $font-medium;
  transition: all 0.2s ease;

  &::after {
    border: none;
  }

  // Types
  &--primary {
    background-color: $primary-color;
    color: $text-white;

    &:active {
      background-color: $primary-dark;
    }
  }

  &--secondary {
    background-color: $primary-light;
    color: $primary-color;

    &:active {
      background-color: darken($primary-light, 5%);
    }
  }

  &--ghost {
    background-color: transparent;
    color: $primary-color;
    border: 2rpx solid $primary-color;

    &:active {
      background-color: $primary-light;
    }
  }

  &--text {
    background-color: transparent;
    color: $primary-color;
    padding: 0;

    &:active {
      opacity: 0.7;
    }
  }

  // Sizes
  &--small {
    height: 56rpx;
    padding: 0 24rpx;
    font-size: $font-sm;
  }

  &--medium {
    height: 72rpx;
    padding: 0 32rpx;
    font-size: $font-md;
  }

  &--large {
    height: 88rpx;
    padding: 0 48rpx;
    font-size: $font-lg;
  }

  // States
  &--disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  &--loading {
    pointer-events: none;
  }

  &__loading {
    margin-right: 8rpx;

    &-icon {
      width: 32rpx;
      height: 32rpx;
      border: 4rpx solid currentColor;
      border-top-color: transparent;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
