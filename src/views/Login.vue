<template>
  <div class="login-container">
    <div class="login-box">
      <h1 class="login-title">消息管理系統</h1>
      <p class="login-subtitle">請登入以繼續</p>
      
      <el-form
        ref="formRef"
        :model="loginForm"
        :rules="formRules"
        @submit.prevent="handleLogin"
      >
        <!-- 帳號輸入框 -->
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="請輸入帳號"
            size="large"
            clearable
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 密碼輸入框 -->
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="請輸入密碼"
            size="large"
            show-password
            @keyup.enter="handleLogin"
          >
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 登入按鈕 -->
        <el-form-item>
          <el-button 
            type="primary" 
            size="large" 
            style="width: 100%"
            :loading="loading"
            @click="handleLogin"
          >
            登入
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 測試帳號提示 -->
      <!-- <div class="account-tips">
        <p class="tips-title">測試帳號：</p>
        <div class="tips-item">
          <span class="tips-label">管理者：</span>
          <span>admin / admin</span>
        </div>
        <div class="tips-item">
          <span class="tips-label">瀏覽者：</span>
          <span>reviewer / reviewer</span>
        </div>
      </div> -->
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useAuth } from '../composables/useAuth'

// 路由實例
const router = useRouter()

// 權限管理
const { login } = useAuth()

// 表單引用
const formRef = ref(null)

// 載入狀態
const loading = ref(false)

// 登入表單數據
const loginForm = reactive({
  username: '',
  password: ''
})

// 表單驗證規則
const formRules = {
  username: [
    { required: true, message: '請輸入帳號', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '請輸入密碼', trigger: 'blur' }
  ]
}

/**
 * 處理登入
 */
const handleLogin = async () => {
  // 驗證表單
  const valid = await formRef.value.validate().catch(() => false)
  
  if (!valid) {
    return
  }
  
  loading.value = true
  
  try {
    // 模擬API請求延遲
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 呼叫登入功能
    const success = login(loginForm.username, loginForm.password)
    
    if (success) {
      ElMessage.success('登入成功！')
      
      // 延遲後跳轉到列表頁
      setTimeout(() => {
        router.push('/items')
      }, 500)
    } else {
      ElMessage.error('帳號或密碼錯誤')
    }
    
  } catch (error) {
    ElMessage.error('登入失敗，請重試')
    console.error('登入錯誤：', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* 登入容器 */
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 登入盒子 */
.login-box {
  width: 400px;
  padding: 40px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

/* 標題 */
.login-title {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  text-align: center;
}

/* 副標題 */
.login-subtitle {
  margin: 0 0 32px 0;
  font-size: 14px;
  color: #909399;
  text-align: center;
}

/* 表單項間距 */
:deep(.el-form-item) {
  margin-bottom: 24px;
}

/* 最後一個表單項 */
:deep(.el-form-item:last-child) {
  margin-bottom: 0;
}

/* 測試帳號提示區域 */
.account-tips {
  margin-top: 24px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.tips-title {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

.tips-item {
  margin-bottom: 4px;
  font-size: 13px;
  color: #606266;
}

.tips-item:last-child {
  margin-bottom: 0;
}

.tips-label {
  font-weight: 500;
  color: #909399;
}
</style>