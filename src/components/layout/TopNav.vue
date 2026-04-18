<template>
  <div class="top-nav" :class="{ 'has-back': showBack }">
    <!-- 左侧：返回按钮和页面标题 -->
    <div class="nav-left">
      <el-button
        v-if="showBack"
        @click="goBack"
        :icon="ArrowLeft"
        type="text"
        class="back-button"
        size="large"
      >
        返回
      </el-button>
      <div class="page-info">
        <h2 class="page-title">{{ title }}</h2>
        <p v-if="subtitle" class="page-subtitle">{{ subtitle }}</p>
      </div>
    </div>
    
    <!-- 右侧：系统时间和用户操作 -->
    <div class="nav-right">
      <!-- 系统时间 -->
      <div class="system-time">
        <el-icon><Clock /></el-icon>
        <span>{{ currentTime }}</span>
      </div>
      
      <!-- 用户信息和退出登录 -->
      <div class="user-section">
        <el-dropdown @command="handleCommand">
          <div class="user-info">
            <el-avatar 
              :size="36" 
              :src="userAvatar" 
              class="user-avatar"
            />
            <div class="user-details">
              <div class="user-name">{{ username }}</div>
              <div class="user-role">{{ roleText }}</div>
            </div>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="settings">
                <el-icon><Setting /></el-icon>
                账户设置
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowLeft, Clock, Setting, 
  SwitchButton, ArrowDown 
} from '@element-plus/icons-vue'

// eslint-disable-next-line no-unused-vars
const props = defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  showBack: {
    type: Boolean,
    default: true
  }
})

const router = useRouter()
// eslint-disable-next-line no-unused-vars
const route = useRoute()

// 响应式数据
const currentTime = ref('')
const userAvatar = ref('https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png')
const username = ref('管理员')
const userRole = ref('admin')

// 计算属性
const roleText = computed(() => {
  return userRole.value === 'admin' ? '管理员' : '用户'
})

// 方法
// 更新时间
const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit', 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    hour12: false
  })
}

// 返回上一级
const goBack = () => {
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/dashboard')
  }
}

// 加载用户信息
const loadUserInfo = () => {
  const userInfoStr = localStorage.getItem('userInfo')
  if (userInfoStr) {
    try {
      const userInfo = JSON.parse(userInfoStr)
      username.value = userInfo.username || '管理员'
      userRole.value = userInfo.role || 'admin'
    } catch (error) {
      console.error('解析用户信息失败:', error)
    }
  }
}

// 用户命令处理
const handleCommand = (command) => {
  switch (command) {
    case 'logout':
      logout()
      break
    case 'settings':
      router.push('/system')
      break
  }
}

// 退出登录
const logout = async () => {
  try {
    const confirm = await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        center: true
      }
    )
    
    if (confirm) {
      // 清除本地存储
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      
      // 显示消息
      ElMessage.success('已退出登录')
      
      // 跳转到登录页
      setTimeout(() => {
        router.push('/login')
      }, 500)
    }
  // eslint-disable-next-line no-unused-vars
  } catch (error) {
    // 用户取消退出
    console.log('用户取消退出登录')
  }
}

// 生命周期钩子
onMounted(() => {
  // 初始化时间
  updateTime()
  // 每秒更新时间
  const timeInterval = setInterval(updateTime, 1000)
  
  // 加载用户信息
  loadUserInfo()
  
  // 清理定时器
  onUnmounted(() => {
    clearInterval(timeInterval)
  })
})
</script>

<style scoped>
.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  margin: -20px -20px 20px -20px; /* 抵消页面padding */
}

.top-nav.has-back {
  padding-left: 10px;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.back-button {
  padding: 8px 12px;
  font-size: 16px;
  color: #666;
  transition: all 0.3s;
}

.back-button:hover {
  color: #409EFF;
  background-color: #f0f7ff;
  border-radius: 4px;
}

.page-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.page-title {
  margin: 0;
  color: #333;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.2;
}

.page-subtitle {
  margin: 5px 0 0 0;
  color: #666;
  font-size: 14px;
  line-height: 1.2;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 30px;
}

.system-time {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
  background-color: #f5f7fa;
  padding: 6px 12px;
  border-radius: 6px;
}

.system-time .el-icon {
  color: #409EFF;
}

/* 用户信息区域 */
.user-section {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
}

.user-info:hover {
  background-color: #e9ecef;
}

.user-avatar {
  border: 2px solid #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.user-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 60px;
}

.user-name {
  font-weight: 600;
  color: #333;
  font-size: 14px;
  line-height: 1.2;
}

.user-role {
  font-size: 12px;
  color: #666;
  line-height: 1.2;
  background-color: #e6f4ff;
  padding: 2px 6px;
  border-radius: 10px;
  margin-top: 2px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .top-nav {
    padding: 0 10px;
    height: 50px;
  }
  
  .back-button span {
    display: none;
  }
  
  .page-title {
    font-size: 18px;
  }
  
  .page-subtitle {
    display: none;
  }
  
  .system-time span {
    display: none;
  }
  
  .system-time .el-icon {
    font-size: 18px;
  }
  
  .user-details {
    display: none;
  }
}
</style>