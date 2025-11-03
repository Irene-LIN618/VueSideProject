<template>
  <div class="item-create">
    <!-- 頁面標題 -->
    <div class="page-header">
      <h2>新增消息</h2>
      <el-button @click="goBack">
        <el-icon><Back /></el-icon>
        返回列表
      </el-button>
    </div>

    <!-- 表單卡片 -->
    <el-card shadow="never">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        label-position="left"
      >
        <!-- 標題輸入框 -->
        <el-form-item label="標題" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="請輸入標題（必填）"
            maxlength="100"
            show-word-limit
            clearable
          />
        </el-form-item>

        <!-- 開始時間選擇器 -->
        <el-form-item label="開始時間" prop="startTime">
          <el-date-picker
            v-model="formData.startTime"
            type="date"
            placeholder="請選擇開始時間（必填）"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <!-- 結束時間選擇器 -->
        <el-form-item label="結束時間" prop="endTime">
          <el-date-picker
            v-model="formData.endTime"
            type="date"
            placeholder="請選擇結束時間（必填）"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <!-- 備註輸入框 -->
        <el-form-item label="備註" prop="note">
          <el-input
            v-model="formData.note"
            type="textarea"
            placeholder="請輸入備註（非必填）"
            :rows="5"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <!-- 按鈕組 -->
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            儲存
          </el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Back } from '@element-plus/icons-vue'

// 路由實例
const router = useRouter()

// 表單引用
const formRef = ref(null)

// 提交狀態
const submitting = ref(false)

// ========== 表單數據 ==========
const formData = reactive({
  title: '',        // 標題
  startTime: '',    // 開始時間
  endTime: '',      // 結束時間
  note: ''          // 備註
})

// ========== 表單驗證規則 ==========
const formRules = {
  title: [
    { required: true, message: '請輸入標題', trigger: 'blur' },
    { min: 2, max: 100, message: '標題長度應在 2-100 字之間', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '請選擇開始時間', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '請選擇結束時間', trigger: 'change' },
    {
      validator: (rule, value, callback) => {
        // 自定義驗證：結束時間必須晚於開始時間
        if (value && formData.startTime && value < formData.startTime) {
          callback(new Error('結束時間必須晚於開始時間'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

// ========== 方法 ==========

/**
 * 提交表單
 */
const handleSubmit = async () => {
  // 驗證表單
  const valid = await formRef.value.validate().catch(() => false)
  
  if (!valid) {
    ElMessage.error('請檢查表單填寫是否正確')
    return
  }
  
  submitting.value = true
  
  try {
    // 模擬API請求延遲
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 從localStorage獲取現有數據
    const savedItems = localStorage.getItem('items')
    const items = savedItems ? JSON.parse(savedItems) : []
    
    // 生成新的ID（使用時間戳）
    const newId = Date.now()
    
    // 創建新項目
    const newItem = {
      id: newId,
      title: formData.title,
      startTime: formData.startTime,
      endTime: formData.endTime,
      note: formData.note
    }
    
    // 添加到數組
    items.push(newItem)
    
    // 保存到localStorage
    localStorage.setItem('items', JSON.stringify(items))
    
    ElMessage.success('新增成功！')
    
    // 延遲後返回列表頁
    setTimeout(() => {
      router.push('/items')
    }, 1000)
    
  } catch (error) {
    ElMessage.error('新增失敗，請重試')
    console.error('新增項目錯誤：', error)
  } finally {
    submitting.value = false
  }
}

/**
 * 重置表單
 */
const handleReset = () => {
  formRef.value.resetFields()
  ElMessage.info('表單已重置')
}

/**
 * 返回列表頁
 */
const goBack = () => {
  router.push('/items')
}
</script>

<style scoped>
.item-create {
  max-width: 800px;
  margin: 0 auto;
}

/* 頁面標題區域 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

/* 表單項間距 */
:deep(.el-form-item) {
  margin-bottom: 24px;
}

/* 按鈕組間距 */
:deep(.el-form-item:last-child) {
  margin-top: 32px;
  margin-bottom: 0;
}
</style>