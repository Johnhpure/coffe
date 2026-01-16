<template>
  <view class="c-price" :class="`c-price--${size}`">
    <text class="c-price__symbol">¥</text>
    <text class="c-price__integer">{{ integer }}</text>
    <text class="c-price__decimal">.{{ decimal }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: [Number, String],
    default: 0,
  },
  size: {
    type: String,
    default: 'medium', // small, medium, large
  },
})

const integer = computed(() => {
  const num = parseFloat(props.value) || 0
  return Math.floor(num)
})

const decimal = computed(() => {
  const num = parseFloat(props.value) || 0
  return ((num % 1) * 100).toFixed(0).padStart(2, '0')
})
</script>

<style lang="scss" scoped>
.c-price {
  display: inline-flex;
  align-items: baseline;
  color: $text-primary;
  font-weight: $font-bold;

  &__symbol {
    font-size: 0.7em;
  }

  &__integer {
    font-size: 1em;
  }

  &__decimal {
    font-size: 0.7em;
  }

  &--small {
    font-size: $font-sm;
  }

  &--medium {
    font-size: $font-lg;
  }

  &--large {
    font-size: $font-xl;
  }
}
</style>
