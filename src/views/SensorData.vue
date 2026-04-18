<template>
  <div class="sensor-data">
    <h2>传感器数据</h2>
    
    <div class="time-selector">
      <el-select v-model="timeRange" placeholder="选择时间范围" @change="loadSensorData">
        <el-option label="最近1小时" :value="1" />
        <el-option label="最近6小时" :value="6" />
        <el-option label="最近24小时" :value="24" />
        <el-option label="最近7天" :value="168" />
      </el-select>
    </div>
    
    <!-- 图表区域 -->
    <div class="chart-area">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card class="chart-card" shadow="hover">
            <template #header>
              <h3>温度变化趋势</h3>
            </template>
            <div class="chart-container" ref="tempChartRef"></div>
          </el-card>
        </el-col>
        
        <el-col :span="12">
          <el-card class="chart-card" shadow="hover">
            <template #header>
              <h3>湿度变化趋势</h3>
            </template>
            <div class="chart-container" ref="humidityChartRef"></div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card class="chart-card" shadow="hover">
            <template #header>
              <h3>土壤湿度变化</h3>
            </template>
            <div class="chart-container" ref="soilChartRef"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { sensorApi } from '@/api'

// 响应式数据
const timeRange = ref(24)
const tempChartRef = ref(null)
const humidityChartRef = ref(null)
const soilChartRef = ref(null)

let tempChart = null
let humidityChart = null
let soilChart = null

// 加载传感器数据
const loadSensorData = async () => {
  try {
    // 加载温度数据
    const tempRes = await sensorApi.getSensorData('temperature', timeRange.value)
    const humidityRes = await sensorApi.getSensorData('humidity', timeRange.value)
    const soilRes = await sensorApi.getSensorData('soil', timeRange.value)
    
    updateCharts(tempRes.data, humidityRes.data, soilRes.data)
  } catch (error) {
    console.error('加载传感器数据失败:', error)
    // 使用模拟数据
    const mockData = generateMockData()
    updateCharts(mockData.temperature, mockData.humidity, mockData.soil)
  }
}

// 生成模拟数据
const generateMockData = () => {
  const hours = timeRange.value
  const data = {
    temperature: [],
    humidity: [],
    soil: []
  }
  
  const now = new Date()
  for (let i = hours; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000)
    const timeStr = time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    
    // 温度模拟数据
    const tempValue = 20 + Math.sin(i / 3) * 5 + Math.random() * 2
    data.temperature.push({
      time: timeStr,
      value: parseFloat(tempValue.toFixed(1))
    })
    
    // 湿度模拟数据
    const humidityValue = 40 + Math.cos(i / 2) * 10 + Math.random() * 5
    data.humidity.push({
      time: timeStr,
      value: parseFloat(humidityValue.toFixed(1))
    })
    
    // 土壤湿度模拟数据
    const soilValue = 30 + Math.sin(i / 5) * 15 + Math.random() * 3
    data.soil.push({
      time: timeStr,
      value: parseFloat(soilValue.toFixed(1))
    })
  }
  
  return data
}

// 更新图表
const updateCharts = (tempData, humidityData, soilData) => {
  if (tempChart && tempData) {
    tempChart.setOption({
      xAxis: {
        data: tempData.map(item => item.time)
      },
      series: [{
        data: tempData.map(item => item.value)
      }]
    })
  }
  
  if (humidityChart && humidityData) {
    humidityChart.setOption({
      xAxis: {
        data: humidityData.map(item => item.time)
      },
      series: [{
        data: humidityData.map(item => item.value)
      }]
    })
  }
  
  if (soilChart && soilData) {
    soilChart.setOption({
      xAxis: {
        data: soilData.map(item => item.time)
      },
      series: [{
        data: soilData.map(item => item.value)
      }]
    })
  }
}

// 初始化图表
const initCharts = () => {
  if (tempChartRef.value) {
    tempChart = echarts.init(tempChartRef.value)
    tempChart.setOption({
      tooltip: {
        trigger: 'axis',
        formatter: '{b}<br/>{a}: {c}°C'
      },
      xAxis: {
        type: 'category',
        data: []
      },
      yAxis: {
        type: 'value',
        name: '温度(°C)'
      },
      series: [{
        name: '温度',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: {
          color: '#e74c3c'
        }
      }]
    })
  }
  
  if (humidityChartRef.value) {
    humidityChart = echarts.init(humidityChartRef.value)
    humidityChart.setOption({
      tooltip: {
        trigger: 'axis',
        formatter: '{b}<br/>{a}: {c}%'
      },
      xAxis: {
        type: 'category',
        data: []
      },
      yAxis: {
        type: 'value',
        name: '湿度(%)'
      },
      series: [{
        name: '湿度',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: {
          color: '#3498db'
        }
      }]
    })
  }
  
  if (soilChartRef.value) {
    soilChart = echarts.init(soilChartRef.value)
    soilChart.setOption({
      tooltip: {
        trigger: 'axis',
        formatter: '{b}<br/>{a}: {c}%'
      },
      xAxis: {
        type: 'category',
        data: []
      },
      yAxis: {
        type: 'value',
        name: '土壤湿度(%)',
        min: 0,
        max: 100
      },
      series: [{
        name: '土壤湿度',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: {
          color: '#8e44ad'
        }
      }]
    })
  }
}

// 处理窗口大小变化
const handleResize = () => {
  if (tempChart) tempChart.resize()
  if (humidityChart) humidityChart.resize()
  if (soilChart) soilChart.resize()
}

onMounted(() => {
  initCharts()
  loadSensorData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (tempChart) tempChart.dispose()
  if (humidityChart) humidityChart.dispose()
  if (soilChart) soilChart.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.sensor-data {
  padding: 20px;
}

.time-selector {
  margin: 20px 0;
  width: 200px;
}

.chart-card {
  margin-bottom: 20px;
  height: 400px;
}

.chart-container {
  width: 100%;
  height: 300px;
}
</style>