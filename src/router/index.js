// router/index.js - 路由配置檔案
import { createRouter, createWebHistory } from 'vue-router'
import ItemList from '../views/ItemList.vue'
import ItemCreate from '../views/ItemCreate.vue'
import ItemEdit from '../views/ItemEdit.vue'
import Login from '../views/Login.vue'
import { ElMessage } from 'element-plus'

// 定義路由規則
const routes = [
  {
    path: '/',
    redirect: '/login' // 根路徑重定向到列表頁
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登入' }
  },
  {
    path: '/items',
    name: 'ItemList',
    component: ItemList,
    meta: { title: '項目列表' },
    requiresAuth: true
  },
  {
    path: '/items/create',
    name: 'ItemCreate',
    component: ItemCreate,
    meta: { 
      title: '新增項目',
      requiresAuth: true, // 需要登入權限
      requiresAdmin: true //需要管理員權限
    }
  },
  {
    path: '/items/edit/:id',
    name: 'ItemEdit',
    component: ItemEdit,
    meta: { 
      title: '編輯項目',
      requiresAuth: true, // 需要登入權限
      requiresAdmin: true //需要管理員權限

    }
  }
]

// 創建路由實例
const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守衛：檢查權限
router.beforeEach((to, from, next) => {
  // 從 localStorage 讀取登入狀態和角色
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  const userRole = localStorage.getItem('userRole')
  
  // 如果目標路由需要登入
  if (to.meta.requiresAuth) {
    if (!isLoggedIn) {
      // 未登入，導向登入頁
      alert('請先登入')
      next('/login')
      return
    }
    
    //  如果目標路由需要管理員權限
    if (to.meta.requiresAdmin && userRole !== 'admin') {
      // 不是管理員，顯示提示並返回列表頁
      ElMessage.error('您無操作權限，請聯繫管理員')
      next('/items')
      return
    }
  }
  
  //  如果已登入，不允許再進入登入頁
  if (to.path === '/login' && isLoggedIn) {
    next('/items')
    return
  }
  
  next() // 允許導航
})

export default router