<template>
  <div class="main-layout">
    <!-- 顶部导航栏 -->
    <div class="header">
      <!-- 左侧：Logo和菜单切换 -->
      <div class="header-left">
        <div class="logo" @click="toggleSidebar">
          <el-icon><House /></el-icon>
          <span>乡村颐养家居系统</span>
        </div>
        
        <!-- 面包屑导航 -->
        <el-breadcrumb separator="/">
          <el-breadcrumb-item
            v-for="item in breadcrumbs"
            :key="item.path"
            :to="item.path"
          >
            {{ item.meta?.title }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      
      <!-- 右侧：用户信息和退出按钮 -->
      <div class="header-right">
        <!-- 消息通知图标 -->
        <el-badge :value="3" class="notification-badge">
          <el-icon :size="20"><Bell /></el-icon>
        </el-badge>
        
        <!-- 明显的退出登录按钮 -->
        <el-button 
          type="danger" 
          @click="logout" 
          :icon="SwitchButton"
          size="small"
          plain
          class="logout-btn"
        >
          退出登录
        </el-button>
        
        <!-- 用户信息显示 -->
        <div class="user-info" @click="showUserDropdown = !showUserDropdown">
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
          
          <!-- 用户下拉菜单 -->
          <div v-if="showUserDropdown" class="user-dropdown">
            <div class="dropdown-item" @click="goToProfile">
              <el-icon><User /></el-icon>
              <span>个人中心</span>
            </div>
            <div class="dropdown-item" @click="goToSettings">
              <el-icon><Setting /></el-icon>
              <span>账户设置</span>
            </div>
            <div class="dropdown-divider"></div>
            <div class="dropdown-item logout-item" @click="logout">
              <el-icon><SwitchButton /></el-icon>
              <span>退出登录</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 侧边栏菜单 -->
    <div class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <el-menu
        :default-active="activeMenu"
        :collapse="sidebarCollapsed"
        router
        class="sidebar-menu"
      >
        <el-menu-item index="/dashboard">
          <el-icon><House /></el-icon>
          <template #title>仪表盘</template>
        </el-menu-item>
        <el-menu-item index="/devices">
          <el-icon><Cpu /></el-icon>
          <template #title>设备管理</template>
        </el-menu-item>
        <el-menu-item index="/sensor">
          <el-icon><DataLine /></el-icon>
          <template #title>传感器数据</template>
        </el-menu-item>
        <el-menu-item index="/control">
          <el-icon><Setting /></el-icon>
          <template #title>控制面板</template>
        </el-menu-item>
        <el-menu-item index="/irrigation">
          <el-icon><Water /></el-icon>
          <template #title>灌溉管理</template>
        </el-menu-item>
        <el-menu-item index="/automation">
          <el-icon><MagicStick /></el-icon>
          <template #title>自动化规则</template>
        </el-menu-item>
        <el-menu-item index="/system">
          <el-icon><Setting /></el-icon>
          <template #title>系统设置</template>
        </el-menu-item>
      </el-menu>
    </div>
    
    <!-- 主内容区域 -->
    <div class="main-content" :class="{ collapsed: sidebarCollapsed }">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  House, Cpu, DataLine, Setting, 
  MagicStick, Bell, User, SwitchButton, 
  ArrowDown, Water
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

// 响应式数据
const sidebarCollapsed = ref(false)
const showUserDropdown = ref(false)
const userAvatar = ref('https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png')
const username = ref('管理员')
const userRole = ref('admin')

// 计算属性
const activeMenu = computed(() => route.path)

const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta?.title)
  return matched
})

const roleText = computed(() => {
  return userRole.value === 'admin' ? '管理员' : '用户'
})

// 方法
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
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

// 用户相关操作
const goToProfile = () => {
  console.log('跳转到个人中心')
  showUserDropdown.value = false
  // 这里可以添加跳转到个人中心的逻辑
  // router.push('/profile')
}

const goToSettings = () => {
  console.log('跳转到账户设置')
  showUserDropdown.value = false
  router.push('/system')
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event) => {
  const userInfoElement = document.querySelector('.user-info')
  if (userInfoElement && !userInfoElement.contains(event.target)) {
    showUserDropdown.value = false
  }
}

// 生命周期钩子
onMounted(() => {
  loadUserInfo()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.main-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f7fa;
}

/* 顶部导航栏样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  position: relative;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
  color: #409EFF;
  cursor: pointer;
  user-select: none;
  padding: 8px 12px;
  border-radius: 6px;
  transition: background-color 0.3s;
}

.logo:hover {
  background-color: #f0f7ff;
}

.logo .el-icon {
  font-size: 22px;
}

/* 右侧导航栏样式 */
.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notification-badge {
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: background-color 0.3s;
}

.notification-badge:hover {
  background-color: #f5f7fa;
}

.logout-btn {
  margin-right: 10px;
  border-radius: 6px;
  transition: all 0.3s;
}

.logout-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(245, 108, 108, 0.3);
}

/* 用户信息区域样式 */
.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s;
  position: relative;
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

/* 用户下拉菜单样式 */
.user-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 180px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 2000;
  padding: 8px 0;
  border: 1px solid #ebeef5;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 14px;
  color: #333;
}

.dropdown-item:hover {
  background-color: #f5f7fa;
}

.dropdown-item .el-icon {
  font-size: 16px;
  color: #666;
}

.dropdown-divider {
  height: 1px;
  background-color: #ebeef5;
  margin: 6px 0;
}

.logout-item {
  color: #f56c6c;
}

.logout-item .el-icon {
  color: #f56c6c;
}

/* 侧边栏样式 */
.sidebar {
  position: fixed;
  top: 60px;
  left: 0;
  bottom: 0;
  width: 220px;
  background-color: #fff;
  border-right: 1px solid #e6e6e6;
  transition: transform 0.3s;
  z-index: 999;
  overflow-y: auto;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
}

.sidebar.collapsed {
  transform: translateX(-220px);
}

.sidebar-menu {
  border: none;
  height: 100%;
  padding: 10px 0;
}

.sidebar-menu .el-menu-item {
  margin: 4px 8px;
  border-radius: 6px;
  transition: background-color 0.3s;
}

.sidebar-menu .el-menu-item:hover {
  background-color: #f0f7ff;
}

.sidebar-menu .el-menu-item.is-active {
  background-color: #e6f4ff;
  color: #409EFF;
  font-weight: 500;
}

/* 主内容区域样式 */
.main-content {
  flex: 1;
  margin-top: 60px;
  margin-left: 220px;
  padding: 20px;
  overflow-y: auto;
  transition: margin-left 0.3s;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.main-content.collapsed {
  margin-left: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header {
    padding: 0 10px;
  }
  
  .header-left {
    gap: 10px;
  }
  
  .logo span {
    font-size: 16px;
  }
  
  .user-details {
    display: none;
  }
  
  .logout-btn span {
    display: none;
  }
  
  .sidebar {
    width: 200px;
  }
  
  .sidebar.collapsed {
    transform: translateX(-200px);
  }
  
  .main-content {
    margin-left: 200px;
  }
}
</style>