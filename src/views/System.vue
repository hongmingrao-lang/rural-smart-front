<!-- eslint-disable vue/multi-word-component-names -->
<!-- src/views/System.vue -->
<template>
  <div class="system-page">
    <h2>系统设置</h2>
    
    <!-- 系统信息 -->
    <el-card class="system-info-card" shadow="hover">
      <template #header>
        <h3>系统信息</h3>
      </template>
      <div class="system-info">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="系统名称">
            {{ systemInfo.name }}
          </el-descriptions-item>
          <el-descriptions-item label="系统版本">
            {{ systemInfo.version }}
          </el-descriptions-item>
          <el-descriptions-item label="最后更新">
            {{ formatTime(systemInfo.lastUpdate) }}
          </el-descriptions-item>
          <el-descriptions-item label="运行时间">
            {{ formatUptime(systemInfo.uptime) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>
    
    <!-- 数据库连接 -->
    <el-card class="database-card" shadow="hover">
      <template #header>
        <h3>数据库连接</h3>
      </template>
      <div class="database-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="数据库类型">
            {{ databaseInfo.type }}
          </el-descriptions-item>
          <el-descriptions-item label="数据库地址">
            {{ databaseInfo.host }}
          </el-descriptions-item>
          <el-descriptions-item label="数据库名称">
            {{ databaseInfo.name }}
          </el-descriptions-item>
          <el-descriptions-item label="连接状态">
            <el-tag :type="databaseInfo.status === 'connected' ? 'success' : 'danger'">
              {{ databaseInfo.status === 'connected' ? '已连接' : '未连接' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="test-button">
          <el-button
            type="primary"
            @click="testDatabaseConnection"
            :loading="testingDb"
          >
            测试数据库连接
          </el-button>
        </div>
      </div>
    </el-card>
    
    <!-- MQTT连接 -->
    <el-card class="mqtt-card" shadow="hover">
      <template #header>
        <h3>MQTT连接</h3>
      </template>
      <div class="mqtt-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="MQTT服务器">
            {{ mqttInfo.broker }}
          </el-descriptions-item>
          <el-descriptions-item label="客户端ID">
            {{ mqttInfo.clientId }}
          </el-descriptions-item>
          <el-descriptions-item label="连接状态">
            <el-tag :type="mqttInfo.status === 'connected' ? 'success' : 'danger'">
              {{ mqttInfo.status === 'connected' ? '已连接' : '未连接' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="数据上报间隔">
            {{ mqttInfo.reportInterval }} 秒
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="mqtt-controls">
          <el-button
            type="primary"
            @click="connectMqtt"
            :loading="connectingMqtt"
            :disabled="mqttInfo.status === 'connected'"
          >
            连接MQTT
          </el-button>
          <el-button
            type="danger"
            @click="disconnectMqtt"
            :loading="disconnectingMqtt"
            :disabled="mqttInfo.status !== 'connected'"
            style="margin-left: 10px;"
          >
            断开连接
          </el-button>
          
          <div class="interval-control" style="margin-top: 20px;">
            <span class="control-label">数据上报间隔:</span>
            <el-input-number
              v-model="mqttInfo.reportInterval"
              :min="1"
              :max="60"
              :step="1"
              controls-position="right"
              style="width: 120px; margin: 0 10px;"
            />
            <span class="unit-label">秒</span>
            <el-button
              type="success"
              @click="updateReportInterval"
              style="margin-left: 10px;"
            >
              更新间隔
            </el-button>
          </div>
        </div>
      </div>
    </el-card>
    
    <!-- 系统控制 -->
    <el-card class="system-control-card" shadow="hover">
      <template #header>
        <h3>系统控制</h3>
      </template>
      <div class="system-controls">
        <el-button
          type="warning"
          @click="clearCache"
          :loading="clearingCache"
        >
          清理缓存
        </el-button>
        <el-button
          type="primary"
          @click="restartSystem"
          :loading="restarting"
          style="margin-left: 10px;"
        >
          重启系统
        </el-button>
        <el-button
          type="danger"
          @click="shutdownSystem"
          :loading="shuttingDown"
          style="margin-left: 10px;"
        >
          关闭系统
        </el-button>
      </div>
    </el-card>
    
    <!-- 系统日志 -->
    <el-card class="system-log-card" shadow="hover">
      <template #header>
        <div class="log-header">
          <h3>系统日志</h3>
          <div class="log-controls">
            <el-button
              type="primary"
              link
              @click="refreshLogs"
            >
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
            <el-button
              type="danger"
              link
              @click="clearLogs"
            >
              <el-icon><Delete /></el-icon>
              清空
            </el-button>
          </div>
        </div>
      </template>
      
      <div class="log-content">
        <el-scrollbar height="300px">
          <div
            v-for="(log, index) in systemLogs"
            :key="index"
            class="log-item"
            :class="getLogLevelClass(log.level)"
          >
            <div class="log-time">{{ log.time }}</div>
            <div class="log-level">
              <el-tag
                :type="getLogLevelTagType(log.level)"
                size="small"
              >
                {{ log.level }}
              </el-tag>
            </div>
            <div class="log-message">{{ log.message }}</div>
          </div>
        </el-scrollbar>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Delete } from '@element-plus/icons-vue'

// 响应式数据
const systemInfo = ref({
  name: '乡村颐养家居系统',
  version: '1.0.0',
  lastUpdate: '2026-01-15T10:00:00',
  uptime: 86400 // 秒
})

const databaseInfo = ref({
  type: 'MySQL',
  host: 'localhost:3306',
  name: 'rural_smart_home',
  status: 'connected'
})

const mqttInfo = ref({
  broker: 'tcp://localhost:1883',
  clientId: 'rural-smart-server-001',
  status: 'disconnected',
  reportInterval: 5
})

const systemLogs = ref([])
const testingDb = ref(false)
const connectingMqtt = ref(false)
const disconnectingMqtt = ref(false)
const clearingCache = ref(false)
const restarting = ref(false)
const shuttingDown = ref(false)

// 方法
const formatTime = (time) => {
  if (!time) return '从未更新'
  return new Date(time).toLocaleString('zh-CN')
}

const formatUptime = (seconds) => {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  
  if (days > 0) {
    return `${days}天${hours}小时${minutes}分钟`
  } else if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  } else if (minutes > 0) {
    return `${minutes}分钟${secs}秒`
  } else {
    return `${secs}秒`
  }
}

const testDatabaseConnection = async () => {
  testingDb.value = true
  try {
    // 模拟测试连接
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    databaseInfo.value.status = 'connected'
    ElMessage.success('数据库连接测试成功')
    
  // eslint-disable-next-line no-unused-vars
  } catch (error) {
    databaseInfo.value.status = 'disconnected'
    ElMessage.error('数据库连接测试失败')
  } finally {
    testingDb.value = false
  }
}

const connectMqtt = async () => {
  connectingMqtt.value = true
  try {
    // 模拟连接MQTT
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    mqttInfo.value.status = 'connected'
    ElMessage.success('MQTT连接成功')
    
  // eslint-disable-next-line no-unused-vars
  } catch (error) {
    mqttInfo.value.status = 'disconnected'
    ElMessage.error('MQTT连接失败')
  } finally {
    connectingMqtt.value = false
  }
}

const disconnectMqtt = async () => {
  disconnectingMqtt.value = true
  try {
    // 模拟断开MQTT
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    mqttInfo.value.status = 'disconnected'
    ElMessage.success('MQTT已断开连接')
    
  // eslint-disable-next-line no-unused-vars
  } catch (error) {
    ElMessage.error('断开连接失败')
  } finally {
    disconnectingMqtt.value = false
  }
}

const updateReportInterval = async () => {
  try {
    // 模拟更新上报间隔
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('上报间隔已更新')
    
  // eslint-disable-next-line no-unused-vars
  } catch (error) {
    ElMessage.error('更新失败')
  }
}

const clearCache = async () => {
  try {
    await ElMessageBox.confirm('确定清理系统缓存吗？', '提示', {
      type: 'warning'
    })
    
    clearingCache.value = true
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    ElMessage.success('缓存清理完成')
    addSystemLog('INFO', '系统缓存已清理')
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('清理失败')
    }
  } finally {
    clearingCache.value = false
  }
}

const restartSystem = async () => {
  try {
    await ElMessageBox.confirm('确定重启系统吗？系统将短暂不可用。', '警告', {
      type: 'warning',
      confirmButtonText: '重启',
      cancelButtonText: '取消'
    })
    
    restarting.value = true
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    ElMessage.success('系统正在重启...')
    addSystemLog('INFO', '系统重启已启动')
    
    // 模拟重启
    setTimeout(() => {
      ElMessage.success('系统重启完成')
      restarting.value = false
    }, 3000)
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const shutdownSystem = async () => {
  try {
    await ElMessageBox.confirm('确定关闭系统吗？系统将停止运行。', '警告', {
      type: 'warning',
      confirmButtonText: '关闭',
      cancelButtonText: '取消'
    })
    
    shuttingDown.value = true
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    ElMessage.success('系统正在关闭...')
    addSystemLog('INFO', '系统关闭已启动')
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
    shuttingDown.value = false
  }
}

const refreshLogs = () => {
  loadSystemLogs()
  ElMessage.success('日志已刷新')
}

const clearLogs = async () => {
  try {
    await ElMessageBox.confirm('确定清空系统日志吗？此操作不可恢复。', '警告', {
      type: 'warning'
    })
    
    systemLogs.value = []
    addSystemLog('INFO', '系统日志已清空')
    ElMessage.success('日志已清空')
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const getLogLevelClass = (level) => {
  switch (level) {
    case 'ERROR': return 'log-error'
    case 'WARN': return 'log-warn'
    case 'INFO': return 'log-info'
    case 'DEBUG': return 'log-debug'
    default: return ''
  }
}

const getLogLevelTagType = (level) => {
  switch (level) {
    case 'ERROR': return 'danger'
    case 'WARN': return 'warning'
    case 'INFO': return 'success'
    case 'DEBUG': return 'info'
    default: return ''
  }
}

const addSystemLog = (level, message) => {
  const now = new Date()
  const time = now.toLocaleTimeString('zh-CN', { hour12: false })
  
  systemLogs.value.unshift({
    time,
    level,
    message
  })
  
  // 最多保留100条日志
  if (systemLogs.value.length > 100) {
    systemLogs.value = systemLogs.value.slice(0, 100)
  }
}

const loadSystemLogs = () => {
  // 模拟加载系统日志
  const mockLogs = [
    { time: '10:30:15', level: 'INFO', message: '系统启动完成' },
    { time: '10:25:30', level: 'INFO', message: '数据库连接成功' },
    { time: '10:20:45', level: 'WARN', message: 'MQTT连接断开，正在重连...' },
    { time: '10:15:20', level: 'INFO', message: 'MQTT连接成功' },
    { time: '10:10:05', level: 'INFO', message: '传感器数据采集已启动' },
    { time: '10:05:50', level: 'DEBUG', message: '自动化规则检查完成' },
    { time: '10:00:25', level: 'INFO', message: '灌溉系统初始化完成' },
    { time: '09:55:10', level: 'ERROR', message: '设备控制失败：设备离线' },
    { time: '09:50:35', level: 'INFO', message: '系统自检完成' }
  ]
  
  systemLogs.value = mockLogs
}

onMounted(() => {
  // 启动系统运行时间计时
  setInterval(() => {
    systemInfo.value.uptime++
  }, 1000)
  
  loadSystemLogs()
  
  // 模拟系统日志更新
  setInterval(() => {
    const levels = ['INFO', 'DEBUG']
    const messages = [
      '传感器数据采集完成',
      '设备状态检查完成',
      '自动化规则检查中...',
      '数据库备份完成',
      '系统资源使用正常'
    ]
    
    const level = levels[Math.floor(Math.random() * levels.length)]
    const message = messages[Math.floor(Math.random() * messages.length)]
    
    addSystemLog(level, message)
  }, 30000) // 每30秒添加一条日志
})
</script>

<style scoped>
.system-page {
  padding: 20px;
}

.system-info-card,
.database-card,
.mqtt-card,
.system-control-card,
.system-log-card {
  margin-bottom: 20px;
}

.system-info,
.database-info,
.mqtt-info {
  padding: 20px 0;
}

.test-button {
  margin-top: 20px;
}

.mqtt-controls {
  margin-top: 20px;
}

.control-label {
  font-weight: 500;
  color: #333;
}

.unit-label {
  margin-left: 5px;
  color: #666;
}

.system-controls {
  padding: 20px 0;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.log-content {
  padding: 10px 0;
}

.log-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.log-item:hover {
  background-color: #f5f7fa;
}

.log-item.log-error {
  background-color: #fef0f0;
}

.log-item.log-warn {
  background-color: #fdf6ec;
}

.log-item.log-info {
  background-color: #f0f9ff;
}

.log-item.log-debug {
  background-color: #f9f9f9;
}

.log-time {
  width: 80px;
  color: #666;
}

.log-level {
  width: 60px;
  margin: 0 10px;
}

.log-message {
  flex: 1;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>