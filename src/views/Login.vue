<!-- eslint-disable vue/multi-word-component-names -->
<!-- src/views/Login.vue -->
<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <div class="login-bg">
      <div class="bg-particle"></div>
      <div class="bg-particle"></div>
      <div class="bg-particle"></div>
    </div>
    
    <!-- 登录框 -->
    <div class="login-box">
      <!-- 左侧品牌介绍 -->
      <div class="brand-section">
        <div class="brand-logo">
          <el-icon :size="60" color="#fff"><HomeFilled /></el-icon>
        </div>
        <h1 class="brand-title">乡村颐养家居系统</h1>
        <p class="brand-subtitle">智能家居 · 智慧农业 · 一体化管理</p>
        <div class="features">
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>实时监控</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>智能控制</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>自动灌溉</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>数据分析</span>
          </div>
        </div>
      </div>
      
      <!-- 右侧登录表单 -->
      <div class="form-section">
        <div class="form-header">
          <h2>欢迎回来</h2>
          <p>请登录您的账户</p>
        </div>
        
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          @submit.prevent="handleLogin"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="用户名"
              size="large"
              :prefix-icon="User"
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <el-icon class="input-icon"><User /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="密码"
              size="large"
              :prefix-icon="Lock"
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <el-icon class="input-icon"><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item class="remember-forgot">
            <div class="remember-me">
              <el-checkbox v-model="loginForm.remember">记住我</el-checkbox>
            </div>
          </el-form-item>
          
          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              @click="handleLogin"
              class="login-button"
              native-type="submit"
            >
              {{ loading ? '登录中...' : '登录' }}
            </el-button>
          </el-form-item>
          
          <!-- 演示账号提示 -->
          <div class="demo-accounts">
            <p class="demo-title">演示账号:</p>
            <div class="account-list">
              <div class="account-item">
                <span class="account-label">管理员:</span>
                <span class="account-value">admin / admin123</span>
              </div>
              <div class="account-item">
                <span class="account-label">普通用户:</span>
                <span class="account-value">user / user123</span>
              </div>
            </div>
            <div class="account-register">
              <span>还没有账号？</span>
              <router-link to="/register">立即注册</router-link>
            </div>
          </div>
        </el-form>
        
        <div class="form-footer">
          <p>© 2026 乡村颐养家居系统. 版权所有</p>
        </div>
      </div>
    </div>
    
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import { 
  User, 
  Lock, 
  HomeFilled, 
  Check
} from '@element-plus/icons-vue'
import { authApi } from '@/api'

// 路由相关
const router = useRouter()
const route = useRoute()

// 表单引用
const loginFormRef = ref()

// 状态
const loading = ref(false)

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
  remember: false
})

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3到20个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符', trigger: 'blur' }
  ]
}

// 保存用户信息到本地存储
const saveUserInfo = (userData) => {
  const userInfo = {
    id: userData.id,
    username: userData.username,
    role: userData.role,
    loginTime: new Date().toISOString(),
    permissions: userData.role === 'admin' 
      ? ['dashboard', 'devices', 'sensor', 'control', 'irrigation', 'automation', 'system'] 
      : ['dashboard', 'devices', 'sensor', 'control']
  }
  
  localStorage.setItem('userInfo', JSON.stringify(userInfo))
  return userInfo
}

// 保存记住的密码
const saveRememberedCredentials = () => {
  if (loginForm.remember) {
    const credentials = {
      username: loginForm.username,
      password: loginForm.password
    }
    localStorage.setItem('remember_credentials', JSON.stringify(credentials))
  } else {
    localStorage.removeItem('remember_credentials')
  }
}

// 加载记住的密码
const loadRememberedCredentials = () => {
  try {
    const saved = localStorage.getItem('remember_credentials')
    if (saved) {
      const credentials = JSON.parse(saved)
      loginForm.username = credentials.username || ''
      loginForm.password = credentials.password || ''
      loginForm.remember = true
    }
  } catch (error) {
    console.error('加载记住的密码失败:', error)
  }
}

// 处理登录
const handleLogin = async () => {
  // 验证表单
  if (!loginFormRef.value) {
    return
  }
  
  try {
    const valid = await loginFormRef.value.validate()
    if (!valid) {
      return
    }
  } catch (error) {
    return
  }
  
  // 显示加载状态
  loading.value = true
  
  try {
    // 调用后端登录API
    const res = await authApi.login({
      username: loginForm.username,
      password: loginForm.password
    })
    
    const userData = res.data
    
    // 保存用户信息
    const userInfo = saveUserInfo(userData)
    
    // 保存记住的密码
    saveRememberedCredentials()
    
    // 显示成功通知
    ElNotification({
      title: '登录成功',
      message: `欢迎回来，${userData.username}！`,
      type: 'success',
      duration: 1500
    })
    
    // 等待一下，让通知显示
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 获取重定向路径
    const redirect = route.query.redirect || '/dashboard'
    
    // 使用路由跳转
    try {
      await router.push(redirect)
    } catch (routerError) {
      window.location.href = redirect
    }
  } catch (error) {
    // 显示错误信息
    ElMessage({
      message: error.message || '登录失败，请检查用户名和密码',
      type: 'error',
      duration: 3000,
      showClose: true
    })
    
    // 自动清除密码
    loginForm.password = ''
  } finally {
    loading.value = false
  }
}

// 页面加载时恢复记住的密码
onMounted(() => {
  loadRememberedCredentials()
  
  // 检查是否已登录
  const userInfo = localStorage.getItem('userInfo')
  if (userInfo) {
    // 如果已登录，询问是否要跳转
    const redirect = route.query.redirect || '/dashboard'
    ElMessageBox.confirm(
      '检测到您已登录，是否跳转到仪表盘？',
      '提示',
      {
        confirmButtonText: '跳转',
        cancelButtonText: '继续登录',
        type: 'info'
      }
    ).then(() => {
      router.push(redirect)
    }).catch(() => {
      // 用户选择继续登录
    })
  }
  
  // 自动聚焦到用户名输入框
  nextTick(() => {
    const usernameInput = document.querySelector('input[placeholder="用户名"]')
    if (usernameInput) {
      usernameInput.focus()
    }
  })
})
</script>

<style scoped>
.login-container {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
}

.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.bg-particle {
  position: absolute;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 20s infinite linear;
}

.bg-particle:nth-child(1) {
  top: 20%;
  left: 10%;
  animation-delay: 0s;
  animation-duration: 25s;
}

.bg-particle:nth-child(2) {
  top: 60%;
  left: 80%;
  animation-delay: 5s;
  animation-duration: 20s;
}

.bg-particle:nth-child(3) {
  top: 80%;
  left: 20%;
  animation-delay: 10s;
  animation-duration: 30s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    transform: translate(20px, 20px) rotate(90deg);
  }
  50% {
    transform: translate(0, 40px) rotate(180deg);
  }
  75% {
    transform: translate(-20px, 20px) rotate(270deg);
  }
}

.login-box {
  position: relative;
  z-index: 1;
  width: 1000px;
  height: 600px;
  display: flex;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.brand-section {
  flex: 1;
  padding: 60px 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.brand-logo {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30px;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.brand-title {
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 15px;
  letter-spacing: 1px;
}

.brand-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin-bottom: 40px;
  line-height: 1.5;
}

.features {
  width: 100%;
  max-width: 300px;
  margin-top: 40px;
}

.feature-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  font-size: 15px;
}

.feature-item .el-icon {
  margin-right: 10px;
  color: #4cd964;
  font-weight: bold;
}

.form-section {
  flex: 1;
  padding: 60px 50px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: white;
}

.form-header {
  margin-bottom: 40px;
  text-align: center;
}

.form-header h2 {
  font-size: 28px;
  color: #333;
  margin-bottom: 10px;
  font-weight: 600;
}

.form-header p {
  color: #666;
  font-size: 14px;
}

.login-form {
  width: 100%;
  max-width: 320px;
  margin: 0 auto;
}

:deep(.el-input__wrapper) {
  height: 48px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.input-icon {
  font-size: 18px;
  color: #667eea;
}

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: -10px;
  margin-bottom: 20px;
}

.remember-me :deep(.el-checkbox__label) {
  font-size: 14px;
  color: #666;
}

.forgot-password .el-button {
  padding: 0;
  height: auto;
  font-size: 14px;
  color: #667eea;
}

.login-button {
  width: 100%;
  height: 50px;
  font-size: 16px;
  font-weight: 500;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.login-button:hover {
  opacity: 0.9;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.demo-accounts {
  margin-top: 30px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.demo-title {
  font-size: 14px;
  color: #333;
  font-weight: 600;
  margin-bottom: 10px;
}

.account-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.account-item {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.account-label {
  color: #666;
}

.account-value {
  color: #667eea;
  font-weight: 500;
}

.form-footer {
  margin-top: 30px;
  text-align: center;
  font-size: 12px;
  color: #999;
}

/* 忘记密码对话框 */
.forgot-dialog {
  padding: 10px 0;
  line-height: 1.6;
  color: #666;
}

.forgot-dialog p {
  margin-bottom: 20px;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.contact-item .el-icon {
  color: #667eea;
  font-size: 18px;
}

/* 响应式设计 */
@media (max-width: 1100px) {
  .login-box {
    width: 90%;
    height: auto;
    min-height: 600px;
  }
}

@media (max-width: 768px) {
  .login-box {
    flex-direction: column;
    height: auto;
    min-height: 100vh;
    border-radius: 0;
  }
  
  .brand-section {
    padding: 40px 20px;
  }
  
  .form-section {
    padding: 40px 20px;
  }
  
  .login-form {
    max-width: 100%;
  }
}
</style>