<template>
  <div class="item-list">
    <!-- 🆕 新增：頂部資訊欄（角色 + 登出） -->
    <div class="top-bar">
      <div class="user-info">
        <el-tag :type="isAdmin ? 'success' : 'info'" size="large">
          {{ getRoleLabel() }}
        </el-tag>
      </div>
      <el-button type="danger" plain @click="handleLogout">
        <el-icon><SwitchButton /></el-icon>
        登出
      </el-button>
    </div>

    <h1> 最新消息</h1>

    <!-- 頁面標題與操作區 -->
    <div class="page-header">
      <h2>消息列表</h2>
      
      <!-- 新增按鈕：只有管理員可見 -->
      <el-button 
        v-if="canEdit"
        type="primary" 
        @click="goToCreate"
      >
        <el-icon><Plus /></el-icon>
        新增項目
      </el-button>
      
      <!-- 瀏覽者提示 -->
      <!-- <el-tag v-else type="info">您當前為瀏覽權限</el-tag> -->
    </div>

    <!-- 搜尋區域 -->
    <el-card class="search-card" shadow="never">
      <el-input
        v-model="searchKeyword"
        placeholder="請輸入標題搜尋..."
        clearable
        @clear="handleSearch"
        @keyup.enter="handleSearch"
        style="max-width: 400px"
      >
        <template #append>
          <el-button @click="handleSearch">
            <el-icon><Search /></el-icon>
          </el-button>
        </template>
      </el-input>
      
      <!-- 搜尋提示 -->
      <div v-if="searchKeyword" class="search-tip">
        搜尋關鍵字：「{{ searchKeyword }}」，找到 {{ filteredItems.length }} 筆結果
      </div>
    </el-card>

    <!-- 數據表格 -->
    <el-card class="table-card" shadow="never">
      <el-table 
        :data="paginatedItems" 
        stripe 
        border
        style="width: 100%"
        v-loading="loading"
      >
        <!-- 標題欄 -->
        <el-table-column 
          prop="title" 
          label="標題" 
          min-width="200"
        />
        
        <!-- 開始時間欄 -->
        <el-table-column 
          prop="startTime" 
          label="開始時間" 
          width="180"
        >
          <template #default="{ row }">
            {{ formatDate(row.startTime) }}
          </template>
        </el-table-column>
        
        <!-- 結束時間欄 -->
        <el-table-column 
          prop="endTime" 
          label="結束時間" 
          width="180"
        >
          <template #default="{ row }">
            {{ formatDate(row.endTime) }}
          </template>
        </el-table-column>
        
        <!-- 備註欄 -->
        <el-table-column 
          prop="note" 
          label="備註" 
          min-width="200"
          show-overflow-tooltip
        />
        
        <!-- 操作欄：只有管理員可見 -->
        <el-table-column 
          v-if="canEdit" 
          label="操作" 
          width="150" 
          fixed="right"
        >
          <template #default="{ row }">
            <!-- 編輯按鈕 -->
            <el-button 
              type="primary" 
              size="small" 
              @click="goToEdit(row.id)"
            >
              編輯
            </el-button>
            
            <!-- 刪除按鈕 -->
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(row.id)"
            >
              刪除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分頁組件 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredItems.length"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted,watch  } from 'vue'
import { useRouter,useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search,SwitchButton  } from '@element-plus/icons-vue'
import { useAuth } from '../composables/useAuth'

// 路由
const router = useRouter()
// 用來讀取 URL 查詢參數
const route = useRoute()


// 權限管理
const { canEdit,isAdmin,logout,getRoleLabel  } = useAuth()

// ========== 數據狀態 ==========
const loading = ref(false)
const items = ref([]) // 所有項目數據
const searchKeyword = ref('') // 搜尋關鍵字
const currentPage = ref(1) // 當前頁碼
const pageSize = ref(10) // 每頁顯示數量

// ========== 計算屬性 ==========

/* 過濾後的項目列表（根據搜尋關鍵字）*/
const filteredItems = computed(() => {
  if (!searchKeyword.value) {
    return items.value
  }
  
  // 根據標題進行模糊搜尋
  return items.value.filter(item => 
    item.title.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

/*當前頁要顯示的項目（分頁後的數據）*/
const paginatedItems = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredItems.value.slice(start, end)
})

// ========== 方法 ==========

/*載入項目數據*/
const loadItems = () => {
  loading.value = true
  
  // 從localStorage讀取數據
  const savedItems = localStorage.getItem('items')
  
  if (savedItems) {
    items.value = JSON.parse(savedItems)
  } else {
    // 如果沒有數據，使用範例數據
    items.value = [
      {
        id: 1,
        title: '範例項目一',
        startTime: '2025-01-01',
        endTime: '2025-01-31',
        note: '這是第一個範例項目'
      },
      {
        id: 2,
        title: '範例項目二',
        startTime: '2025-02-01',
        endTime: '2025-02-28',
        note: '這是第二個範例項目'
      }
    ]
  }
  
  loading.value = false
}

/* 從 URL 參數恢復搜尋狀態
 * 當頁面載入或從編輯頁返回時，會自動恢復之前的搜尋條件
 */
const restoreSearchState = () => {
  // 從 URL 查詢參數讀取搜尋關鍵字
  if (route.query.search) {
    searchKeyword.value = route.query.search
  }
  
  // 從 URL 查詢參數讀取頁碼
  if (route.query.page) {
    currentPage.value = parseInt(route.query.page)
  }
  
  // 從 URL 查詢參數讀取每頁數量
  if (route.query.pageSize) {
    pageSize.value = parseInt(route.query.pageSize)
  }
}

/* 更新 URL 查詢參數（保存搜尋狀態到網址列） 這樣當用戶刷新頁面或從其他頁面返回時，可以保留搜尋條件 */
const updateUrlQuery = () => {
  const query = {}
  
  // 只有在有搜尋關鍵字時才加入 URL
  if (searchKeyword.value) {
    query.search = searchKeyword.value
  }
  
  // 只有在非第一頁時才加入 URL
  if (currentPage.value > 1) {
    query.page = currentPage.value
  }
  
  // 只有在非默認每頁數量時才加入 URL
  if (pageSize.value !== 10) {
    query.pageSize = pageSize.value
  }
  
  // 更新 URL（不刷新頁面）
  router.replace({ 
    path: route.path, 
    query: query 
  })
}


/* 格式化日期顯示 */
const formatDate = (date) => {
  if (!date) return '-'
  return date
}

/* 執行搜尋 */
const handleSearch = () => {
  currentPage.value = 1 // 搜尋時重置到第一頁
  updateUrlQuery()      //更新 URL，把搜尋關鍵字存到網址列
}

/* 前往新增頁面 */
const goToCreate = () => {
  router.push('/items/create')
}

/* 前往編輯頁 */
const goToEdit = (id) => {
  router.push({
    path:`/items/edit/${id}`,
    query: {
        // 保存搜尋關鍵字
        search: searchKeyword.value || undefined,
        // 保存當前頁碼
        page: currentPage.value > 1 ? currentPage.value : undefined,
        // 保存每頁數量
        pageSize: pageSize.value !== 10 ? pageSize.value : undefined
      }
    }
)}

/* 刪除項目 */
const handleDelete = (id) => {
  ElMessageBox.confirm(
    '確定要刪除此項目嗎？此操作無法復原。',
    '警告',
    {
      confirmButtonText: '確定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 從數組中移除該項目
    items.value = items.value.filter(item => item.id !== id)
    
    // 保存到localStorage
    localStorage.setItem('items', JSON.stringify(items.value))
    
    ElMessage.success('刪除成功')

    // 如果當前頁沒有數據了，返回上一頁
    if (paginatedItems.value.length === 0 && currentPage.value > 1) {
      currentPage.value--
    }
    
    updateUrlQuery() // 刪除後更新 URL

  }).catch(() => {
    // 用戶取消刪除
  })
}

/* 處理每頁顯示數量變化 */
const handleSizeChange = (newSize) => {
  pageSize.value = newSize
  currentPage.value = 1 // 重置到第一頁
  updateUrlQuery()      // 更新 URL
}

/* 處理頁碼變化 */
const handlePageChange = (newPage) => {
  currentPage.value = newPage
  updateUrlQuery()      //更新 URL
}

/* 處理登出 */
const handleLogout = () => {
  ElMessageBox.confirm(
    '確定要登出嗎？',
    '提示',
    {
      confirmButtonText: '確定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    logout()
    ElMessage.success('已登出')
    router.push('/login')
  }).catch(() => {})
}


// 監聽搜尋關鍵字變化,當使用者清空搜尋框時，自動更新 URL
watch(searchKeyword, () => {
  // 只有在清空搜尋時才立即更新 URL
  if (!searchKeyword.value) {
    currentPage.value = 1
    updateUrlQuery()
  }
})

// ========== 生命週期 ==========
onMounted(() => {
  loadItems()
  restoreSearchState()    //頁面載入時恢復搜尋狀態
})
</script>

<style scoped>
.item-list {
  max-width: 100%;
}
/* 頂部資訊欄樣式 */
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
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

/* 搜尋卡片 */
.search-card {
  margin-bottom: 20px;
}

.search-tip {
  margin-top: 10px;
  font-size: 14px;
  color: #909399;
}

/* 表格卡片 */
.table-card {
  background: white;
}

/* 分頁區域 */
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
