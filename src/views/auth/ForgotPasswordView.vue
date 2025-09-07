<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <h1>SQL翻译工具</h1>
        <h2>重置密码</h2>
      </div>
      
      <form @submit.prevent="handleForgotPassword" class="auth-form">
        <div class="form-group">
          <label for="email">邮箱地址</label>
          <input
            type="email"
            id="email"
            v-model="email"
            placeholder="请输入您注册时使用的邮箱"
            required
            :disabled="isLoading"
          />
        </div>
        
        <button
          type="submit"
          class="submit-button"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="loading"></span>
          {{ isLoading ? '发送中...' : '发送重置链接' }}
        </button>
        
        <div class="auth-footer">
          <router-link to="/login" class="back-link">返回登录</router-link>
        </div>
      </form>
      
      <div v-if="error" class="error-message">{{ error }}</div>
      <div v-if="success" class="success-message">{{ success }}</div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import authService from '../../services/authService'

export default {
  name: 'ForgotPasswordView',
  setup() {
    const router = useRouter()
    const email = ref('')
    const isLoading = ref(false)
    const error = ref('')
    const success = ref('')
    
    const handleForgotPassword = async () => {
      // 重置消息
      error.value = ''
      success.value = ''
      
      try {
        isLoading.value = true
        
        // 调用认证服务发送重置密码链接
        const result = await authService.forgotPassword({
          email: email.value
        })
        
        // 显示成功消息
        if (result.success) {
          success.value = '重置密码链接已发送到您的邮箱，请查收'
          // 清空表单
          email.value = ''
          
          // 3秒后自动跳转回登录页面
          setTimeout(() => {
            router.push('/login')
          }, 3000)
        }
      } catch (err) {
        error.value = err.message || '发送失败，请检查您的邮箱地址是否正确'
        console.error('Forgot password error:', err)
      } finally {
        isLoading.value = false
      }
    }
    
    return {
      email,
      isLoading,
      error,
      success,
      handleForgotPassword
    }
  }
}
</script>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background-color: #f5f7fa;
}

.dark .auth-container {
  background-color: #1a1a1a;
  color: #e0e0e0;
}

.auth-card {
  width: 100%;
  max-width: 400px;
  background-color: white;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.dark .auth-card {
  background-color: #2a2a2a;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-header h1 {
  color: #007bff;
  font-size: 28px;
  margin: 0 0 10px 0;
}

.auth-header h2 {
  color: #333;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
}

.dark .auth-header h2 {
  color: #e0e0e0;
}

.auth-form {
  width: 100%;
}

.form-group {
  margin-bottom: 25px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #555;
}

.dark .form-group label {
  color: #ccc;
}

.form-group input {
  width: 100%;
  padding: 12px;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.dark .form-group input {
  background-color: #333;
  color: white;
  border-color: #555;
}

.form-group input:focus {
  outline: none;
  border-color: #007bff;
}

.submit-button {
  width: 100%;
  padding: 12px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-button:hover:not(:disabled) {
  background-color: #0056b3;
}

.submit-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.auth-footer {
  text-align: center;
  margin-top: 25px;
}

.back-link {
  color: #007bff;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.3s;
}

.back-link:hover {
  color: #0056b3;
  text-decoration: underline;
}

.error-message {
  margin-top: 20px;
  padding: 12px;
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  border-radius: 6px;
  text-align: center;
}

.dark .error-message {
  background-color: #c82333;
  color: white;
  border-color: #bd2130;
}

.success-message {
  margin-top: 20px;
  padding: 12px;
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
  border-radius: 6px;
  text-align: center;
}

.dark .success-message {
  background-color: #28a745;
  color: white;
  border-color: #218838;
}

/* 加载状态 */
.loading {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 480px) {
  .auth-card {
    padding: 30px 20px;
  }
  
  .auth-header h1 {
    font-size: 24px;
  }
  
  .auth-header h2 {
    font-size: 18px;
  }
}
</style>