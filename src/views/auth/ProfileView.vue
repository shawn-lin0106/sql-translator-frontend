<template>
  <div class="profile-container">
    <div class="profile-header">
      <h1>个人中心</h1>
      <router-link to="/" class="back-button">
        ← 返回主页
      </router-link>
    </div>

    <div class="profile-content">
      <div class="profile-section">
        <!-- 个人信息表单 -->
        <div class="profile-form">
          <h2>个人信息</h2>
          
          <div class="form-group">
            <label for="username">用户名</label>
            <input
              type="text"
              id="username"
              v-model="userForm.username"
              :disabled="isEditingUsername"
              placeholder="请输入用户名"
            >
            <button 
              class="edit-button" 
              @click="toggleUsernameEdit"
              v-if="!isEditingUsername"
            >
              编辑
            </button>
            <div class="button-group" v-else>
              <button class="save-button" @click="saveUsername">保存</button>
              <button class="cancel-button" @click="cancelUsernameEdit">取消</button>
            </div>
          </div>

          <div class="form-group">
            <label for="email">邮箱</label>
            <input
              type="email"
              id="email"
              v-model="userForm.email"
              :disabled="isEditingEmail"
              placeholder="请输入邮箱"
            >
            <button 
              class="edit-button" 
              @click="toggleEmailEdit"
              v-if="!isEditingEmail"
            >
              编辑
            </button>
            <div class="button-group" v-else>
              <button class="save-button" @click="saveEmail">保存</button>
              <button class="cancel-button" @click="cancelEmailEdit">取消</button>
            </div>
          </div>

          <div class="form-group">
            <label for="bio">个人简介</label>
            <textarea
              id="bio"
              v-model="userForm.bio"
              :disabled="isEditingBio"
              placeholder="介绍一下自己吧..."
              rows="4"
            ></textarea>
            <button 
              class="edit-button" 
              @click="toggleBioEdit"
              v-if="!isEditingBio"
            >
              编辑
            </button>
            <div class="button-group" v-else>
              <button class="save-button" @click="saveBio">保存</button>
              <button class="cancel-button" @click="cancelBioEdit">取消</button>
            </div>
          </div>

          <div class="form-group">
            <label for="preferred-theme">主题偏好</label>
            <select 
              id="preferred-theme" 
              v-model="userForm.preferredTheme" 
              @change="updateTheme"
            >
              <option value="light">浅色主题</option>
              <option value="dark">深色主题</option>
              <option value="system">跟随系统</option>
            </select>
          </div>

          <div class="form-group">
            <label for="default-source-db">默认源数据库</label>
            <select 
              id="default-source-db" 
              v-model="userForm.defaultSourceDb" 
              @change="savePreferences"
            >
              <option value="mysql">MySQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="oracle">Oracle</option>
              <option value="sqlserver">SQL Server</option>
              <option value="hiveql">HiveQL</option>
              <option value="sparksql">Spark SQL</option>
              <option value="presto">Presto/Trino</option>
            </select>
          </div>

          <div class="form-group">
            <label for="default-target-db">默认目标数据库</label>
            <select 
              id="default-target-db" 
              v-model="userForm.defaultTargetDb" 
              @change="savePreferences"
            >
              <option value="mysql">MySQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="oracle">Oracle</option>
              <option value="sqlserver">SQL Server</option>
              <option value="hiveql">HiveQL</option>
              <option value="sparksql">Spark SQL</option>
              <option value="presto">Presto/Trino</option>
            </select>
          </div>
        </div>

        <!-- 账户安全设置 -->
        <div class="security-settings">
          <h2>账户安全</h2>
          
          <div class="security-item">
            <div class="security-info">
              <h3>修改密码</h3>
              <p>定期更改密码可以提高账户安全性</p>
            </div>
            <button class="action-button" @click="showChangePasswordModal = true">修改密码</button>
          </div>

          <div class="security-item">
            <div class="security-info">
              <h3>绑定手机</h3>
              <p>{{ userForm.phone || '未绑定手机' }}</p>
            </div>
            <button class="action-button" @click="showBindPhoneModal = true">{{ userForm.phone ? '更换' : '绑定' }}手机</button>
          </div>

          <div class="security-item">
            <div class="security-info">
              <h3>二步验证</h3>
              <p>{{ userForm.twoFactorEnabled ? '已开启' : '未开启' }}</p>
            </div>
            <button class="action-button" @click="toggleTwoFactorAuth">
              {{ userForm.twoFactorEnabled ? '关闭' : '开启' }}二步验证
            </button>
          </div>
        </div>

        <!-- 翻译历史 -->
        <div class="history-section">
          <h2>翻译历史</h2>
          <div class="history-controls">
            <div class="search-container">
              <input 
                type="text" 
                v-model="historySearchQuery" 
                placeholder="搜索历史记录..."
                class="search-input"
              >
              <button class="search-button">🔍</button>
            </div>
            <button class="clear-history-button" @click="clearHistory" v-if="filteredHistory.length > 0">
              清空历史
            </button>
          </div>
          
          <div class="history-list" v-if="filteredHistory.length > 0">
            <div 
              v-for="item in paginatedHistory" 
              :key="item.id" 
              class="history-item"
              @click="loadHistoryItem(item)"
            >
              <div class="history-header">
                <div class="history-db-info">
                  <span class="source-db">{{ item.source }}</span>
                  <span class="arrow">→</span>
                  <span class="target-db">{{ item.target }}</span>
                </div>
                <span class="history-time">{{ formatDate(item.timestamp) }}</span>
              </div>
              <div class="history-content">
                <pre class="sql-snippet">{{ item.sql }}</pre>
              </div>
            </div>
          </div>
          <div class="no-history" v-else>
            {{ historySearchQuery ? '未找到匹配的历史记录' : '暂无翻译历史' }}
          </div>

          <!-- 分页 -->
          <div class="pagination" v-if="filteredHistory.length > 0">
            <button 
              class="page-button" 
              :disabled="currentPage === 1"
              @click="currentPage = 1"
            >
              首页
            </button>
            <button 
              class="page-button" 
              :disabled="currentPage === 1"
              @click="currentPage--"
            >
              上一页
            </button>
            <span class="page-info">
              第 {{ currentPage }} 页，共 {{ totalPages }} 页，共 {{ filteredHistory.length }} 条记录
            </span>
            <button 
              class="page-button" 
              :disabled="currentPage === totalPages"
              @click="currentPage++"
            >
              下一页
            </button>
            <button 
              class="page-button" 
              :disabled="currentPage === totalPages"
              @click="currentPage = totalPages"
            >
              末页
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 修改密码模态框 -->
    <div class="modal-overlay" v-if="showChangePasswordModal" @click="closeChangePasswordModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>修改密码</h3>
          <button class="close-button" @click="closeChangePasswordModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="current-password">当前密码</label>
            <div class="password-input-container">
              <input 
                :type="showCurrentPassword ? 'text' : 'password'"
                id="current-password" 
                v-model="passwordForm.currentPassword"
                placeholder="请输入当前密码"
              >
              <button
                type="button"
                class="toggle-password-btn"
                @click="toggleCurrentPasswordVisibility"
              >
                {{ showCurrentPassword ? '👁️‍🗨️' : '👁️' }}
              </button>
            </div>
          </div>
          <div class="form-group">
            <label for="new-password">新密码</label>
            <div class="password-input-container">
              <input 
                :type="showNewPassword ? 'text' : 'password'"
                id="new-password" 
                v-model="passwordForm.newPassword"
                placeholder="请输入新密码"
              >
              <button
                type="button"
                class="toggle-password-btn"
                @click="toggleNewPasswordVisibility"
              >
                {{ showNewPassword ? '👁️‍🗨️' : '👁️' }}
              </button>
            </div>
            <div class="password-strength" v-if="passwordForm.newPassword">
              <div 
                class="strength-bar"
                :class="passwordStrengthClass"
              ></div>
              <span class="strength-text">{{ passwordStrengthText }}</span>
            </div>
          </div>
          <div class="form-group">
            <label for="confirm-password">确认新密码</label>
            <div class="password-input-container">
              <input 
                :type="showConfirmPassword ? 'text' : 'password'"
                id="confirm-password" 
                v-model="passwordForm.confirmPassword"
                placeholder="请再次输入新密码"
              >
              <button
                type="button"
                class="toggle-password-btn"
                @click="toggleConfirmPasswordVisibility"
              >
                {{ showConfirmPassword ? '👁️‍🗨️' : '👁️' }}
              </button>
            </div>
            <span v-if="passwordForm.newPassword && passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword" class="error-message">
              两次输入的密码不一致
            </span>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-button" @click="closeChangePasswordModal">取消</button>
          <button 
            class="save-button" 
            @click="changePassword"
            :disabled="!canChangePassword"
          >
            确认修改
          </button>
        </div>
      </div>
    </div>

    <!-- 绑定手机模态框 -->
    <div class="modal-overlay" v-if="showBindPhoneModal" @click="closeBindPhoneModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ userForm.phone ? '更换手机' : '绑定手机' }}</h3>
          <button class="close-button" @click="closeBindPhoneModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="phone-number">手机号码</label>
            <input 
              type="tel" 
              id="phone-number" 
              v-model="phoneForm.phone"
              placeholder="请输入手机号码"
              maxlength="11"
            >
          </div>
          <div class="form-group">
            <label for="verification-code">验证码</label>
            <div class="verification-container">
              <input 
                type="text" 
                id="verification-code" 
                v-model="phoneForm.code"
                placeholder="请输入验证码"
                maxlength="6"
              >
              <button 
                class="send-code-button" 
                @click="sendVerificationCode"
                :disabled="isSendingCode || !phoneForm.phone || phoneForm.phone.length !== 11"
              >
                {{ isSendingCode ? '发送中...' : (countdown > 0 ? `${countdown}秒后重发` : '发送验证码') }}
              </button>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-button" @click="closeBindPhoneModal">取消</button>
          <button 
            class="save-button" 
            @click="bindPhone"
            :disabled="!phoneForm.phone || !phoneForm.code || countdown > 0"
          >
            确认{{ userForm.phone ? '更换' : '绑定' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import authService from '../../services/authService'

export default {
  name: 'ProfileView',
  setup() {
    const router = useRouter()
    
    // 用户表单数据
    const userForm = reactive({
      username: '',
      email: '',
      bio: '',
      phone: '',
      preferredTheme: 'light',
      defaultSourceDb: 'mysql',
      defaultTargetDb: 'postgresql',
      twoFactorEnabled: false
    })
    
    // 编辑状态
    const isEditingUsername = ref(false)
    const isEditingEmail = ref(false)
    const isEditingBio = ref(false)
    
    // 备份数据用于取消编辑
    const originalData = ref({})
    
    // 翻译历史
    const translationHistory = ref([])
    const historySearchQuery = ref('')
    const currentPage = ref(1)
    const itemsPerPage = ref(5)
    
    // 模态框状态
    const showChangePasswordModal = ref(false)
    const showBindPhoneModal = ref(false)
    
    // 修改密码表单
    const passwordForm = reactive({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
    
    // 密码显示状态
    const showCurrentPassword = ref(false)
    const showNewPassword = ref(false)
    const showConfirmPassword = ref(false)
    
    // 切换密码可见性
    const toggleCurrentPasswordVisibility = () => {
      showCurrentPassword.value = !showCurrentPassword.value
    }
    
    const toggleNewPasswordVisibility = () => {
      showNewPassword.value = !showNewPassword.value
    }
    
    const toggleConfirmPasswordVisibility = () => {
      showConfirmPassword.value = !showConfirmPassword.value
    }
    
    // 绑定手机表单
    const phoneForm = reactive({
      phone: '',
      code: ''
    })
    
    // 验证码相关状态
    const isSendingCode = ref(false)
    const countdown = ref(0)
    const countdownTimer = ref(null)
    
    // 初始化
    onMounted(() => {
      // 获取用户信息
      getUserInfo()
      // 获取翻译历史
      getTranslationHistory()
      // 初始化主题
      initTheme()
    })
    
    // 初始化主题
    const initTheme = () => {
      const savedTheme = localStorage.getItem('sql-translator-theme') || 'light'
      userForm.preferredTheme = savedTheme
      document.documentElement.classList.toggle('dark', savedTheme === 'dark')
    }
    
    // 获取用户信息
    const getUserInfo = async () => {
      try {
        const user = await authService.getUserInfo()
        if (user) {
          // 将用户数据赋值给表单
          Object.assign(userForm, user)
          // 保存原始数据用于取消编辑
          Object.assign(originalData.value, userForm)
        }
      } catch (error) {
        console.error('获取用户信息失败:', error)
        // 如果获取用户信息失败，跳转到登录页
        router.push('/login')
      }
    }
    
    // 获取翻译历史
    const getTranslationHistory = () => {
      // 在实际应用中，这里应该从后端API获取翻译历史
      // 这里使用本地存储模拟
      const savedHistory = localStorage.getItem('sql-translator-history')
      if (savedHistory) {
        translationHistory.value = JSON.parse(savedHistory)
      }
    }
    
    // 计算过滤后的历史记录
    const filteredHistory = computed(() => {
      if (!historySearchQuery.value) {
        return translationHistory.value
      }
      const query = historySearchQuery.value.toLowerCase()
      return translationHistory.value.filter(item => 
        item.sql.toLowerCase().includes(query) ||
        item.source.toLowerCase().includes(query) ||
        item.target.toLowerCase().includes(query)
      )
    })
    
    // 计算总页数
    const totalPages = computed(() => {
      return Math.ceil(filteredHistory.value.length / itemsPerPage.value)
    })
    
    // 计算当前页的历史记录
    const paginatedHistory = computed(() => {
      const startIndex = (currentPage.value - 1) * itemsPerPage.value
      const endIndex = startIndex + itemsPerPage.value
      return filteredHistory.value.slice(startIndex, endIndex)
    })
    
    // 监听过滤条件变化，重置到第一页
    watch(historySearchQuery, () => {
      currentPage.value = 1
    })
    
    // 切换用户名编辑状态
    const toggleUsernameEdit = () => {
      isEditingUsername.value = true
    }
    
    // 保存用户名
    const saveUsername = async () => {
      try {
        // 在实际应用中，这里应该调用后端API更新用户名
        await authService.updateUsername(userForm.username)
        isEditingUsername.value = false
        // 保存新的原始数据
        originalData.value.username = userForm.username
        // 显示成功消息
        showNotification('用户名更新成功', 'success')
      } catch (error) {
        console.error('更新用户名失败:', error)
        showNotification('更新用户名失败: ' + error.message, 'error')
      }
    }
    
    // 取消用户名编辑
    const cancelUsernameEdit = () => {
      userForm.username = originalData.value.username
      isEditingUsername.value = false
    }
    
    // 切换邮箱编辑状态
    const toggleEmailEdit = () => {
      isEditingEmail.value = true
    }
    
    // 保存邮箱
    const saveEmail = async () => {
      // 简单的邮箱格式验证
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(userForm.email)) {
        showNotification('请输入有效的邮箱地址', 'error')
        return
      }
      
      try {
        // 在实际应用中，这里应该调用后端API更新邮箱
        await authService.updateEmail(userForm.email)
        isEditingEmail.value = false
        // 保存新的原始数据
        originalData.value.email = userForm.email
        // 显示成功消息
        showNotification('邮箱更新成功', 'success')
      } catch (error) {
        console.error('更新邮箱失败:', error)
        showNotification('更新邮箱失败: ' + error.message, 'error')
      }
    }
    
    // 取消邮箱编辑
    const cancelEmailEdit = () => {
      userForm.email = originalData.value.email
      isEditingEmail.value = false
    }
    
    // 切换个人简介编辑状态
    const toggleBioEdit = () => {
      isEditingBio.value = true
    }
    
    // 保存个人简介
    const saveBio = async () => {
      try {
        // 在实际应用中，这里应该调用后端API更新个人简介
        await authService.updateBio(userForm.bio)
        isEditingBio.value = false
        // 保存新的原始数据
        originalData.value.bio = userForm.bio
        // 显示成功消息
        showNotification('个人简介更新成功', 'success')
      } catch (error) {
        console.error('更新个人简介失败:', error)
        showNotification('更新个人简介失败: ' + error.message, 'error')
      }
    }
    
    // 取消个人简介编辑
    const cancelBioEdit = () => {
      userForm.bio = originalData.value.bio
      isEditingBio.value = false
    }
    
    // 更新主题
    const updateTheme = () => {
      // 保存主题设置到本地存储
      localStorage.setItem('sql-translator-theme', userForm.preferredTheme)
      
      // 应用主题
      if (userForm.preferredTheme === 'system') {
        // 跟随系统主题
        const isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        document.documentElement.classList.toggle('dark', isDarkMode)
      } else {
        // 应用用户选择的主题
        document.documentElement.classList.toggle('dark', userForm.preferredTheme === 'dark')
      }
      
      // 在实际应用中，这里应该调用后端API保存主题偏好
      authService.savePreferences({
        preferredTheme: userForm.preferredTheme
      })
    }
    
    // 保存偏好设置
    const savePreferences = () => {
      // 在实际应用中，这里应该调用后端API保存偏好设置
      authService.savePreferences({
        defaultSourceDb: userForm.defaultSourceDb,
        defaultTargetDb: userForm.defaultTargetDb
      })
    }
    
    // 切换二步验证
    const toggleTwoFactorAuth = async () => {
      try {
        // 在实际应用中，这里应该调用后端API切换二步验证
        userForm.twoFactorEnabled = !userForm.twoFactorEnabled
        await authService.toggleTwoFactorAuth(userForm.twoFactorEnabled)
        // 显示成功消息
        showNotification(
          userForm.twoFactorEnabled ? '二步验证已开启' : '二步验证已关闭', 
          'success'
        )
      } catch (error) {
        console.error('切换二步验证失败:', error)
        // 恢复状态
        userForm.twoFactorEnabled = !userForm.twoFactorEnabled
        showNotification('切换二步验证失败: ' + error.message, 'error')
      }
    }
    
    // 加载历史记录项
    const loadHistoryItem = (item) => {
      // 保存要加载的历史记录到本地存储
      localStorage.setItem('sql-translator-load-history', JSON.stringify(item))
      // 跳转到主页
      router.push('/')
    }
    
    // 清空历史记录
    const clearHistory = async () => {
      if (confirm('确定要清空所有翻译历史记录吗？此操作不可恢复。')) {
        try {
          // 在实际应用中，这里应该调用后端API清空历史记录
          // 这里使用本地存储模拟
          localStorage.removeItem('sql-translator-history')
          translationHistory.value = []
          showNotification('翻译历史已清空', 'success')
        } catch (error) {
          console.error('清空历史记录失败:', error)
          showNotification('清空历史记录失败: ' + error.message, 'error')
        }
      }
    }
    
    // 格式化日期
    const formatDate = (timestamp) => {
      const date = new Date(timestamp)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
    
    // 计算密码强度
    const passwordStrength = computed(() => {
      const password = passwordForm.newPassword
      if (!password) return 0
      
      let strength = 0
      // 长度检查
      if (password.length >= 8) strength++
      // 包含数字
      if (/\d/.test(password)) strength++
      // 包含小写字母
      if (/[a-z]/.test(password)) strength++
      // 包含大写字母
      if (/[A-Z]/.test(password)) strength++
      // 包含特殊字符
      if (/[^A-Za-z0-9]/.test(password)) strength++
      
      return strength
    })
    
    // 密码强度样式类
    const passwordStrengthClass = computed(() => {
      const strength = passwordStrength.value
      if (strength <= 2) return 'weak'
      if (strength <= 3) return 'medium'
      return 'strong'
    })
    
    // 密码强度文本
    const passwordStrengthText = computed(() => {
      const strength = passwordStrength.value
      if (strength <= 1) return '弱'
      if (strength <= 2) return '中等'
      if (strength <= 3) return '良好'
      if (strength <= 4) return '强'
      return '非常强'
    })
    
    // 是否可以修改密码
    const canChangePassword = computed(() => {
      return passwordForm.currentPassword && 
             passwordForm.newPassword && 
             passwordForm.confirmPassword && 
             passwordForm.newPassword === passwordForm.confirmPassword &&
             passwordStrength.value >= 2
    })
    
    // 修改密码
    const changePassword = async () => {
      try {
        // 在实际应用中，这里应该调用后端API修改密码
        await authService.changePassword(
          passwordForm.currentPassword,
          passwordForm.newPassword
        )
        // 关闭模态框
        closeChangePasswordModal()
        // 重置表单
        Object.keys(passwordForm).forEach(key => {
          passwordForm[key] = ''
        })
        // 显示成功消息
        showNotification('密码修改成功，请重新登录', 'success')
        // 跳转到登录页
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      } catch (error) {
        console.error('修改密码失败:', error)
        showNotification('修改密码失败: ' + error.message, 'error')
      }
    }
    
    // 关闭修改密码模态框
    const closeChangePasswordModal = () => {
      showChangePasswordModal.value = false
      // 重置表单
      Object.keys(passwordForm).forEach(key => {
        passwordForm[key] = ''
      })
    }
    
    // 发送验证码
    const sendVerificationCode = async () => {
      if (!phoneForm.phone || phoneForm.phone.length !== 11) {
        showNotification('请输入有效的手机号码', 'error')
        return
      }
      
      try {
        isSendingCode.value = true
        // 在实际应用中，这里应该调用后端API发送验证码
        await authService.sendVerificationCode(phoneForm.phone)
        
        // 启动倒计时
        countdown.value = 60
        startCountdown()
        
        showNotification('验证码已发送，请查收', 'success')
      } catch (error) {
        console.error('发送验证码失败:', error)
        showNotification('发送验证码失败: ' + error.message, 'error')
      } finally {
        isSendingCode.value = false
      }
    }
    
    // 启动倒计时
    const startCountdown = () => {
      if (countdownTimer.value) {
        clearInterval(countdownTimer.value)
      }
      
      countdownTimer.value = setInterval(() => {
        if (countdown.value > 0) {
          countdown.value--
        } else {
          clearInterval(countdownTimer.value)
        }
      }, 1000)
    }
    
    // 绑定手机
    const bindPhone = async () => {
      try {
        // 在实际应用中，这里应该调用后端API绑定手机
        await authService.bindPhone(phoneForm.phone, phoneForm.code)
        
        // 更新用户信息
        userForm.phone = phoneForm.phone
        originalData.value.phone = phoneForm.phone
        
        // 关闭模态框
        closeBindPhoneModal()
        
        // 重置表单
        Object.keys(phoneForm).forEach(key => {
          phoneForm[key] = ''
        })
        
        // 重置倒计时
        clearInterval(countdownTimer.value)
        countdown.value = 0
        
        showNotification('手机绑定成功', 'success')
      } catch (error) {
        console.error('绑定手机失败:', error)
        showNotification('绑定手机失败: ' + error.message, 'error')
      }
    }
    
    // 关闭绑定手机模态框
    const closeBindPhoneModal = () => {
      showBindPhoneModal.value = false
      // 重置表单
      Object.keys(phoneForm).forEach(key => {
        phoneForm[key] = ''
      })
      // 重置倒计时
      clearInterval(countdownTimer.value)
      countdown.value = 0
    }
    
    // 显示通知
    const showNotification = (message, type = 'info') => {
      // 在实际应用中，这里应该使用一个通知组件
      // 这里使用简单的alert模拟
      alert(message)
    }
    
    return {
      userForm,
      isEditingUsername,
      isEditingEmail,
      isEditingBio,
      translationHistory,
      historySearchQuery,
      currentPage,
      filteredHistory,
      totalPages,
      paginatedHistory,
      showChangePasswordModal,
      showBindPhoneModal,
      passwordForm,
      phoneForm,
      isSendingCode,
      countdown,
      passwordStrengthClass,
      passwordStrengthText,
      canChangePassword,
      showCurrentPassword,
      showNewPassword,
      showConfirmPassword,
      toggleCurrentPasswordVisibility,
      toggleNewPasswordVisibility,
      toggleConfirmPasswordVisibility,
      getUserInfo,
      toggleUsernameEdit,
      saveUsername,
      cancelUsernameEdit,
      toggleEmailEdit,
      saveEmail,
      cancelEmailEdit,
      toggleBioEdit,
      saveBio,
      cancelBioEdit,
      updateTheme,
      savePreferences,
      toggleTwoFactorAuth,
      loadHistoryItem,
      clearHistory,
      formatDate,
      changePassword,
      closeChangePasswordModal,
      sendVerificationCode,
      bindPhone,
      closeBindPhoneModal
    }
  }
}
</script>

<style scoped>
/* 容器样式 */
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* 头部样式 */
.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e0e0e0;
}

.profile-header h1 {
  margin: 0;
  font-size: 28px;
  color: #333;
}

.dark .profile-header h1 {
  color: #fff;
}

.back-button {
  display: inline-flex;
  align-items: center;
  padding: 10px 20px;
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 6px;
  color: #333;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s;
}

.dark .back-button {
  background-color: #333;
  border-color: #555;
  color: #ccc;
}

.back-button:hover {
  background-color: #e9ecef;
  transform: translateX(-2px);
}

.dark .back-button:hover {
  background-color: #444;
}

/* 内容区域 */
.profile-content {
  display: flex;
  gap: 30px;
}

.profile-section {
  flex: 1;
}

/* 表单样式 */
.profile-form, .security-settings, .history-section {
  background-color: white;
  border-radius: 8px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.dark .profile-form, .dark .security-settings, .dark .history-section {
  background-color: #2a2a2a;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.profile-form h2, .security-settings h2, .history-section h2 {
  margin-top: 0;
  margin-bottom: 25px;
  font-size: 22px;
  color: #333;
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 10px;
}

.dark .profile-form h2, .dark .security-settings h2, .dark .history-section h2 {
  color: #fff;
  border-bottom-color: #555;
}

.form-group {
  margin-bottom: 25px;
  position: relative;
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

.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="password"],
.form-group input[type="tel"],
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s;
  background-color: white;
  color: #333;
}

.dark .form-group input,
.dark .form-group textarea,
.dark .form-group select {
  background-color: #333;
  color: #fff;
  border-color: #555;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #007bff;
}

.form-group textarea {
  resize: vertical;
  min-height: 100px;
}

/* 编辑按钮 */
.edit-button {
  position: absolute;
  right: 10px;
  top: 38px;
  padding: 5px 12px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.edit-button:hover {
  background-color: #0056b3;
}

.button-group {
  position: absolute;
  right: 10px;
  top: 38px;
  display: flex;
  gap: 5px;
}

.save-button, .cancel-button, .action-button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.save-button {
  background-color: #28a745;
  color: white;
}

.save-button:hover:not(:disabled) {
  background-color: #218838;
}

.save-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.cancel-button {
  background-color: #6c757d;
  color: white;
}

.cancel-button:hover {
  background-color: #5a6268;
}

.action-button {
  background-color: #007bff;
  color: white;
}

.action-button:hover {
  background-color: #0056b3;
  transform: translateY(-1px);
  box-shadow: 0 2px 5px rgba(0, 123, 255, 0.2);
}

/* 密码强度 */
.password-strength {
  margin-top: 5px;
}

.strength-bar {
  height: 5px;
  border-radius: 3px;
  margin-bottom: 3px;
  background-color: #e0e0e0;
}

/* 密码输入容器 */
.password-input-container {
  position: relative;
  width: 100%;
}

/* 显示/隐藏密码按钮 */
.toggle-password-btn {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 5px;
  color: #666;
  transition: color 0.3s;
}

.dark .toggle-password-btn {
  color: #aaa;
}

.toggle-password-btn:hover {
  color: #333;
}

.dark .toggle-password-btn:hover {
  color: #fff;
}

.strength-bar.weak {
  background-color: #dc3545;
  width: 20%;
}

.strength-bar.medium {
  background-color: #ffc107;
  width: 50%;
}

.strength-bar.strong {
  background-color: #28a745;
  width: 100%;
}

.strength-text {
  font-size: 12px;
  color: #666;
}

.dark .strength-text {
  color: #aaa;
}

.error-message {
  display: block;
  margin-top: 5px;
  color: #dc3545;
  font-size: 12px;
}

/* 安全设置 */
.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #e0e0e0;
}

.dark .security-item {
  border-bottom-color: #555;
}

.security-item:last-child {
  border-bottom: none;
}

.security-info h3 {
  margin: 0 0 5px 0;
  font-size: 16px;
  color: #333;
}

.dark .security-info h3 {
  color: #fff;
}

.security-info p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.dark .security-info p {
  color: #aaa;
}

/* 历史记录 */
.history-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-container {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-input {
  width: 100%;
  padding: 10px 40px 10px 15px;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.dark .search-input {
  background-color: #333;
  color: #fff;
  border-color: #555;
}

.search-button {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 5px;
  color: #666;
}

.clear-history-button {
  padding: 10px 20px;
  background-color: #dc3545;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.clear-history-button:hover {
  background-color: #c82333;
}

.history-list {
  max-height: 500px;
  overflow-y: auto;
}

.history-item {
  padding: 15px;
  margin-bottom: 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  background-color: #f8f9fa;
}

.dark .history-item {
  background-color: #333;
  border-color: #555;
}

.history-item:hover {
  border-color: #007bff;
  transform: translateX(5px);
  box-shadow: 0 2px 8px rgba(0, 123, 255, 0.1);
}

.dark .history-item:hover {
  box-shadow: 0 2px 8px rgba(0, 123, 255, 0.2);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.history-db-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.source-db, .target-db {
  padding: 5px 10px;
  background-color: #007bff;
  color: white;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.target-db {
  background-color: #28a745;
}

.arrow {
  font-size: 16px;
  color: #666;
}

.dark .arrow {
  color: #aaa;
}

.history-time {
  font-size: 12px;
  color: #666;
}

.dark .history-time {
  color: #aaa;
}

.history-content {
  max-height: 100px;
  overflow: hidden;
  position: relative;
}

.sql-snippet {
  margin: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.4;
  color: #333;
  background-color: white;
  padding: 10px;
  border-radius: 4px;
  border: 1px solid #ddd;
  overflow-x: auto;
}

.dark .sql-snippet {
  background-color: #444;
  color: #ddd;
  border-color: #555;
}

.no-history {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-style: italic;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}

.page-button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  color: #333;
  cursor: pointer;
  transition: all 0.3s;
}

.dark .page-button {
  background-color: #333;
  border-color: #555;
  color: #ccc;
}

.page-button:hover:not(:disabled) {
  background-color: #f8f9fa;
  border-color: #007bff;
}

.dark .page-button:hover:not(:disabled) {
  background-color: #444;
}

.page-button:disabled {
  background-color: #e0e0e0;
  cursor: not-allowed;
  color: #999;
}

.dark .page-button:disabled {
  background-color: #555;
  color: #777;
}

.page-info {
  font-size: 14px;
  color: #666;
}

.dark .page-info {
  color: #aaa;
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.dark .modal-content {
  background-color: #2a2a2a;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 25px;
  border-bottom: 1px solid #e0e0e0;
}

.dark .modal-header {
  border-bottom-color: #555;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  color: #333;
}

.dark .modal-header h3 {
  color: #fff;
}

.close-button {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.3s;
}

.dark .close-button {
  color: #aaa;
}

.close-button:hover {
  background-color: #f0f0f0;
}

.dark .close-button:hover {
  background-color: #444;
}

.modal-body {
  padding: 25px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px 25px;
  border-top: 1px solid #e0e0e0;
}

.dark .modal-footer {
  border-top-color: #555;
}

.verification-container {
  display: flex;
  gap: 10px;
}

.verification-container input {
  flex: 1;
}

.send-code-button {
  padding: 12px 20px;
  background-color: #17a2b8;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
  white-space: nowrap;
}

.send-code-button:hover:not(:disabled) {
  background-color: #138496;
}

.send-code-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-content {
    flex-direction: column;
  }
  
  .profile-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .profile-form, .security-settings, .history-section {
    padding: 20px;
  }
  
  .history-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .search-container {
    max-width: none;
  }
  
  .pagination {
    flex-wrap: wrap;
  }
  
  .page-info {
    order: -1;
    width: 100%;
    text-align: center;
  }
  
  .verification-container {
    flex-direction: column;
  }
  
  .modal-content {
    width: 95%;
    margin: 20px;
  }
}
</style>