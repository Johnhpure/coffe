<template>
  <view class="c-tag" :class="[`c-tag--${variant}`, `c-tag--${color}`]">
    <slot>{{ text }}</slot>
  </view>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: '',
  },
  variant: {
    type: String,
    default: 'solid', // solid, outline
  },
  color: {
    type: String,
    default: 'primary', // primary, accent, gray
  },
})
</script>

<style lang="scss" scoped>
.c-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  font-size: $font-xs;
  font-weight: $font-medium;

  &--solid {
    &.c-tag--primary {
      background-color: $primary-color;
      color: $text-white;
    }

    &.c-tag--accent {
      background-color: $accent-color;
      color: $text-white;
    }

    &.c-tag--gray {
      background-color: #f0f0f0;
      color: $text-secondary;
    }
  }

  &--outline {
    background-color: transparent;
    border: 1rpx solid;

    &.c-tag--primary {
      border-color: $primary-color;
      color: $primary-color;
    }

    &.c-tag--accent {
      border-color: $accent-color;
      color: $accent-color;
    }

    &.c-tag--gray {
      border-color: $border-color;
      color: $text-secondary;
    }
  }
}
</style>
