// composables/useAuth.js - 權限管理的可組合函式
import { ref, computed } from 'vue'

// 定義允許的帳號
const ACCOUNTS = {
  admin: { username: 'admin', password: 'admin', role: 'admin' },
  reviewer: { username: 'reviewer', password: 'reviewer', role: 'reviewer' }
}

export function useAuth() {
  // 登入狀態
  const isLoggedIn = ref(localStorage.getItem('isLoggedIn') === 'true')

  // 從localStorage獲取當前用戶角色，默認為reviewer
  const userRole = ref(localStorage.getItem('userRole') || 'reviewer')
  
  // 計算屬性：判斷是否為管理員
  const isAdmin = computed(() => userRole.value === 'admin')
  
  // 計算屬性：判斷是否可以編輯
  const canEdit = computed(() => userRole.value === 'admin')
  
  // 計算屬性：判斷是否只能瀏覽
  const isReviewer = computed(() => userRole.value === 'reviewer')
  
  /**
   * 登入功能
   * @param {string} username - 帳號
   * @param {string} password - 密碼
   * @returns {boolean} - 登入是否成功
   */
  const login = (username, password) => {
    // 檢查帳號是否存在且密碼正確
    const account = Object.values(ACCOUNTS).find(
      acc => acc.username === username && acc.password === password
    )
      
    if (account) {
      // 登入成功，保存狀態
      isLoggedIn.value = true
      userRole.value = account.role
      localStorage.setItem('isLoggedIn', 'true')
      localStorage.setItem('userRole', account.role)
      return true
    }
      
      return false
  }
    
  /* 登出功能 */
  const logout = () => {
    isLoggedIn.value = false
    userRole.value = null
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('userRole')
  }

  /**
   * 切換用戶角色
   * @param {string} role - 角色名稱 ('admin' 或 'reviewer')
   */
  const setRole = (role) => {
    userRole.value = role
    localStorage.setItem('userRole', role)
  }
  
  /**
   * 獲取角色顯示名稱
   */
  const getRoleLabel = () => {
    if (userRole.value === 'admin') return '管理員'
    if (userRole.value === 'reviewer') return '瀏覽者'
    return '未登入'
  }
  
  // 返回所有可用的功能
  return {
    isLoggedIn,    // 登入狀態
    userRole,      // 當前角色
    isAdmin,       // 是否為管理員
    canEdit,       // 是否可編輯
    isReviewer,    // 是否為瀏覽者
    login,
    logout,
    setRole,       // 設置角色方法
    getRoleLabel   // 獲取角色標籤
  }
}