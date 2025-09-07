<template>
  <div class="sql-translator">
    <div class="translator-header">
      <h1>SQL翻译工具</h1>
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
          <button class="clear-button" @click="clearInput">清空</button>
        </div>
        <div class="editor-wrapper">
          <textarea
            v-model="inputSql"
            @input="onInputChange"
            placeholder="请输入要翻译的SQL语句..."
            class="sql-editor"
            spellcheck="false"
          ></textarea>
          <pre v-if="inputSql" class="highlight-layer"><code class="sql-code">{{ inputSql }}</code></pre>
        </div>
      </div>

      <div class="button-panel">
        <button 
          class="translate-button"
          @click="translateSql"
          :disabled="!inputSql || isTranslating"
        >
          {{ isTranslating ? '翻译中...' : '翻译' }}
        </button>
      </div>

      <div class="editor-section">
        <div class="section-header">
          <h3>翻译结果</h3>
          <button 
            class="copy-button"
            @click="copyResult"
            :disabled="!outputSql"
          >
            {{ isCopied ? '已复制！' : '复制' }}
          </button>
        </div>
        <div class="editor-wrapper">
          <textarea
            v-model="outputSql"
            readonly
            placeholder="翻译结果将显示在这里..."
            class="sql-editor result-editor"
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
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import hljs from 'highlight.js/lib/core'
import sql from 'highlight.js/lib/languages/sql'
import 'highlight.js/styles/atom-one-dark.css'
import 'highlight.js/styles/atom-one-light.css'

hljs.registerLanguage('sql', sql)

export default {
  name: 'SqlTranslator',
  setup() {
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

    // 初始化主题
    onMounted(() => {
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

      // 模拟一些简单的转换规则
      if (source === 'mysql' && target === 'postgresql') {
        // MySQL -> PostgreSQL 转换示例
        result = result.replace(/LIMIT (\d+)/gi, 'LIMIT $1')
        result = result.replace(/\bGROUP BY (.*)\bHAVING/gi, 'GROUP BY $1\nHAVING')
        result = result.replace(/\bDATETIME\b/gi, 'TIMESTAMP')
        result = `-- 由MySQL转换为PostgreSQL\n${result}`
      } else if (source === 'postgresql' && target === 'mysql') {
        // PostgreSQL -> MySQL 转换示例
        result = result.replace(/\bTIMESTAMP\b/gi, 'DATETIME')
        result = `-- 由PostgreSQL转换为MySQL\n${result}`
      } else if (source !== target) {
        // 其他数据库之间的转换
        result = `-- 由${getDatabaseName(source)}转换为${getDatabaseName(target)}
${result}`
      }

      return result
    }

    // 获取数据库名称
    const getDatabaseName = (dbType) => {
      const dbNames = {
        mysql: 'MySQL',
        postgresql: 'PostgreSQL',
        oracle: 'Oracle',
        sqlserver: 'SQL Server',
        hiveql: 'HiveQL',
        sparksql: 'Spark SQL',
        presto: 'Presto/Trino'
      }
      return dbNames[dbType] || dbType
    }

    // 添加到历史记录
    const addToHistory = (sql, source, target) => {
      const historyItem = {
        sql,
        source: getDatabaseName(source),
        target: getDatabaseName(target),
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
.sql-translator {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  transition: background-color 0.3s, color 0.3s;
}

.dark .sql-translator {
  background-color: #1a1a1a;
  color: #e0e0e0;
}

.translator-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.translator-header h1 {
  font-size: 28px;
  font-weight: bold;
  margin: 0;
  color: #333;
}

.dark .translator-header h1 {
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

/* 响应式设计 */
@media (max-width: 768px) {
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
</style>