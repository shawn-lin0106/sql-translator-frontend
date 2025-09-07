import { createRouter, createWebHistory } from 'vue-router'

// 路由定义
const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/auth/LoginView.vue'),
    meta: {
      requiresAuth: false
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/auth/RegisterView.vue'),
    meta: {
      requiresAuth: false
    }
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('../views/auth/ForgotPasswordView.vue'),
    meta: {
      requiresAuth: false
    }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/auth/ProfileView.vue'),
    meta: {
      requiresAuth: true
    }
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 验证用户是否已登录
router.beforeEach((to, from, next) => {
  // 检查路由是否需要认证
  if (to.meta.requiresAuth) {
    // 从localStorage获取token
    const token = localStorage.getItem('userToken')
    
    // 如果有token，则允许访问
    if (token) {
      next()
    } else {
      // 没有token，重定向到登录页面
      next({ name: 'Login' })
    }
  } else {
    // 不需要认证的路由，直接通过
    next()
  }
})

export default router