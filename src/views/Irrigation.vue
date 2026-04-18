<!-- eslint-disable vue/multi-word-component-names -->
<!-- src/views/Irrigation.vue -->
<template>
  <div class="irrigation-page">
    <h2>灌溉管理</h2>
    
    <!-- 快速灌溉控制 -->
    <el-card class="quick-control-card" shadow="hover">
      <template #header>
        <h3>快速灌溉</h3>
      </template>
      <div class="quick-control-form">
        <el-form :model="irrigationForm" label-width="100px">
          <el-form-item label="灌溉区域">
            <el-select
              v-model="irrigationForm.zoneId"
              placeholder="请选择灌溉区域"
              style="width: 100%"
            >
              <el-option
                v-for="zone in irrigationZones"
                :key="zone.id"
                :label="zone.name"
                :value="zone.id"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="灌溉设备">
            <el-select
              v-model="irrigationForm.deviceId"
              placeholder="请选择灌溉设备"
              style="width: 100%"
            >
              <el-option
                v-for="device in irrigationDevices"
                :key="device.id"
                :label="device.name"
                :value="device.id"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="灌溉时长">
            <el-row :gutter="20" style="width: 100%">
              <el-col :span="12">
                <el-input-number
                  v-model="irrigationForm.duration"
                  :min="1"
                  :max="120"
                  :step="1"
                  controls-position="right"
                  style="width: 100%"
                />
              </el-col>
              <el-col :span="12">
                <span class="duration-unit">分钟</span>
              </el-col>
            </el-row>
          </el-form-item>
          
          <el-form-item>
            <el-button
              type="primary"
              @click="startManualIrrigation"
              :loading="irrigationLoading"
            >
              启动灌溉
            </el-button>
            <el-button
              v-if="activeIrrigation"
              type="danger"
              @click="stopIrrigation"
              :loading="stopLoading"
            >
              停止灌溉
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
    
    <!-- 灌溉统计 -->
    <div class="irrigation-stats">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" v-for="stat in irrigationStatistics" :key="stat.name">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 灌溉记录 -->
    <el-card class="irrigation-log-card" shadow="hover">
      <template #header>
        <div class="log-header">
          <h3>灌溉记录</h3>
          <div class="log-filter">
            <el-select
              v-model="logFilter.zoneId"
              placeholder="选择区域"
              size="small"
              clearable
              @change="loadIrrigationLogs"
            >
              <el-option label="所有区域" :value="null" />
              <el-option
                v-for="zone in irrigationZones"
                :key="zone.id"
                :label="zone.name"
                :value="zone.id"
              />
            </el-select>
            <el-select
              v-model="logFilter.days"
              placeholder="时间范围"
              size="small"
              @change="loadIrrigationLogs"
              style="margin-left: 10px;"
            >
              <el-option label="最近7天" :value="7" />
              <el-option label="最近30天" :value="30" />
              <el-option label="最近90天" :value="90" />
            </el-select>
          </div>
        </div>
      </template>
      
      <el-table
        :data="irrigationLogs"
        v-loading="logLoading"
        style="width: 100%"
      >
        <el-table-column prop="zoneName" label="灌溉区域" width="120" />
        <el-table-column prop="duration" label="灌溉时长" width="100">
          <template #default="scope">
            {{ Math.round(scope.row.duration / 60) }} 分钟
          </template>
        </el-table-column>
        <el-table-column prop="waterVolume" label="用水量" width="100">
          <template #default="scope">
            {{ scope.row.waterVolume ? scope.row.waterVolume.toFixed(1) + 'L' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="soilMoistureBefore" label="灌溉前湿度" width="120">
          <template #default="scope">
            {{ scope.row.soilMoistureBefore ? scope.row.soilMoistureBefore.toFixed(1) + '%' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="soilMoistureAfter" label="灌溉后湿度" width="120">
          <template #default="scope">
            {{ scope.row.soilMoistureAfter ? scope.row.soilMoistureAfter.toFixed(1) + '%' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="mode" label="模式" width="100">
          <template #default="scope">
            <el-tag
              :type="getModeTagType(scope.row.mode)"
              size="small"
            >
              {{ getModeName(scope.row.mode) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="getStatusTagType(scope.row.status)"
              size="small"
            >
              {{ getStatusName(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="开始时间" width="180">
          <template #default="scope">
            {{ formatTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'running'"
              type="danger"
              link
              size="small"
              @click="stopIrrigation(scope.row.zoneId)"
            >
              停止
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { irrigationApi, deviceApi } from '@/api'

// 响应式数据
const irrigationForm = ref({
  zoneId: 1,
  deviceId: 5,
  duration: 10
})

const irrigationZones = ref([
  { id: 1, name: '菜地区域', deviceId: 5 },
  { id: 2, name: '花园区域', deviceId: 6 },
  { id: 3, name: '果树区域', deviceId: 7 }
])

const irrigationDevices = ref([])
const irrigationLoading = ref(false)
const stopLoading = ref(false)
const activeIrrigation = ref(false)
const logLoading = ref(false)
const logFilter = ref({
  zoneId: null,
  days: 7
})

const irrigationLogs = ref([])
const irrigationStatisticsData = ref({
  totalIrrigations: 0,
  totalDuration: 0,
  totalWaterUsage: 0,
  todayIrrigations: 0
})

// 计算属性
const irrigationStatistics = computed(() => [
  { label: '总灌溉次数', value: irrigationStatisticsData.value.totalIrrigations },
  { label: '总灌溉时长', value: `${Math.round(irrigationStatisticsData.value.totalDuration / 60)} 分钟` },
  { label: '总用水量', value: `${irrigationStatisticsData.value.totalWaterUsage.toFixed(1)} L` },
  { label: '今日灌溉次数', value: irrigationStatisticsData.value.todayIrrigations }
])

// 方法
const loadIrrigationDevices = async () => {
  try {
    const res = await deviceApi.getDevicesByType('actuator')
    if (res.data) {
      irrigationDevices.value = res.data.filter(device => 
        device.name.includes('水泵') || device.name.includes('pump')
      )
    }
  } catch (error) {
    console.error('加载灌溉设备失败:', error)
    // 使用模拟数据
    irrigationDevices.value = [
      { id: 5, name: '菜地灌溉水泵' },
      { id: 6, name: '花园灌溉水泵' },
      { id: 7, name: '果树灌溉水泵' }
    ]
  }
}

const startManualIrrigation = async () => {
  if (!irrigationForm.value.zoneId || !irrigationForm.value.deviceId) {
    ElMessage.warning('请选择灌溉区域和设备')
    return
  }
  
  irrigationLoading.value = true
  try {
    const zone = irrigationZones.value.find(z => z.id === irrigationForm.value.zoneId)
    
    await irrigationApi.startIrrigation({
      zoneId: irrigationForm.value.zoneId,
      zoneName: zone.name,
      deviceId: irrigationForm.value.deviceId,
      duration: irrigationForm.value.duration * 60,
      mode: 'manual'
    })
    
    ElMessage.success('灌溉已启动')
    activeIrrigation.value = true
    
    // 重新加载记录
    loadIrrigationLogs()
    loadIrrigationStatistics()
    
  } catch (error) {
    console.error('启动灌溉失败:', error)
    ElMessage.error('启动灌溉失败')
  } finally {
    irrigationLoading.value = false
  }
}

const stopIrrigation = async (zoneId = null) => {
  const targetZoneId = zoneId || irrigationForm.value.zoneId
  
  try {
    await ElMessageBox.confirm('确定停止灌溉吗？', '提示', {
      type: 'warning'
    })
    
    stopLoading.value = true
    await irrigationApi.stopIrrigation(targetZoneId)
    
    ElMessage.success('灌溉已停止')
    activeIrrigation.value = false
    
    // 重新加载记录
    loadIrrigationLogs()
    loadIrrigationStatistics()
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('停止灌溉失败:', error)
      ElMessage.error('停止灌溉失败')
    }
  } finally {
    stopLoading.value = false
  }
}

const loadIrrigationLogs = async () => {
  logLoading.value = true
  try {
    const res = await irrigationApi.getIrrigationLogs(
      logFilter.value.zoneId,
      null,
      logFilter.value.days
    )
    
    if (res.data) {
      irrigationLogs.value = res.data
    }
  } catch (error) {
    console.error('加载灌溉记录失败:', error)
    // 使用模拟数据
    irrigationLogs.value = generateMockIrrigationLogs()
  } finally {
    logLoading.value = false
  }
}

const loadIrrigationStatistics = async () => {
  try {
    const res = await irrigationApi.getIrrigationStatistics(30)
    if (res.data) {
      irrigationStatisticsData.value = {
        totalIrrigations: res.data.totalIrrigations || 0,
        totalDuration: res.data.totalDuration || 0,
        totalWaterUsage: res.data.totalWaterUsage || 0,
        todayIrrigations: res.data.todayIrrigations || 0
      }
    }
  } catch (error) {
    console.error('加载灌溉统计失败:', error)
    // 使用模拟数据
    irrigationStatisticsData.value = {
      totalIrrigations: 15,
      totalDuration: 5400,
      totalWaterUsage: 450.5,
      todayIrrigations: 2
    }
  }
}

const getModeTagType = (mode) => {
  switch (mode) {
    case 'manual': return ''
    case 'auto': return 'success'
    case 'schedule': return 'info'
    default: return 'info'
  }
}

const getModeName = (mode) => {
  switch (mode) {
    case 'manual': return '手动'
    case 'auto': return '自动'
    case 'schedule': return '定时'
    default: return mode
  }
}

const getStatusTagType = (status) => {
  switch (status) {
    case 'completed': return 'success'
    case 'running': return 'warning'
    case 'failed': return 'danger'
    case 'stopped': return 'info'
    default: return 'info'
  }
}

const getStatusName = (status) => {
  switch (status) {
    case 'completed': return '已完成'
    case 'running': return '进行中'
    case 'failed': return '失败'
    case 'stopped': return '已停止'
    default: return status
  }
}

const formatTime = (time) => {
  if (!time) return ''
  return new Date(time).toLocaleString('zh-CN')
}

// 生成模拟灌溉记录
const generateMockIrrigationLogs = () => {
  const logs = []
  const modes = ['manual', 'auto']
  const statuses = ['completed', 'running', 'failed']
  const zones = irrigationZones.value
  
  for (let i = 0; i < 10; i++) {
    const zone = zones[Math.floor(Math.random() * zones.length)]
    const mode = modes[Math.floor(Math.random() * modes.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const duration = Math.floor(Math.random() * 30) + 5
    const waterVolume = duration * 0.5
    const soilMoistureBefore = Math.floor(Math.random() * 30) + 20
    const soilMoistureAfter = soilMoistureBefore + Math.floor(Math.random() * 20) + 10
    
    const now = new Date()
    const createTime = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000)
    
    logs.push({
      id: i + 1,
      zoneId: zone.id,
      zoneName: zone.name,
      duration: duration * 60,
      waterVolume: waterVolume,
      soilMoistureBefore: soilMoistureBefore,
      soilMoistureAfter: soilMoistureAfter,
      mode: mode,
      status: status,
      createTime: createTime.toISOString()
    })
  }
  
  return logs.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
}

onMounted(() => {
  loadIrrigationDevices()
  loadIrrigationLogs()
  loadIrrigationStatistics()
})
</script>

<style scoped>
.irrigation-page {
  padding: 20px;
}

.quick-control-card {
  margin-bottom: 30px;
}

.quick-control-form {
  max-width: 600px;
}

.duration-unit {
  line-height: 32px;
  color: #666;
}

.irrigation-stats {
  margin-bottom: 30px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  text-align: center;
  padding: 20px 0;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.log-filter {
  display: flex;
  align-items: center;
}
</style>