<script setup>
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { useUserStore, useAppStore } from '@/store'

onLaunch(() => {
  console.log('App Launch')

  // Initialize app
  const appStore = useAppStore()
  appStore.init()

  // Check login status
  const userStore = useUserStore()
  userStore.checkLogin()
})

onShow(() => {
  console.log('App Show')
})
</script>

<style lang="scss">
/* Global styles */
page {
  background-color: $bg-secondary;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: $font-md;
  color: $text-primary;
  line-height: 1.5;
}

/* Reset */
view, text, image {
  box-sizing: border-box;
}

/* Utility classes */
.text-primary {
  color: $primary-color;
}

.text-secondary {
  color: $text-secondary;
}

.text-center {
  text-align: center;
}

.text-bold {
  font-weight: $font-bold;
}

.flex {
  display: flex;
}

.flex-center {
  @include flex-center;
}

.flex-between {
  @include flex-between;
}

.flex-1 {
  flex: 1;
}

.mt-sm { margin-top: $spacing-sm; }
.mt-md { margin-top: $spacing-md; }
.mt-lg { margin-top: $spacing-lg; }

.mb-sm { margin-bottom: $spacing-sm; }
.mb-md { margin-bottom: $spacing-md; }
.mb-lg { margin-bottom: $spacing-lg; }

.p-sm { padding: $spacing-sm; }
.p-md { padding: $spacing-md; }
.p-lg { padding: $spacing-lg; }

.bg-white {
  background-color: $bg-primary;
}

.bg-gray {
  background-color: $bg-secondary;
}

.card {
  background-color: $bg-card;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
}
</style>
