<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <h1>SQL翻译工具</h1>
        <h2>创建账号</h2>
      </div>
      
      <form @submit.prevent="handleRegister" class="auth-form">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            type="text"
            id="username"
            v-model="username"
            placeholder="请输入用户名（3-20个字符）"
            required
            pattern="^[a-zA-Z0-9_]{3,20}$"
            title="用户名只能包含字母、数字和下划线，长度为3-20个字符"
            :disabled="isLoading"
          />
        </div>
        
        <div class="form-group">
          <label for="email">邮箱</label>
          <input
            type="email"
            id="email"
            v-model="email"
            placeholder="请输入邮箱地址"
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
              placeholder="请输入密码（至少8位，包含字母和数字）"
              required
              pattern="^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$"
              title="密码至少8位，必须包含字母和数字"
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
        
        <div class="form-group">
          <label for="confirmPassword">确认密码</label>
          <div class="password-input-container">
            <input
              :type="showConfirmPassword ? 'text' : 'password'"
              id="confirmPassword"
              v-model="confirmPassword"
              placeholder="请再次输入密码"
              required
              :disabled="isLoading"
            />
            <button
              type="button"
              class="toggle-password-btn"
              @click="toggleConfirmPasswordVisibility"
              :disabled="isLoading"
              :title="showConfirmPassword ? '隐藏密码' : '显示密码'"
            >
              {{ showConfirmPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
          </div>
        </div>
        
        <label class="checkbox-label terms-checkbox">
          <input type="checkbox" v-model="agreeTerms" required :disabled="isLoading" />
          我已阅读并同意<a href="#" class="terms-link">用户协议</a>和<a href="#" class="terms-link">隐私政策</a>
        </label>
        
        <button
          type="submit"
          class="submit-button"
          :disabled="isLoading || !agreeTerms"
        >
          <span v-if="isLoading" class="loading"></span>
          {{ isLoading ? '注册中...' : '注册' }}
        </button>
        
        <div class="auth-footer">
          <p>已有账号？</p>
          <router-link to="/login" class="login-link">立即登录</router-link>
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
  name: 'RegisterView',
  setup() {
    const router = useRouter()
    const username = ref('')
    const email = ref('')
    const password = ref('')
    const confirmPassword = ref('')
    const agreeTerms = ref(false)
    const isLoading = ref(false)
    const error = ref('')
    const showPassword = ref(false)
    const showConfirmPassword = ref(false)
    
    const togglePasswordVisibility = () => {
      showPassword.value = !showPassword.value
    }
    
    const toggleConfirmPasswordVisibility = () => {
      showConfirmPassword.value = !showConfirmPassword.value
    }
    
    const handleRegister = async () => {
      // 重置错误信息
      error.value = ''
      
      // 验证密码是否匹配
      if (password.value !== confirmPassword.value) {
        error.value = '两次输入的密码不一致'
        return
      }
      
      try {
        isLoading.value = true
        
        // 调用认证服务进行注册
        const result = await authService.register({
          username: username.value,
          email: email.value,
          password: password.value
        })
        
        // 注册成功后跳转到登录页面
        if (result.success) {
          router.push({ name: 'Login', query: { registered: 'true' } })
        }
      } catch (err) {
        error.value = err.message || '注册失败，请稍后重试'
        console.error('Register error:', err)
      } finally {
        isLoading.value = false
      }
    }
    
    return {
      username,
      email,
      password,
      confirmPassword,
      agreeTerms,
      isLoading,
      error,
      showPassword,
      showConfirmPassword,
      handleRegister,
      togglePasswordVisibility,
      toggleConfirmPasswordVisibility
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

.checkbox-label {
  display: flex;
  align-items: flex-start;
  cursor: pointer;
  color: #555;
  font-size: 14px;
  margin-bottom: 25px;
}

.dark .checkbox-label {
  color: #ccc;
}

.terms-checkbox {
  align-items: flex-start;
  line-height: 1.4;
}

.checkbox-label input[type="checkbox"] {
  margin-right: 8px;
  width: auto;
  margin-top: 2px;
}

.terms-link {
  color: #007bff;
  text-decoration: none;
  transition: color 0.3s;
}

.terms-link:hover {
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

.login-link {
  color: #007bff;
  font-weight: 600;
  text-decoration: none;
  margin-left: 4px;
  transition: color 0.3s;
}

.login-link:hover {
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