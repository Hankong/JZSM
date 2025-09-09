import { createRouter, createWebHistory } from 'vue-router'
import axios from 'axios'
import Login from '@/components/login.vue'
import service from '@/utils/request'
const HomeLayout = () => import('@/views/HomeLayout.vue')
const Project = () => import('@/views/project/Project.vue')
const User = () => import('@/views/user/UserManage.vue')
const Damage = () => import('@/views/damage/DamageSetting.vue')
const Report = () => import('@/views/report/Report.vue')

const routes = [
    {
        path: '/',
        name: 'login',
        component: Login,
        alias: '/login'
    },
    {
        path: '/signup',
        name: 'signup',
        component: () => import('@/views/user/Signup.vue')
    },
    {
        path: '/retrievePassword',
        name: 'retrievePassword',
        component: () => import('@/views/user/RetrievePassword.vue')
    },
    {
        path: '/home',
        component: HomeLayout,
        meta: { requiresAuth: true }, // ✅ 标记需要登录
        children: [
            { path: '', redirect: '/home/project' },
            { path: '/home/project', name: 'project', component: Project, meta: { requiresAuth: true } },
            { path: '/home/user', name: 'user', component: User, meta: { requiresAuth: true } },
            { path: '/home/damageSetting', name: 'damage', component: Damage, meta: { requiresAuth: true } },
            { path: '/home/report', name: 'report', component: Report, meta: { requiresAuth: true } },
            { path: '/home/projects/:id', name: 'ProjectDetail', component: () => import('@/views/project/ProjectDetail.vue'), meta: { requiresAuth: true } },
            { path: '/home/projects/image/:id', name: 'DamageDetail', component: () => import('@/views/damage/DamageDetail.vue'), meta: { requiresAuth: true } },
            { path: '/home/damageAdd/:id', name: 'DamageAdd', component: () => import('@/views/damage/DamageAdd.vue'), meta: { requiresAuth: true } },
            { path: '/home/damageExport', name: 'DamageExport', component: () => import('@/views/damage/DamageExport.vue'), meta: { requiresAuth: true } }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
    if (to.matched.some(record => record.meta.requiresAuth)) {
        const token = sessionStorage.getItem('token')
        if (!token) {
            // 没有 token → 跳转登录
            return next('/login')
        }
        try {
            // 请求后端验证 token
            const res = await service.post('/api/auth/verify/', {}, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (res.data.valid) {
                // token 有效，放行
                next()
            } else {
                // token 无效 → 清除并跳转登录
                sessionStorage.removeItem('token')
                next('/login')
            }
        } catch (err) {
            // 验证出错 (401等) → 清除并跳转登录
            sessionStorage.removeItem('token')
            next('/login')
        }
    } else {
        next() // 不需要登录的页面直接放行
    }
})

export default router
