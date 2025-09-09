import { createApp } from 'vue'
import App from './App.vue'
import ElementPLUS from 'element-plus'

import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import router from "./router/index.js";
import axios from 'axios'
import 'element-plus/dist/index.css'
import * as VTable from '@visactor/vtable'
const app = createApp(App)
const instance = axios.create();
instance.defaults.baseURL='http://192.168.3.26:8080'
instance.interceptors.request.use(
    function(config) {
        // 在发送请求之前做些什么
        console.log(config)
        const token = sessionStorage.getItem('access_token'); // 从 sessionStorage 获取 token
        console.log(token)
        if (token) {
            config.headers.Authorization = `${token}`; // 将 token 添加到请求头
        }
        return config;
    },
    function(error) {
        // 对请求错误做些什么
        return Promise.reject(error)
    },
);
instance.interceptors.response.use(
    response=>{
        console.log(response)
        if(response.data.code=== 350){
            window.close()
        }
        return response
    },
    error=>{
        console.log('打印的错误',error)
        if (error.response&&error.response.status === 350) {
            window.close();
        }
        return Promise.reject(error)
    }
)
app.use(router).use(ElementPLUS, {
    locale: zhCn,
})//配置vue-router和ElementPLUS
app.config.globalProperties.$axios = instance;  //配置axios的全局引用

// app.use(VideoPlayer);// 全局注册 Vue Video Player

app.mount('#app')

router.beforeEach((to, from, next) => {
    // 如果访问的是登录界面则直接放行
    if (to.fullPath !== '/') {
        // if (sessionStorage.getItem('token') !== null) return next()
        // else {
        //     console.log('ok')
        //     return next('/')
        // }
        return next()
    }
    // if(to.fullPath!=='/home') {
    //     if (sessionStorage.getItem('token') !== null) return next()
    //     else {
    //         console.log('ok')
    //         return next('/home')
    //     }
    // }
    next()
})
