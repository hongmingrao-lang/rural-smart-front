<template>
  <div class="control-panel-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>控制面板</h2>
      <p>远程控制智能家居设备</p>
    </div>
    
    <!-- 空调控制 -->
    <el-card class="control-section" shadow="hover">
      <template #header>
        <div class="section-header">
          <el-icon><Sunny /></el-icon>
          <span>智能空调控制</span>
        </div>
      </template>
      
      <div class="ac-control">
        <div class="control-group">
          <div class="control-label">开关状态</div>
          <el-switch
            v-model="acPower"
            active-text="开"
            inactive-text="关"
            @change="toggleAC"
          />
        </div>
        
        <div class="control-group">
          <div class="control-label">工作模式</div>
          <el-radio-group v-model="acMode" @change="changeACMode">
            <el-radio-button label="cool">制冷</el-radio-button>
            <el-radio-button label="heat">制热</el-radio-button>
            <el-radio-button label="auto">自动</el-radio-button>
            <el-radio-button label="fan">送风</el-radio-button>
          </el-radio-group>
        </div>
        
        <div class="control-group">
          <div class="control-label">设定温度</div>
          <el-slider
            v-model="acTemperature"
            :min="16"
            :max="30"
            :step="1"
            show-stops
            @change="changeACTemperature"
            style="width: 300px; margin: 0 20px;"
          />
          <div class="temp-display">{{ acTemperature }}°C</div>
        </div>
        
        <div class="control-group">
          <div class="control-label">风速</div>
          <el-radio-group v-model="acFanSpeed" @change="changeACFanSpeed">
            <el-radio-button label="low">低速</el-radio-button>
            <el-radio-button label="medium">中速</el-radio-button>
            <el-radio-button label="high">高速</el-radio-button>
            <el-radio-button label="auto">自动</el-radio-button>
          </el-radio-group>
        </div>
        
        <div class="control-buttons">
          <el-button
            type="primary"
            :icon="acPower ? Sunny : ''"
            @click="toggleAC(true)"
            :disabled="acPower"
          >
            打开空调
          </el-button>
          <el-button
            type="danger"
            :icon="acPower ? '' : Sunny"
            @click="toggleAC(false)"
            :disabled="!acPower"
          >
            关闭空调
          </el-button>
        </div>
      </div>
    </el-card>
    
    <!-- 灌溉控制 -->
    <el-card class="control-section" shadow="hover">
      <template #header>
        <div class="section-header">
          <el-icon><Water /></el-icon>
          <span>灌溉系统控制</span>
        </div>
      </template>
      
      <div class="irrigation-control">
        <div class="control-group">
          <div class="control-label">灌溉区域</div>
          <el-select
            v-model="selectedZone"
            placeholder="请选择灌溉区域"
            style="width: 200px;"
          >
            <el-option
              v-for="zone in irrigationZones"
              :key="zone.id"
              :label="zone.name"
              :value="zone.id"
            />
          </el-select>
        </div>
        
        <div class="control-group">
          <div class="control-label">灌溉时长</div>
          <el-input-number
            v-model="irrigationDuration"
            :min="1"
            :max="60"
            controls-position="right"
            style="width: 150px; margin: 0 20px;"
          />
          <span style="color: #666;">分钟</span>
        </div>
        
        <div class="control-group">
          <div class="control-label">当前湿度</div>
          <div class="humidity-display">
            <el-progress
              :percentage="soilHumidity"
              :color="humidityColor"
              :show-text="false"
              style="width: 200px; margin: 0 20px;"
            />
            <span class="humidity-value">{{ soilHumidity }}%</span>
          </div>
        </div>
        
        <div class="control-buttons">
          <el-button
            type="success"
            :icon="Water"
            @click="startIrrigation"
            :loading="irrigationLoading"
          >
            启动灌溉
          </el-button>
          <el-button
            type="danger"
            @click="stopIrrigation"
            :disabled="!irrigationActive"
          >
            停止灌溉
          </el-button>
        </div>
      </div>
    </el-card>
    
    <!-- 照明控制 -->
    <el-card class="control-section" shadow="hover">
      <template #header>
        <div class="section-header">
          <el-icon><Sunny /></el-icon> <!-- 使用Sunny代替Light -->
          <span>智能照明控制</span>
        </div>
      </template>
      
      <div class="lighting-control">
        <div class="lights-grid">
          <div
            v-for="light in lights"
            :key="light.id"
            class="light-item"
            :class="{ 'light-on': light.status }"
          >
            <div class="light-icon">
              <el-icon><Sunny /></el-icon> <!-- 使用Sunny代替Light -->
            </div>
            <div class="light-info">
              <div class="light-name">{{ light.name }}</div>
              <div class="light-location">{{ light.location }}</div>
            </div>
            <el-switch
              v-model="light.status"
              @change="toggleLight(light.id)"
              style="margin-left: auto;"
            />
          </div>
        </div>
        
        <div class="control-buttons" style="margin-top: 20px;">
          <el-button
            type="primary"
            @click="turnOnAllLights"
            :icon="Sunny"
          >
            全部打开
          </el-button>
          <el-button
            type="default"
            @click="turnOffAllLights"
          >
            全部关闭
          </el-button>
        </div>
      </div>
    </el-card>
    
    <!-- 控制历史记录 -->
    <el-card class="control-section" shadow="hover">
      <template #header>
        <div class="section-header">
          <el-icon><Clock /></el-icon>
          <span>控制历史记录</span>
        </div>
      </template>
      
      <el-table
        :data="controlHistory"
        style="width: 100%"
        stripe
        v-loading="historyLoading"
      >
        <el-table-column prop="device" label="设备" width="150" />
        <el-table-column prop="action" label="操作" width="200" />
        <el-table-column prop="time" label="时间" width="180" />
        <el-table-column prop="result" label="结果" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.result === '成功' ? 'success' : 'danger'"
              size="small"
            >
              {{ scope.row.result }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="user" label="操作人" width="120" />
      </el-table>
      
      <div class="history-controls">
        <el-button
          type="text"
          @click="loadControlHistory"
          :loading="historyLoading"
        >
          刷新记录
        </el-button>
        <el-button
          type="text"
          @click="clearControlHistory"
        >
          清空记录
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
// eslint-disable-next-line no-unused-vars
import { Sunny, Clock, Setting } from '@element-plus/icons-vue'
import { controlApi, deviceApi, irrigationApi } from '@/api'

// 响应式数据
// 设备ID映射（从后端加载）
const acDeviceId = ref(null)
const pumpDeviceIds = ref({}) // zoneId -> deviceId
const lightDeviceMap = ref({}) // lightName -> deviceId

// 空调控制
const acPower = ref(false)
const acMode = ref('cool')
const acTemperature = ref(26)
const acFanSpeed = ref('medium')

// 灌溉控制
const irrigationZones = ref([
  { id: 1, name: '菜地区域', pumpName: '菜地水泵' },
  { id: 2, name: '花园区域', pumpName: '花园水泵' },
  { id: 3, name: '果树区域', pumpName: '果树水泵' }
])
const selectedZone = ref(1)
const irrigationDuration = ref(5)
const soilHumidity = ref(35)
const irrigationLoading = ref(false)
const irrigationActive = ref(false)

// 照明控制
const lights = ref([
  { id: 1, name: '客厅主灯', location: '客厅', status: true, deviceId: null },
  { id: 2, name: '卧室灯', location: '主卧室', status: false, deviceId: null },
  { id: 3, name: '厨房灯', location: '厨房', status: true, deviceId: null },
  { id: 4, name: '卫生间灯', location: '卫生间', status: false, deviceId: null },
  { id: 5, name: '走廊灯', location: '走廊', status: true, deviceId: null },
  { id: 6, name: '车库灯', location: '车库', status: false, deviceId: null }
])

// 控制历史
const controlHistory = ref([])
const historyLoading = ref(false)

// 计算属性
const humidityColor = computed(() => {
  if (soilHumidity.value < 20) return '#F56C6C' // 红色
  if (soilHumidity.value < 40) return '#E6A23C' // 橙色
  if (soilHumidity.value < 60) return '#409EFF' // 蓝色
  return '#67C23A' // 绿色
})

// 加载设备列表，建立名称到ID的映射
const loadDevices = async () => {
  try {
    const res = await deviceApi.getDevices()
    const devices = res.data || []

    // 收集所有水泵设备（名称包含"水泵"或"pump"的执行器）
    const pumpDevices = devices.filter(d =>
      d.deviceType === 'actuator' && d.name && (d.name.includes('水泵') || d.name.toLowerCase().includes('pump'))
    )

    for (const device of devices) {
      // 空调设备（名称包含"空调"或"风扇"）
      if (device.name && device.deviceType === 'actuator' &&
          (device.name.includes('空调') || device.name.includes('风扇'))) {
        acDeviceId.value = device.id
      }

      // 照明设备（先尝试精确匹配，再尝试模糊匹配）
      for (const light of lights.value) {
        if (device.name && device.deviceType === 'actuator' &&
            (device.name === light.name || device.name.includes(light.name))) {
          light.deviceId = device.id
          lightDeviceMap.value[light.name] = device.id
        }
      }
    }

    // 水泵分配：先尝试精确匹配区域水泵名称，再按顺序分配剩余水泵
    for (const zone of irrigationZones.value) {
      const exactMatch = pumpDevices.find(d => d.name === zone.pumpName)
      if (exactMatch) {
        pumpDeviceIds.value[zone.id] = exactMatch.id
      }
    }
    // 对未匹配到的区域，使用任意可用水泵作为兜底
    if (pumpDevices.length > 0) {
      for (const zone of irrigationZones.value) {
        if (!pumpDeviceIds.value[zone.id]) {
          pumpDeviceIds.value[zone.id] = pumpDevices[0].id
        }
      }
    }

    console.log('设备映射完成:', {
      acDeviceId: acDeviceId.value,
      pumpDeviceIds: pumpDeviceIds.value,
      pumpDevices: pumpDevices.map(d => ({ id: d.id, name: d.name }))
    })
  } catch (error) {
    console.error('加载设备列表失败:', error)
  }
}

// 方法
// 空调控制
const toggleAC = async (status) => {
  if (status !== undefined) {
    acPower.value = status
  }
  
  if (!acDeviceId.value) {
    ElMessage.error('未找到空调设备，请先在设备管理中添加')
    return
  }

  try {
    await controlApi.sendControl({
      deviceId: acDeviceId.value,
      command: acPower.value ? 'on' : 'off',
      param: JSON.stringify({ mode: acMode.value, temperature: acTemperature.value, fanSpeed: acFanSpeed.value }),
      source: 'manual'
    })
    
    addControlHistory('智能空调', acPower.value ? '打开空调' : '关闭空调', '成功')
    ElMessage.success(`空调已${acPower.value ? '打开' : '关闭'}`)
  } catch (error) {
    console.error('控制空调失败:', error)
    ElMessage.error('控制失败')
  }
}

const changeACMode = async (mode) => {
  if (!acDeviceId.value) return
  try {
    await controlApi.sendControl({
      deviceId: acDeviceId.value,
      command: 'set_mode',
      param: mode,
      source: 'manual'
    })
    
    addControlHistory('智能空调', `设置为${getModeName(mode)}模式`, '成功')
  } catch (error) {
    console.error('设置空调模式失败:', error)
  }
}

const changeACTemperature = async (temp) => {
  if (!acDeviceId.value) return
  try {
    await controlApi.sendControl({
      deviceId: acDeviceId.value,
      command: 'set_temperature',
      param: String(temp),
      source: 'manual'
    })
    
    addControlHistory('智能空调', `设置温度为${temp}°C`, '成功')
  } catch (error) {
    console.error('设置空调温度失败:', error)
  }
}

const changeACFanSpeed = async (speed) => {
  if (!acDeviceId.value) return
  try {
    await controlApi.sendControl({
      deviceId: acDeviceId.value,
      command: 'set_fan_speed',
      param: speed,
      source: 'manual'
    })
    
    addControlHistory('智能空调', `设置为${getSpeedName(speed)}`, '成功')
  } catch (error) {
    console.error('设置空调风速失败:', error)
  }
}

// 灌溉控制
const startIrrigation = async () => {
  const zone = irrigationZones.value.find(z => z.id === selectedZone.value)
  const pumpId = pumpDeviceIds.value[selectedZone.value]
  
  if (!pumpId) {
    ElMessage.error('未找到该区域的水泵设备，请先在设备管理中添加')
    return
  }

  irrigationLoading.value = true
  
  try {
    await irrigationApi.startIrrigation({
      zoneId: selectedZone.value,
      zoneName: zone ? zone.name : '未知区域',
      deviceId: pumpId,
      duration: irrigationDuration.value * 60, // 转换为秒
      mode: 'manual'
    })
    
    addControlHistory('灌溉系统', `启动灌溉${irrigationDuration.value}分钟`, '成功')
    ElMessage.success('灌溉已启动')
    irrigationActive.value = true
  } catch (error) {
    console.error('启动灌溉失败:', error)
    ElMessage.error('启动灌溉失败')
  } finally {
    irrigationLoading.value = false
  }
}

const stopIrrigation = async () => {
  try {
    await irrigationApi.stopIrrigation(selectedZone.value)
    
    addControlHistory('灌溉系统', '停止灌溉', '成功')
    ElMessage.success('灌溉已停止')
    irrigationActive.value = false
  } catch (error) {
    console.error('停止灌溉失败:', error)
  }
}

// 照明控制
const toggleLight = async (lightId) => {
  const light = lights.value.find(l => l.id === lightId)
  if (!light) return
  
  if (!light.deviceId) {
    ElMessage.error(`未找到${light.name}设备`)
    light.status = !light.status
    return
  }

  try {
    await controlApi.sendControl({
      deviceId: light.deviceId,
      command: light.status ? 'on' : 'off',
      source: 'manual'
    })
    
    addControlHistory('照明系统', `${light.status ? '打开' : '关闭'}${light.name}`, '成功')
  } catch (error) {
    console.error('控制灯光失败:', error)
    // 如果失败，恢复状态
    light.status = !light.status
  }
}

const turnOnAllLights = async () => {
  try {
    for (const light of lights.value) {
      if (light.deviceId) {
        await controlApi.sendControl({
          deviceId: light.deviceId,
          command: 'on',
          source: 'manual'
        })
      }
    }
    
    lights.value.forEach(light => {
      light.status = true
    })
    
    addControlHistory('照明系统', '全部打开灯光', '成功')
    ElMessage.success('已打开所有灯光')
  } catch (error) {
    console.error('控制灯光失败:', error)
  }
}

const turnOffAllLights = async () => {
  try {
    for (const light of lights.value) {
      if (light.deviceId) {
        await controlApi.sendControl({
          deviceId: light.deviceId,
          command: 'off',
          source: 'manual'
        })
      }
    }
    
    lights.value.forEach(light => {
      light.status = false
    })
    
    addControlHistory('照明系统', '全部关闭灯光', '成功')
    ElMessage.success('已关闭所有灯光')
  } catch (error) {
    console.error('控制灯光失败:', error)
  }
}

// 控制历史
const loadControlHistory = async () => {
  historyLoading.value = true
  try {
    const res = await controlApi.getControlLogs()
    controlHistory.value = res.data || []
  } catch (error) {
    console.error('加载控制历史失败:', error)
    // 使用模拟数据
    controlHistory.value = [
      { device: '智能空调', action: '打开', time: '2024-01-15 10:30:00', result: '成功', user: '管理员' },
      { device: '智能空调', action: '关闭', time: '2024-01-15 09:15:00', result: '成功', user: '管理员' },
      { device: '灌溉系统', action: '启动灌溉10分钟', time: '2024-01-15 08:45:00', result: '成功', user: '管理员' },
      { device: '照明系统', action: '打开客厅主灯', time: '2024-01-15 08:30:00', result: '成功', user: '管理员' },
      { device: '照明系统', action: '关闭厨房灯', time: '2024-01-15 08:20:00', result: '失败', user: '管理员' },
      { device: '智能空调', action: '设置温度为24°C', time: '2024-01-15 08:00:00', result: '成功', user: '用户' }
    ]
  } finally {
    historyLoading.value = false
  }
}

const clearControlHistory = async () => {
  try {
    await ElMessageBox.confirm('确定要清空控制历史记录吗？', '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    
    controlHistory.value = []
    ElMessage.success('已清空控制历史记录')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清空控制历史失败:', error)
    }
  }
}

// 辅助方法
const getModeName = (mode) => {
  const modeMap = {
    'cool': '制冷',
    'heat': '制热',
    'auto': '自动',
    'fan': '送风'
  }
  return modeMap[mode] || mode
}

const getSpeedName = (speed) => {
  const speedMap = {
    'low': '低速',
    'medium': '中速',
    'high': '高速',
    'auto': '自动'
  }
  return speedMap[speed] || speed
}

const addControlHistory = (device, action, result) => {
  const now = new Date()
  const time = now.toLocaleString('zh-CN')
  
  controlHistory.value.unshift({
    device,
    action,
    time,
    result,
    user: '管理员'
  })
  
  // 限制最多保留20条记录
  if (controlHistory.value.length > 20) {
    controlHistory.value = controlHistory.value.slice(0, 20)
  }
}

onMounted(() => {
  loadDevices()
  loadControlHistory()
})
</script>

<style scoped>
/* 样式保持不变，与之前提供的样式相同 */
.control-panel-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 30px;
  padding: 20px;
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.page-header h2 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 24px;
  font-weight: 600;
}

.page-header p {
  margin: 0;
  color: #666;
  font-size: 16px;
}

.control-section {
  margin-bottom: 20px;
  border: none;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.section-header .el-icon {
  font-size: 20px;
  color: #409EFF;
}

.control-group {
  display: flex;
  align-items: center;
  margin: 20px 0;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.control-label {
  width: 100px;
  font-weight: 500;
  color: #333;
  font-size: 15px;
}

.temp-display {
  font-size: 20px;
  font-weight: bold;
  color: #409EFF;
  min-width: 60px;
  text-align: center;
}

.humidity-display {
  display: flex;
  align-items: center;
  gap: 10px;
}

.humidity-value {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  min-width: 50px;
}

.control-buttons {
  display: flex;
  gap: 15px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.lights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 15px;
  margin: 20px 0;
}

.light-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  transition: all 0.3s;
}

.light-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.light-item.light-on {
  background-color: #f0f9ff;
  border-color: #a0cfff;
}

.light-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border-radius: 10px;
  background-color: #e6f7ff;
  color: #409EFF;
  font-size: 24px;
}

.light-item.light-on .light-icon {
  background-color: #409EFF;
  color: white;
}

.light-info {
  flex: 1;
}

.light-name {
  font-weight: 500;
  color: #333;
  font-size: 15px;
  margin-bottom: 5px;
}

.light-location {
  font-size: 12px;
  color: #999;
}

.history-controls {
  display: flex;
  justify-content: flex-end;
  gap: 20px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

@media (max-width: 768px) {
  .control-group {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .control-label {
    width: 100%;
    margin-bottom: 10px;
  }
  
  .temp-display {
    margin-top: 10px;
  }
  
  .lights-grid {
    grid-template-columns: 1fr;
  }
}
</style>