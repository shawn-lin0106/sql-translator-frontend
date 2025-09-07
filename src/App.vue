<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import authService from './services/authService'

const router = useRouter()

// 应用初始化时检查是否有历史记录需要加载
onMounted(() => {
  // 检查是否有历史记录需要加载
  const loadHistory = localStorage.getItem('sql-translator-load-history')
  if (loadHistory) {
    // 保留加载历史记录的标志，但不立即处理
    // 让主页组件自己处理这个逻辑
  }
  
  // 检查主题设置
  const savedTheme = localStorage.getItem('sql-translator-theme')
  if (savedTheme) {
    document.documentElement.classList.toggle('dark', savedTheme === 'dark')
  }
})
</script>

<template>
  <div class="app-container">
    <router-view />
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.dark .app-container {
  background-color: #1a1a1a;
}
</style>
