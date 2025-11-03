<template>
  <div class="item-edit">
    <!-- 頁面標題 -->
    <div class="page-header">
      <h2>編輯消息</h2>
      <el-button @click="goBack">
        <el-icon><Back /></el-icon>
        返回列表
      </el-button>
    </div>

    <!-- 載入中狀態 -->
    <div v-if="loading" class="loading-container">
      <el-icon class="is-loading" size="50"><Loading /></el-icon>
      <p>載入中...</p>
    </div>

    <!-- 找不到數據 -->
    <el-card v-else-if="!itemFound" shadow="never">
      <el-result icon="warning" title="找不到該項目" sub-title="該項目可能已被刪除">
        <template #extra>
          <el-button type="primary" @click="goBack">返回列表</el-button>
        </template>
      </el-result>
    </el-card>

    <!-- 表單卡片 -->
    <el-card v-else shadow="never">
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
            儲存修改
          </el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Back, Loading } from '@element-plus/icons-vue'

// 路由實例
const router = useRouter()
const route = useRoute()

// 表單引用
const formRef = ref(null)

// 狀態管理
const loading = ref(true)
const submitting = ref(false)
const itemFound = ref(false)

// 保存原始數據（用於重置）
const originalData = ref(null)

// ========== 表單數據 ==========
const formData = reactive({
  title: '',
  startTime: '',
  endTime: '',
  note: ''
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

/* 載入項目數據 */
const loadItem = () => {
  loading.value = true
  
  try {
    // 獲取URL中的項目ID
    const itemId = parseInt(route.params.id)
    
    // 從localStorage讀取所有項目
    const savedItems = localStorage.getItem('items')
    
    if (!savedItems) {
      itemFound.value = false
      loading.value = false
      return
    }
    
    const items = JSON.parse(savedItems)
    
    // 查找對應ID的項目
    const item = items.find(i => i.id === itemId)
    
    if (!item) {
      itemFound.value = false
      loading.value = false
      return
    }
    
    // 填充表單數據
    formData.title = item.title
    formData.startTime = item.startTime
    formData.endTime = item.endTime
    formData.note = item.note
    
    // 保存原始數據
    originalData.value = { ...item }
    
    itemFound.value = true
    
  } catch (error) {
    console.error('載入項目錯誤：', error)
    itemFound.value = false
    ElMessage.error('載入項目失敗')
  } finally {
    loading.value = false
  }
}

/* 提交表單 */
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
    
    const itemId = parseInt(route.params.id)
    
    // 從localStorage獲取所有項目
    const savedItems = localStorage.getItem('items')
    const items = savedItems ? JSON.parse(savedItems) : []
    
    // 找到要更新的項目索引
    const index = items.findIndex(i => i.id === itemId)
    
    if (index === -1) {
      ElMessage.error('找不到該項目')
      return
    }
    
    // 更新項目數據
    items[index] = {
      ...items[index],
      title: formData.title,
      startTime: formData.startTime,
      endTime: formData.endTime,
      note: formData.note
    }
    
    // 保存到localStorage
    localStorage.setItem('items', JSON.stringify(items))
    
    ElMessage.success('更新成功！')
    
    // 延遲後返回列表頁
    setTimeout(() => {
      goBack()
    }, 1000)
    
  } catch (error) {
    ElMessage.error('更新失敗，請重試')
    console.error('更新項目錯誤：', error)
  } finally {
    submitting.value = false
  }
}

/* 重置表單到原始數據*/
const handleReset = () => {
  if (originalData.value) {
    formData.title = originalData.value.title
    formData.startTime = originalData.value.startTime
    formData.endTime = originalData.value.endTime
    formData.note = originalData.value.note
    
    // 清除驗證錯誤
    formRef.value.clearValidate()
    
    ElMessage.info('表單已重置為原始數據')
  }
}

/**
 * 返回列表頁
 */
const goBack = () => {
  // 從當前路由的查詢參數中獲取搜尋條件
  const query = {}
  
  // 如果有搜尋關鍵字，保留它
  if (route.query.search) {
    query.search = route.query.search
  }
  
  // 如果有頁碼，保留它
  if (route.query.page) {
    query.page = route.query.page
  }
  
  // 如果有每頁數量，保留它
  if (route.query.pageSize) {
    query.pageSize = route.query.pageSize
  }
  // 返回列表頁並攜帶查詢參數
  router.push({
    path: '/items',
    query: query
  })
}

// ========== 生命週期 ==========
onMounted(() => {
  loadItem()
})
</script>

<style scoped>
.item-edit {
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

/* 載入中容器 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #909399;
}

.loading-container p {
  margin-top: 16px;
  font-size: 16px;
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