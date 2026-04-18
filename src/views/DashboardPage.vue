<template>
  <div class="dashboard">
    <h1>乡村颐养家居系统</h1>
    
    <div class="welcome-message">
      <h2>欢迎使用智能家居管理系统</h2>
      <p>这是一个用于管理乡村颐养家居的智能系统</p>
    </div>
    
    <div class="feature-cards">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" v-for="feature in features" :key="feature.id">
          <el-card class="feature-card" shadow="hover">
            <div class="card-content">
              <el-icon :size="40" :color="feature.color">
                <component :is="feature.icon" />
              </el-icon>
              <h3>{{ feature.title }}</h3>
              <p>{{ feature.description }}</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <div class="quick-access">
      <h3>快速访问</h3>
      <div class="access-buttons">
        <el-button 
          v-for="item in quickAccess" 
          :key="item.name"
          :type="item.type"
          :icon="item.icon"
          @click="goToPage(item.path)"
        >
          {{ item.name }}
        </el-button>
      </div>
    </div>
    
    <div class="stats-section">
      <h3>系统概览</h3>
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" v-for="stat in stats" :key="stat.title">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <el-icon :size="30" :color="stat.color">
                <component :is="stat.icon" />
              </el-icon>
              <div class="stat-info">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-title">{{ stat.title }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { 
  // eslint-disable-next-line no-unused-vars
  HomeFilled, 
  Cpu, 
  DataLine, 
  Setting, 
  MagicStick,
  Sunny,
  Cloudy
} from '@element-plus/icons-vue'

const router = useRouter()

const features = ref([
  { id: 1, title: '设备管理', description: '管理所有智能设备', icon: Cpu, color: '#409EFF' },
  { id: 2, title: '数据监控', description: '查看传感器数据', icon: DataLine, color: '#67C23A' },
  { id: 3, title: '智能控制', description: '远程控制设备', icon: Setting, color: '#E6A23C' },
  { id: 4, title: '系统设置', description: '配置系统参数', icon: Setting, color: '#909399' }
])

const quickAccess = ref([
  { name: '查看设备', type: 'primary', icon: Cpu, path: '/devices' },
  { name: '监控数据', type: 'success', icon: DataLine, path: '/sensor' },
  { name: '智能控制', type: 'warning', icon: Setting, path: '/control' },
  { name: '自动化', type: 'info', icon: MagicStick, path: '/automation' },
  { name: '系统设置', type: 'danger', icon: Setting, path: '/system' }
])

const stats = ref([
  { title: '在线设备', value: '8', icon: Cpu, color: '#409EFF' },
  { title: '温度', value: '25.5°C', icon: Sunny, color: '#E6A23C' },
  { title: '湿度', value: '45%', icon: Cloudy, color: '#909399' },
  { title: '状态', value: '正常', icon: DataLine, color: '#67C23A' }
])

import { isNavigationFailure } from 'vue-router'

const goToPage = (path) => {
  router.push(path).catch((err) => {
    // 忽略重复导航导致的错误（例如用户点击相同的路径多次）
    if (!isNavigationFailure(err)) {
      console.error(err)
    }
  })
}
</script>

<style scoped>
.dashboard {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-message {
  text-align: center;
  margin: 30px 0 50px 0;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  color: white;
}

.welcome-message h2 {
  margin: 0 0 10px 0;
  font-size: 28px;
}

.welcome-message p {
  margin: 0;
  font-size: 16px;
  opacity: 0.9;
}

.feature-cards {
  margin: 40px 0;
}

.feature-card {
  height: 200px;
  transition: transform 0.3s;
  cursor: pointer;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.card-content {
  text-align: center;
  padding: 20px 0;
}

.card-content h3 {
  margin: 15px 0 10px 0;
  color: #333;
  font-size: 18px;
}

.card-content p {
  margin: 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.quick-access {
  margin: 40px 0;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 10px;
}

.quick-access h3 {
  margin: 0 0 20px 0;
  text-align: center;
  color: #333;
}

.access-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  justify-content: center;
}

.stats-section {
  margin-top: 40px;
}

.stats-section h3 {
  margin: 0 0 20px 0;
  text-align: center;
  color: #333;
}

.stat-card {
  height: 120px;
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
  height: 100%;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-title {
  font-size: 14px;
  color: #666;
}
</style>