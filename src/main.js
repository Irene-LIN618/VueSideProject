import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhTw from 'element-plus/es/locale/lang/zh-tw' // 繁體中文
import router from './router'

const app = createApp(App)

// 使用ElementPlus UI框架，並設定為繁體中文
app.use(ElementPlus, { locale: zhTw })

// 使用路由
app.use(router)

app.mount('#app')