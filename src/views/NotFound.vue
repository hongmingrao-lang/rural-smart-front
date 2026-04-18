<template>
  <div class="not-found-container">
    <div class="not-found-content">
      <div class="error-code">404</div>
      <div class="error-message">页面未找到</div>
      <div class="error-desc">
        抱歉，您访问的页面不存在或已被移动
      </div>
      <div class="action-buttons">
        <el-button type="primary" @click="goHome">
          <el-icon><HomeFilled /></el-icon>
          返回首页
        </el-button>
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回上一页
        </el-button>
      </div>
    </div>
    
    <div class="not-found-illustration">
      <svg width="500" height="300" viewBox="0 0 500 300" fill="none">
        <rect x="50" y="50" width="400" height="200" rx="10" fill="#EFF2F7" />
        <rect x="100" y="80" width="300" height="20" rx="5" fill="#E0E6ED" />
        <rect x="100" y="120" width="200" height="10" rx="3" fill="#E0E6ED" />
        <rect x="100" y="140" width="150" height="10" rx="3" fill="#E0E6ED" />
        <rect x="100" y="160" width="250" height="10" rx="3" fill="#E0E6ED" />
        <circle cx="400" cy="175" r="25" fill="#E0E6ED" />
        <text x="250" y="220" text-anchor="middle" font-size="16" fill="#909399">
          页面丢失了...
        </text>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { HomeFilled, ArrowLeft } from '@element-plus/icons-vue'

const router = useRouter()

const goHome = () => {
  router.push('/dashboard')
}

const goBack = () => {
  router.go(-1)
}
</script>

<style scoped>
.not-found-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.not-found-content {
  text-align: center;
  max-width: 500px;
  margin-right: 50px;
}

.error-code {
  font-size: 120px;
  font-weight: bold;
  color: #409EFF;
  line-height: 1;
  margin-bottom: 20px;
  text-shadow: 3px 3px 0 #E0E6ED;
}

.error-message {
  font-size: 32px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
}

.error-desc {
  font-size: 16px;
  color: #606266;
  margin-bottom: 30px;
  line-height: 1.5;
}

.action-buttons {
  display: flex;
  gap: 20px;
  justify-content: center;
}

.not-found-illustration {
  max-width: 500px;
  opacity: 0.8;
}

@media (max-width: 768px) {
  .not-found-container {
    flex-direction: column;
  }
  
  .not-found-content {
    margin-right: 0;
    margin-bottom: 40px;
  }
  
  .error-code {
    font-size: 80px;
  }
  
  .error-message {
    font-size: 24px;
  }
}
</style>