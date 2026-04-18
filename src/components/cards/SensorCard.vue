<template>
  <el-card class="sensor-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="card-title">
          <el-icon :class="iconClass">
            <component :is="icon" />
          </el-icon>
          <span>{{ title }}</span>
        </div>
        <el-tag :type="statusType" size="small">{{ status }}</el-tag>
      </div>
    </template>
    
    <div class="card-content">
      <div class="value-display">
        <span class="value">{{ value }}</span>
        <span class="unit">{{ unit }}</span>
      </div>
      
      <div v-if="trend" class="trend-info">
        <div class="trend-icon" :class="trendDirection">
          <el-icon v-if="trendDirection === 'up'"><Top /></el-icon>
          <el-icon v-else-if="trendDirection === 'down'"><Bottom /></el-icon>
          <el-icon v-else><Right /></el-icon>
        </div>
        <span class="trend-value">{{ trend }}</span>
        <span class="trend-label">{{ trendLabel }}</span>
      </div>
      
      <div class="card-footer">
        <div class="time" v-if="time">更新: {{ time }}</div>
        <div class="location" v-if="location">{{ location }}</div>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
// eslint-disable-next-line no-unused-vars
import { Top, Bottom, Right, Sunny, Cloudy, Water, Cpu, Warning } from '@element-plus/icons-vue'

const props = defineProps({
  title: {
    type: String,
    default: '传感器'
  },
  value: {
    type: [Number, String],
    default: 0
  },
  unit: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'Cpu'
  },
  status: {
    type: String,
    default: '正常'
  },
  time: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: ''
  },
  trend: {
    type: [Number, String],
    default: null
  },
  trendLabel: {
    type: String,
    default: '较上次'
  }
})

// 计算属性
const statusType = computed(() => {
  const status = props.status.toLowerCase()
  if (status.includes('正常') || status.includes('在线') || status.includes('成功')) {
    return 'success'
  }
  if (status.includes('警告') || status.includes('注意')) {
    return 'warning'
  }
  if (status.includes('危险') || status.includes('离线') || status.includes('失败')) {
    return 'danger'
  }
  return 'info'
})

const iconClass = computed(() => {
  const iconMap = {
    'Sunny': 'temperature',
    'Cloudy': 'humidity',
    'Water': 'soil',
    'Cpu': 'device',
    'Warning': 'warning'
  }
  return iconMap[props.icon] || 'default'
})

const trendDirection = computed(() => {
  if (typeof props.trend === 'number') {
    if (props.trend > 0) return 'up'
    if (props.trend < 0) return 'down'
    return 'stable'
  }
  if (typeof props.trend === 'string') {
    if (props.trend.includes('↑') || props.trend.includes('+')) return 'up'
    if (props.trend.includes('↓') || props.trend.includes('-')) return 'down'
    return 'stable'
  }
  return 'stable'
})

// 格式化趋势值
// eslint-disable-next-line no-unused-vars
const formattedTrend = computed(() => {
  if (typeof props.trend === 'number') {
    return props.trend > 0 ? `+${props.trend}` : props.trend
  }
  return props.trend
})
</script>

<style scoped>
.sensor-card {
  height: 100%;
  transition: all 0.3s;
}

.sensor-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  font-size: 16px;
}

.card-title .el-icon {
  font-size: 20px;
}

.card-title .temperature {
  color: #e74c3c;
}

.card-title .humidity {
  color: #3498db;
}

.card-title .soil {
  color: #8e44ad;
}

.card-title .device {
  color: #2ecc71;
}

.card-title .warning {
  color: #f39c12;
}

.card-content {
  padding: 20px 0;
}

.value-display {
  text-align: center;
  margin-bottom: 20px;
}

.value {
  font-size: 36px;
  font-weight: bold;
  color: #333;
  margin-right: 4px;
}

.unit {
  font-size: 18px;
  color: #666;
}

.trend-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.trend-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: #fff;
}

.trend-icon.up {
  color: #e74c3c;
  background-color: #ffeaea;
}

.trend-icon.down {
  color: #3498db;
  background-color: #e6f3ff;
}

.trend-icon.stable {
  color: #2ecc71;
  background-color: #e6f9ef;
}

.trend-value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.trend-label {
  font-size: 12px;
  color: #999;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #999;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}

.time, .location {
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>