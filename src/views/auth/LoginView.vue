<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <h1>SQL翻译工具</h1>
        <h2>登录账号</h2>
      </div>
      
      <form @submit.prevent="handleLogin" class="auth-form">
        <div class="form-group">
          <label for="username">用户名或邮箱</label>
          <input
            type="text"
            id="username"
            v-model="username"
            placeholder="请输入用户名或邮箱"
            required
            :disabled="isLoading"
          />
        </div>
        
        <div class="form-group">
          <label for="password">密码</label>
          <div class="password-input-container">
            <input
              :type="showPassword ? 'text' : 'password'"
              id="password"
              v-model="password"
              placeholder="请输入密码"
              required
              :disabled="isLoading"
            />
            <button
              type="button"
              class="toggle-password-btn"
              @click="togglePasswordVisibility"
              :disabled="isLoading"
              :title="showPassword ? '隐藏密码' : '显示密码'"
            >
              {{ showPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
          </div>
        </div>
        
        <div class="form-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="rememberMe" :disabled="isLoading" />
            记住我
          </label>
          <router-link to="/forgot-password" class="forgot-link">忘记密码？</router-link>
        </div>
        
        <button
          type="submit"
          class="submit-button"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="loading"></span>
          {{ isLoading ? '登录中...' : '登录' }}
        </button>
        
        <div class="auth-footer">
          <p>还没有账号？</p>
          <router-link to="/register" class="register-link">立即注册</router-link>
        </div>
      </form>
      
      <div v-if="error" class="error-message">{{ error }}</div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import authService from '../../services/authService'

export default {
  name: 'LoginView',
  setup() {
    const router = useRouter()
    const username = ref('')
    const password = ref('')
    const rememberMe = ref(false)
    const isLoading = ref(false)
    const error = ref('')
    const showPassword = ref(false)
    
    const togglePasswordVisibility = () => {
      showPassword.value = !showPassword.value
    }
    
    const handleLogin = async () => {
      // 重置错误信息
      error.value = ''
      
      try {
        isLoading.value = true
        
        // 调用认证服务进行登录
        const result = await authService.login({
          username: username.value,
          password: password.value
        })
        
        // 保存token到本地存储
        if (result.token) {
          localStorage.setItem('userToken', result.token)
          
          // 如果选择了记住我，则保存更长时间
          if (rememberMe.value) {
            // 这里可以实现更长时间的存储逻辑，比如使用Cookie
          }
          
          // 登录成功后跳转到首页
          router.push('/')
        }
      } catch (err) {
        error.value = err.message || '登录失败，请检查您的用户名和密码'
        console.error('Login error:', err)
      } finally {
        isLoading.value = false
      }
    }
    
    return {
      username,
      password,
      rememberMe,
      isLoading,
      error,
      showPassword,
      handleLogin,
      togglePasswordVisibility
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
  margin-bottom: 20px;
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

.password-input-container {
  position: relative;
  width: 100%;
}

.password-input-container input {
  padding-right: 45px;
}

.toggle-password-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 20px;
  color: #666;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.toggle-password-btn:hover:not(:disabled) {
  background-color: rgba(0, 0, 0, 0.05);
}

.toggle-password-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.dark .toggle-password-btn {
  color: #ccc;
}

.dark .toggle-password-btn:hover:not(:disabled) {
  background-color: rgba(255, 255, 255, 0.1);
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

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #555;
  font-size: 14px;
}

.dark .checkbox-label {
  color: #ccc;
}

.checkbox-label input[type="checkbox"] {
  margin-right: 8px;
  width: auto;
}

.forgot-link {
  color: #007bff;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s;
}

.forgot-link:hover {
  color: #0056b3;
  text-decoration: underline;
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
  color: #555;
  font-size: 14px;
}

.dark .auth-footer {
  color: #ccc;
}

.register-link {
  color: #007bff;
  font-weight: 600;
  text-decoration: none;
  margin-left: 4px;
  transition: color 0.3s;
}

.register-link:hover {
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