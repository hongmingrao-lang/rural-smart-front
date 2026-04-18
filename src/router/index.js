import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'

// 路由配置
const routes = [
  {
    path: '/',
    redirect: '/login',
    meta: { title: '首页' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { 
      title: '登录',
      requiresAuth: false
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: {
      title: '注册',
      requiresAuth: false
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/DashboardPage.vue'),
    meta: { 
      title: '仪表盘',
      requiresAuth: true
    }
  },
  {
    path: '/devices',
    name: 'Devices',
    component: () => import('../views/DeviceList.vue'),
    meta: { 
      title: '设备管理',
      requiresAuth: true
    }
  },
  {
    path: '/sensor',
    name: 'SensorData',
    component: () => import('../views/SensorData.vue'),
    meta: { 
      title: '传感器数据',
      requiresAuth: true
    }
  },
  {
    path: '/control',
    name: 'ControlPanel',
    component: () => import('../views/ControlPanel.vue'),
    meta: { 
      title: '控制面板',
      requiresAuth: true
    }
  },
  {
    path: '/irrigation',
    name: 'Irrigation',
    component: () => import('../views/Irrigation.vue'),
    meta: { 
      title: '灌溉管理',
      requiresAuth: true
    }
  },
  {
    path: '/automation',
    name: 'Automation',
    component: () => import('../views/Automation.vue'),
    meta: { 
      title: '自动化规则',
      requiresAuth: true
    }
  },
  {
    path: '/system',
    name: 'System',
    component: () => import('../views/System.vue'),
    meta: { 
      title: '系统设置',
      requiresAuth: true
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue'),
    meta: { 
      title: '页面不存在',
      requiresAuth: false
    }
  }
]

// 创建路由器
const router = createRouter({
  // 使用 Vite 的 BASE_URL（用于部署到子路径时确保路由正常工作）
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// 简单的路由守卫
router.beforeEach((to, from, next) => {
  console.log(`路由守卫: 从 ${from.path} 到 ${to.path}`)
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 乡村颐养家居系统`
  }
  
  // 检查是否前往登录/注册页
  if (to.path === '/login' || to.path === '/register') {
    // 如果已经登录，跳转到首页
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      next('/dashboard')
      return
    }
  }
  
  // 检查需要认证的路由
  if (to.meta.requiresAuth) {
    const userInfo = localStorage.getItem('userInfo')
    
    if (!userInfo) {
      // 保存当前路径，登录后可以跳转回来
      const redirect = encodeURIComponent(to.fullPath)
      next(`/login?redirect=${redirect}`)
      return
    }
  }
  
  // 放行
  next()
})

export default router