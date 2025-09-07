<template>
  <div class="home-container">
    <!-- 顶部导航栏 -->
    <nav class="navbar">
      <div class="navbar-brand">
        <h1>SQL翻译工具</h1>
      </div>
      <div class="navbar-right">
        <div class="user-profile">
          <span class="welcome-text">欢迎，{{ userInfo.username || '用户' }}</span>
          <div class="avatar-container" @click="toggleProfileMenu">
            <div class="avatar">
              <span>{{ userInfo.username ? userInfo.username.charAt(0).toUpperCase() : 'U' }}</span>
            </div>
            <div v-if="showProfileMenu" class="profile-dropdown">
              <router-link to="/profile" @click="toggleProfileMenu" class="dropdown-item">个人中心</router-link>
              <button @click="handleLogout" class="dropdown-item logout">退出登录</button>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- 主要内容区域 - SQL翻译工具 -->
    <div class="sql-translator">
      <div class="translator-header">
        <h2>SQL语句翻译</h2>
        <button class="theme-toggle" @click="toggleTheme">
          {{ isDarkMode ? '🌞' : '🌙' }}
        </button>
      </div>

      <div class="database-selection">
        <div class="source-database">
          <label for="source-db">源数据库：</label>
          <select id="source-db" v-model="sourceDatabase">
            <option value="mysql">MySQL</option>
            <option value="postgresql">PostgreSQL</option>
            <option value="oracle">Oracle</option>
            <option value="sqlserver">SQL Server</option>
            <option value="hiveql">HiveQL</option>
            <option value="sparksql">Spark SQL</option>
            <option value="presto">Presto/Trino</option>
          </select>
        </div>

        <button class="swap-button" @click="swapDatabases">
          🔄
        </button>

        <div class="target-database">
          <label for="target-db">目标数据库：</label>
          <select id="target-db" v-model="targetDatabase">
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

      <div class="translation-container">
        <div class="editor-section">
          <div class="section-header">
            <h3>输入SQL</h3>
            <button class="clear-button" @click="clearInput" :disabled="isTranslating">
              清空
            </button>
          </div>
          <div class="editor-wrapper">
            <textarea
              class="sql-editor"
              v-model="inputSql"
              placeholder="请输入要翻译的SQL语句..."
              :disabled="isTranslating"
              @input="onInputChange"
            ></textarea>
            <pre v-if="inputSql" class="highlight-layer"><code class="sql-code">{{ inputSql }}</code></pre>
          </div>
        </div>

        <div class="button-panel">
          <button
            class="translate-button"
            @click="translateSql"
            :disabled="isTranslating || !inputSql.trim()"
          >
            <span v-if="isTranslating" class="loading"></span>
            {{ isTranslating ? '翻译中...' : '翻译' }}
          </button>
        </div>

        <div class="editor-section">
          <div class="section-header">
            <h3>翻译结果</h3>
            <button class="copy-button" @click="copyResult" :disabled="isTranslating || !outputSql">
              {{ isCopied ? '已复制' : '复制' }}
            </button>
          </div>
          <div class="editor-wrapper">
            <textarea
              class="sql-editor result-editor"
              v-model="outputSql"
              readonly
            ></textarea>
            <pre v-if="outputSql" class="highlight-layer"><code class="sql-code">{{ outputSql }}</code></pre>
          </div>
        </div>
      </div>

      <div class="translation-stats" v-if="translationStats">
        <p>翻译时间: {{ translationStats.time }}ms | 字符数: {{ translationStats.characters }} | 行数: {{ translationStats.lines }}</p>
        <p v-if="translationStats.warnings" class="warnings">⚠️ 警告: {{ translationStats.warnings }}</p>
      </div>

      <div class="feature-panel">
        <div class="feature-section">
          <h3>批量翻译</h3>
          <div class="upload-area">
            <input type="file" id="file-upload" ref="fileInput" accept=".sql,.txt" multiple @change="handleFileUpload">
            <label for="file-upload">
              <div class="upload-icon">📁</div>
              <p>点击上传或拖拽SQL文件</p>
            </label>
          </div>
        </div>

        <div class="feature-section">
          <h3>最近翻译</h3>
          <div class="history-list" v-if="recentTranslations.length > 0">
            <div 
              v-for="(item, index) in recentTranslations.slice(0, 3)" 
              :key="index" 
              class="history-item"
              @click="loadHistoryItem(item)"
            >
              <p>{{ item.source }} → {{ item.target }}</p>
              <p class="sql-snippet">{{ item.sql.slice(0, 30) }}...</p>
            </div>
          </div>
          <p v-else class="no-history">暂无翻译历史</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import hljs from 'highlight.js/lib/core'
import sql from 'highlight.js/lib/languages/sql'
import 'highlight.js/styles/atom-one-dark.css'
import 'highlight.js/styles/atom-one-light.css'
import authService from '../services/authService'

hljs.registerLanguage('sql', sql)

export default {
  name: 'HomeView',
  setup() {
    const router = useRouter()
    
    // 用户相关状态
    const userInfo = ref({})
    const showProfileMenu = ref(false)
    
    // SQL翻译相关状态
    const inputSql = ref('')
    const outputSql = ref('')
    const sourceDatabase = ref('mysql')
    const targetDatabase = ref('postgresql')
    const isTranslating = ref(false)
    const isCopied = ref(false)
    const isDarkMode = ref(false)
    const translationStats = ref(null)
    const recentTranslations = ref([])
    const fileInput = ref(null)

    // 初始化
    onMounted(() => {
      // 获取用户信息
      getUserInfo()
      
      // 尝试从本地存储恢复设置
      const savedTheme = localStorage.getItem('sql-translator-theme')
      const savedSourceDb = localStorage.getItem('sql-translator-source-db')
      const savedTargetDb = localStorage.getItem('sql-translator-target-db')
      const savedHistory = localStorage.getItem('sql-translator-history')

      if (savedTheme) {
        isDarkMode.value = savedTheme === 'dark'
        document.documentElement.classList.toggle('dark', isDarkMode.value)
      }

      if (savedSourceDb) sourceDatabase.value = savedSourceDb
      if (savedTargetDb) targetDatabase.value = savedTargetDb
      if (savedHistory) recentTranslations.value = JSON.parse(savedHistory)

      // 添加一些示例SQL
      inputSql.value = `SELECT
  u.id,
  u.name,
  u.email,
  COUNT(o.id) AS order_count,
  SUM(o.total) AS total_spent
FROM users u
JOIN orders o ON u.id = o.user_id
WHERE u.created_at > '2023-01-01'
  AND o.status = 'completed'
GROUP BY u.id, u.name, u.email
HAVING COUNT(o.id) > 5
ORDER BY total_spent DESC
LIMIT 10;`
    })

    // 获取用户信息
    const getUserInfo = async () => {
      try {
        const user = await authService.getUserInfo()
        if (user) {
          userInfo.value = user
        }
      } catch (error) {
        console.error('获取用户信息失败:', error)
        // 如果获取用户信息失败，可能是token过期，跳转到登录页
        handleLogout()
      }
    }

    // 切换个人菜单
    const toggleProfileMenu = () => {
      showProfileMenu.value = !showProfileMenu.value
    }

    // 退出登录
    const handleLogout = () => {
      // 清除用户token
      localStorage.removeItem('userToken')
      // 跳转到登录页面
      router.push('/login')
    }

    // 保存设置到本地存储
    watch([sourceDatabase, targetDatabase, isDarkMode], () => {
      localStorage.setItem('sql-translator-source-db', sourceDatabase.value)
      localStorage.setItem('sql-translator-target-db', targetDatabase.value)
      localStorage.setItem('sql-translator-theme', isDarkMode.value ? 'dark' : 'light')
    })

    // 切换主题
    const toggleTheme = () => {
      isDarkMode.value = !isDarkMode.value
      document.documentElement.classList.toggle('dark', isDarkMode.value)
    }

    // 交换源数据库和目标数据库
    const swapDatabases = () => {
      const temp = sourceDatabase.value
      sourceDatabase.value = targetDatabase.value
      targetDatabase.value = temp
      
      // 如果已有翻译结果，也交换输入和输出
      if (outputSql.value) {
        const tempSql = inputSql.value
        inputSql.value = outputSql.value
        outputSql.value = tempSql
      }
    }

    // 清空输入
    const clearInput = () => {
      inputSql.value = ''
      outputSql.value = ''
      translationStats.value = null
    }

    // 模拟SQL翻译
    const translateSql = async () => {
      if (!inputSql.value) return

      isTranslating.value = true
      translationStats.value = null
      outputSql.value = ''

      try {
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200))

        // 模拟翻译逻辑
        let translatedSql = mockTranslate(inputSql.value, sourceDatabase.value, targetDatabase.value)
        outputSql.value = translatedSql

        // 更新统计信息
        translationStats.value = {
          time: Math.floor(Math.random() * 1000) + 300,
          characters: translatedSql.length,
          lines: translatedSql.split('\n').length,
          warnings: Math.random() > 0.7 ? '某些函数可能需要手动调整' : null
        }

        // 添加到最近翻译历史
        addToHistory(inputSql.value, sourceDatabase.value, targetDatabase.value)

      } catch (error) {
        outputSql.value = '翻译失败: ' + error.message
      } finally {
        isTranslating.value = false
      }
    }

    // 模拟SQL翻译逻辑
    const mockTranslate = (sql, source, target) => {
      // 这里只是简单的模拟，实际上需要复杂的SQL解析和转换逻辑
      let result = sql
      
      // 根据不同的数据库类型进行一些简单的转换
      if (source === 'mysql' && target === 'postgresql') {
        // MySQL -> PostgreSQL 的简单转换示例
        result = result
          .replace(/LIMIT\s+(\d+)\s+OFFSET\s+(\d+)/gi, 'LIMIT $1 OFFSET $2')
          .replace(/`/g, '')
          .replace(/DATETIME/g, 'TIMESTAMP')
          .replace(/NOW\(\)/g, 'CURRENT_TIMESTAMP')
      } else if (source === 'postgresql' && target === 'mysql') {
        // PostgreSQL -> MySQL 的简单转换示例
        result = result
          .replace(/LIMIT\s+(\d+)\s+OFFSET\s+(\d+)/gi, 'LIMIT $2, $1')
          .replace(/CURRENT_TIMESTAMP/g, 'NOW()')
          .replace(/TIMESTAMP/g, 'DATETIME')
      } else if (source === 'oracle' && target === 'mysql') {
        // Oracle -> MySQL 的简单转换示例
        result = result
          .replace(/SELECT\s+\*/gi, 'SELECT *')
          .replace(/FROM\s+(\w+)\s+WHERE\s+ROWNUM\s+<=\s+(\d+)/gi, 'FROM $1 LIMIT $2')
          .replace(/SYSDATE/g, 'NOW()')
      } else if (source === 'sqlserver' && target === 'mysql') {
        // SQL Server -> MySQL 的简单转换示例
        result = result
          .replace(/TOP\s+(\d+)/gi, 'LIMIT $1')
          .replace(/GETDATE\(\)/g, 'NOW()')
          .replace(/nvarchar/g, 'varchar')
      }
      
      // 添加一个注释以表明这是模拟翻译结果
      if (result !== sql) {
        result = `-- 模拟翻译结果：${source.toUpperCase()} -> ${target.toUpperCase()}\n${result}`
      }
      
      return result
    }

    // 添加到历史记录
    const addToHistory = (sql, source, target) => {
      // 获取数据库的显示名称
      const dbNames = {
        mysql: 'MySQL',
        postgresql: 'PostgreSQL',
        oracle: 'Oracle',
        sqlserver: 'SQL Server',
        hiveql: 'HiveQL',
        sparksql: 'Spark SQL',
        presto: 'Presto/Trino'
      }
      
      const historyItem = {
        id: Date.now(),
        sql: sql,
        source: dbNames[source],
        target: dbNames[target],
        timestamp: new Date().toISOString()
      }
      
      recentTranslations.value.unshift(historyItem)
      
      // 最多保存10条历史记录
      if (recentTranslations.value.length > 10) {
        recentTranslations.value = recentTranslations.value.slice(0, 10)
      }
      
      // 保存到本地存储
      localStorage.setItem('sql-translator-history', JSON.stringify(recentTranslations.value))
    }

    // 加载历史记录项
    const loadHistoryItem = (item) => {
      inputSql.value = item.sql
      // 查找对应的数据库类型值
      for (const [key, name] of Object.entries({
        mysql: 'MySQL',
        postgresql: 'PostgreSQL',
        oracle: 'Oracle',
        sqlserver: 'SQL Server',
        hiveql: 'HiveQL',
        sparksql: 'Spark SQL',
        presto: 'Presto/Trino'
      })) {
        if (name === item.source) sourceDatabase.value = key
        if (name === item.target) targetDatabase.value = key
      }
      // 自动翻译
      translateSql()
    }

    // 复制结果
    const copyResult = async () => {
      if (!outputSql.value) return

      try {
        await navigator.clipboard.writeText(outputSql.value)
        isCopied.value = true
        setTimeout(() => {
          isCopied.value = false
        }, 2000)
      } catch (err) {
        console.error('复制失败:', err)
      }
    }

    // 处理文件上传
    const handleFileUpload = (event) => {
      const files = event.target.files
      if (!files.length) return

      // 这里只是简单的示例，实际上应该处理每个文件
      alert(`已选择 ${files.length} 个文件。在实际应用中，这里会处理文件内容并进行批量翻译。`)
      
      // 清空文件输入，以便可以再次选择相同的文件
      event.target.value = ''
    }

    // 处理输入变化，更新代码高亮
    const onInputChange = () => {
      // 实际应用中，这里可以添加实时语法检查等功能
    }

    return {
      userInfo,
      showProfileMenu,
      inputSql,
      outputSql,
      sourceDatabase,
      targetDatabase,
      isTranslating,
      isCopied,
      isDarkMode,
      translationStats,
      recentTranslations,
      fileInput,
      getUserInfo,
      toggleProfileMenu,
      handleLogout,
      toggleTheme,
      swapDatabases,
      clearInput,
      translateSql,
      copyResult,
      loadHistoryItem,
      handleFileUpload,
      onInputChange
    }
  }
}
</script>

<style scoped>
/* 导航栏样式 */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 30px;
  background-color: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
}

.dark .navbar {
  background-color: #2a2a2a;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.navbar-brand h1 {
  color: #007bff;
  font-size: 24px;
  margin: 0;
}

.navbar-right {
  display: flex;
  align-items: center;
}

.user-profile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 15px;
}

.welcome-text {
  color: #555;
  font-size: 14px;
}

.dark .welcome-text {
  color: #ccc;
}

.avatar-container {
  position: relative;
  cursor: pointer;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  transition: background-color 0.3s;
}

.avatar:hover {
  background-color: #0056b3;
}

.profile-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 10px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  min-width: 150px;
  z-index: 1000;
}

.dark .profile-dropdown {
  background-color: #333;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.dropdown-item {
  display: block;
  width: 100%;
  padding: 12px 20px;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  color: #555;
  text-decoration: none;
  transition: background-color 0.3s;
}

.dark .dropdown-item {
  color: #ccc;
}

.dropdown-item:hover {
  background-color: #f5f5f5;
}

.dark .dropdown-item:hover {
  background-color: #444;
}

.dropdown-item.logout {
  color: #dc3545;
}

.dropdown-item.logout:hover {
  background-color: #f8d7da;
}

.dark .dropdown-item.logout:hover {
  background-color: #c82333;
  color: white;
}

/* SQL翻译工具样式 */
.sql-translator {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px 30px 20px;
}

.translator-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.translator-header h2 {
  font-size: 24px;
  font-weight: bold;
  margin: 0;
  color: #333;
}

.dark .translator-header h2 {
  color: #fff;
}

.theme-toggle {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  transition: background-color 0.3s;
}

.theme-toggle:hover {
  background-color: rgba(0, 0, 0, 0.1);
}

.dark .theme-toggle:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.database-selection {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.source-database, .target-database {
  display: flex;
  align-items: center;
  gap: 10px;
}

.database-selection label {
  font-weight: 600;
  white-space: nowrap;
}

.database-selection select {
  padding: 10px 15px;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 16px;
  background-color: white;
  cursor: pointer;
  transition: border-color 0.3s;
}

.dark .database-selection select {
  background-color: #333;
  color: white;
  border-color: #555;
}

.database-selection select:hover {
  border-color: #007bff;
}

.swap-button {
  background: none;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 20px;
  cursor: pointer;
  padding: 8px 12px;
  transition: all 0.3s;
}

.dark .swap-button {
  border-color: #555;
}

.swap-button:hover {
  background-color: #f5f5f5;
  border-color: #007bff;
}

.dark .swap-button:hover {
  background-color: #444;
}

.translation-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.editor-section {
  flex: 1;
  min-width: 300px;
  border: 2px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background-color: white;
}

.dark .editor-section {
  background-color: #2a2a2a;
  border-color: #555;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #f8f9fa;
  border-bottom: 2px solid #ddd;
}

.dark .section-header {
  background-color: #333;
  border-bottom-color: #555;
}

.section-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.dark .section-header h3 {
  color: #fff;
}

.clear-button, .copy-button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background-color: #6c757d;
  color: white;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.clear-button:hover:not(:disabled), .copy-button:hover:not(:disabled) {
  background-color: #5a6268;
}

.clear-button:disabled, .copy-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.editor-wrapper {
  position: relative;
  height: 400px;
}

.sql-editor {
  width: 100%;
  height: 100%;
  padding: 20px;
  border: none;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  resize: none;
  outline: none;
  background: transparent;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  color: transparent;
  caret-color: #333;
}

.dark .sql-editor {
  caret-color: #fff;
}

.result-editor {
  color: #333;
  background-color: #f8f9fa;
  z-index: 1;
}

.dark .result-editor {
  color: #fff;
  background-color: #2a2a2a;
}

.highlight-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding: 20px;
  margin: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  overflow: auto;
  background-color: white;
  white-space: pre-wrap;
  word-wrap: break-word;
  pointer-events: none;
  z-index: 1;
}

.dark .highlight-layer {
  background-color: #2a2a2a;
}

.sql-code {
  background: transparent;
  padding: 0;
}

.button-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 120px;
}

.translate-button {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  background-color: #007bff;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 100px;
}

.translate-button:hover:not(:disabled) {
  background-color: #0056b3;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 123, 255, 0.2);
}

.translate-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.translation-stats {
  margin-bottom: 30px;
  padding: 15px 20px;
  background-color: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #007bff;
}

.dark .translation-stats {
  background-color: #333;
  border-left-color: #007bff;
}

.translation-stats p {
  margin: 5px 0;
  font-size: 14px;
  color: #666;
}

.dark .translation-stats p {
  color: #ccc;
}

.warnings {
  color: #ff6b6b !important;
  font-weight: 600;
}

.feature-panel {
  display: flex;
  gap: 30px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.feature-section {
  flex: 1;
  min-width: 300px;
  border: 2px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  background-color: white;
}

.dark .feature-section {
  background-color: #2a2a2a;
  border-color: #555;
}

.feature-section h3 {
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 18px;
  color: #333;
}

.dark .feature-section h3 {
  color: #fff;
}

.upload-area {
  border: 2px dashed #ddd;
  border-radius: 6px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  background-color: #f8f9fa;
}

.dark .upload-area {
  background-color: #333;
  border-color: #555;
}

.upload-area:hover {
  border-color: #007bff;
  background-color: #e9ecef;
}

.dark .upload-area:hover {
  background-color: #444;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.upload-area p {
  margin: 0;
  color: #666;
}

.dark .upload-area p {
  color: #ccc;
}

.upload-area input {
  display: none;
}

.history-list {
  max-height: 200px;
  overflow-y: auto;
}

.history-item {
  padding: 15px;
  margin-bottom: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  background-color: #f8f9fa;
}

.dark .history-item {
  background-color: #333;
  border-color: #555;
}

.history-item:hover {
  background-color: #e9ecef;
  border-color: #007bff;
  transform: translateX(5px);
}

.dark .history-item:hover {
  background-color: #444;
}

.history-item p {
  margin: 0;
  font-size: 14px;
}

.dark .history-item p {
  color: #ccc;
}

.sql-snippet {
  margin-top: 5px !important;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 12px !important;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dark .sql-snippet {
  color: #aaa;
}

.no-history {
  text-align: center;
  color: #999;
  font-style: italic;
}

.dark .no-history {
  color: #777;
}

/* 加载状态 */
.loading {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid rgba(0, 123, 255, 0.3);
  border-radius: 50%;
  border-top-color: var(--accent-color);
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 代码高亮样式覆盖 */
.dark .hljs {
  background: transparent !important;
  color: #abb2bf !important;
}

.hljs-keyword {
  color: #c678dd !important;
}

.hljs-string {
  color: #98c379 !important;
}

.hljs-comment {
  color: #5c6370 !important;
  font-style: italic;
}

.hljs-number {
  color: #d19a66 !important;
}

.hljs-operator {
  color: #56b6c2 !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar {
    padding: 15px 20px;
  }
  
  .navbar-brand h1 {
    font-size: 20px;
  }
  
  .user-profile {
    gap: 10px;
  }
  
  .welcome-text {
    display: none;
  }
  
  .translation-container {
    flex-direction: column;
  }
  
  .editor-wrapper {
    height: 300px;
  }
  
  .button-panel {
    min-width: auto;
    margin: 10px 0;
  }
  
  .database-selection {
    flex-direction: column;
    align-items: stretch;
  }
  
  .source-database, .target-database {
    justify-content: space-between;
  }
  
  .swap-button {
    align-self: center;
  }
}
</style>