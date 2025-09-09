<template>
  <div class="project-management">
    <!-- 搜索栏 -->
    <div class="search-area">
      <el-input
          v-model="searchKeyword"
          placeholder="请输入项目名称"
          style="width: 250px; margin-right: 10px;"
          @keyup.enter="handleSearch"
      />
      <el-button type="primary" @click="handleSearch" class="custom-search-btn">搜索</el-button>
      <el-button
          type="success"
          @click="createProjects"
          class="custom-create-btn"
          v-if="getPermissionLevel() === 0"
      >
      创建项目
      </el-button>
    </div>

    <!-- 表头 -->
    <div class="project-header-row">
      <div class="project-header">项目名称</div>
      <div class="project-header">严重</div>
      <div class="project-header">中等</div>
      <div class="project-header">轻微</div>
      <div class="project-header">总数</div>
      <div class="project-header">更新时间</div>
    </div>

    <!-- 项目数据列表 -->
    <div
        v-for="project in pagedProjects"
        :key="project.project_id"
        class="project-data-container"
        @click="viewDetails(project)"
    >
      <!-- 表格行 -->
      <div class="project-data-row">
        <div class="project-name">{{ project.project_name }}</div>
        <div class="severe">{{ 10 }}</div>
        <div class="medium">{{ 8 }}</div>
        <div class="light">{{ 7 }}</div>
        <div class="total">{{ 25 }}</div>
        <div class="project-time">{{ project.updated_time.replace('T', ' ') }}</div>
      </div>

      <!-- 风险条，放在单独一行 -->
      <div class="risk-bar-wrapper">
        <div class="risk-bar">
          <div
              class="risk-segment severe-segment"
              :style="{ width: (10 / 25 * 100) + '%' }"
              v-if="10 > 0"
          ></div>
          <div
              class="risk-segment medium-segment"
              :style="{ width: (8 / 25 * 100) + '%' }"
              v-if="8 > 0"
          ></div>
          <div
              class="risk-segment light-segment"
              :style="{ width: (7 / 25 * 100) + '%' }"
              v-if="7 > 0"
          ></div>
        </div>
      </div>
    </div>

    <!-- 分页器 -->
    <div class="pagination-wrapper">
      <el-pagination
          background
          layout="prev, pager, next"
          :page-size="pageSize"
          :total="filteredProjects.length"
          @current-change="handlePageChange"
          class="black-gold-pagination"
      />
    </div>

    <!-- 新增项目弹窗 -->
    <el-dialog v-model="createDialogVisible" title="创建项目" class="custom-dialog">
      <el-form :model="createForm" :rules="createRules" label-width="80px" ref="createFormRef">
        <el-form-item label="项目名称" prop="project_name"><el-input v-model="createForm.project_name" /></el-form-item>
        <el-form-item label="项目描述" prop="project_description"><el-input v-model="createForm.project_description" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button class="custom-cancel-btn" @click="createDialogVisible = false">取消</el-button>
        <el-button class="custom-confirm-btn" type="primary" @click="submitCreate">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {ref, computed, reactive} from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createProject, getProjectList } from '@/api'
const router = useRouter()

const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = 20

const projects = ref([])
const listLoading = ref(false) // 列表加载状态
//获取项目列表的核心函数（调用接口）
const fetchProjectList = async () => {
  listLoading.value = true // 开启加载
  try {
    // 调用接口：无需传参，直接 await 接口返回
    console.log(sessionStorage.getItem('token'))
    const res = await getProjectList();
    // 适配后端数据：后端返回 { count: 2, results: [...] }，将 results 赋值给 projects
    projects.value = res.data.results;
    console.log(`成功加载 ${res.data.count} 个项目`);
  } catch (err) {
    // 错误处理：接口失败时清空列表，提示错误
    projects.value = [];
    console.error('项目列表接口错误：', err);
  } finally {
    listLoading.value = false; // 关闭加载
  }
};
// 组件挂载时自动调用接口，加载项目列表
fetchProjectList();
const getPermissionLevel = () => {
  // 从 sessionStorage 读取权限值（注意：sessionStorage 存储的是字符串，需转数字）
  const permissionStr = sessionStorage.getItem("permission_level");
  // 处理异常情况（如未存储权限时，默认返回非0值，避免按钮错误显示）
  return permissionStr ? Number(permissionStr) : 1;
}
const filteredProjects = computed(() => {
  if (!searchKeyword.value) return projects.value
  return projects.value.filter(p => p.project_name.includes(searchKeyword.value))
})

const pagedProjects = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredProjects.value.slice(start, start + pageSize)
})

const handleSearch = () => {
  currentPage.value = 1
  ElMessage.info(`搜索项目：${searchKeyword.value}`)
}

const handlePageChange = (page) => {
  currentPage.value = page
}
// 新增项目
const createDialogVisible = ref(false)
const createForm = reactive({
  project_name: '',
  project_description: ''
})
const createFormRef = ref()
// 打开新增项目弹窗
const createProjects = () => {
  // 重置表单
  Object.keys(createForm).forEach(key => {
    createForm[key] = ''
  })
  createDialogVisible.value = true
}

const createRules = {
  project_name: [
    { required: true, message: "请输入项目名！", trigger: "blur" }
  ]
};
// 提交新增项目（完善逻辑）
const submitCreate = () => {
  // 1. 表单验证
  createFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const res = await createProject({
          project_name: createForm.project_name,
          project_description: createForm.project_description
        })
        ElMessage.success('项目创建成功')
        // 关闭弹窗
        createDialogVisible.value = false
        // 刷新项目列表（根据实际场景调用）
        await fetchProjectList()
      } catch (err) {
        // 6. 处理请求异常（网络错误、服务器错误等）
        console.error('创建项目请求失败：', err)
        await fetchProjectList()
      }
    } else {
      // 验证失败：提示用户完善信息
      ElMessage.warning('请填写必填项')
    }
  })
}
const viewDetails = (project) => {
  sessionStorage.setItem("project_name", project.project_name);
  router.push({ name: 'ProjectDetail', params: { id: project.project_id } })
}
</script>

<style scoped>
.project-management {
  padding: 20px;
  background-color: rgba(34, 34, 34, 0.85);                                /*  1层   */
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}
/* 搜索按钮样式 - 黑金主题 */
.custom-search-btn {
  /* 金色渐变背景 */
  background: linear-gradient(135deg, #F8EBCB, #d4b67f) !important;
  /* 文字使用深色 */
  color: #1a1a1a !important;
  border: none !important;
  margin-left: 10px !important;
  transition: all 0.3s ease !important;
  border-radius: 4px !important;
  padding: 8px 16px !important;
}

.custom-search-btn:hover {
  /* 悬停时加深金色 */
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}

/* 新建项目按钮样式 - 黑金主题 */
.custom-create-btn {
  /* 金色渐变背景 */
  background: linear-gradient(135deg, #F8EBCB, #d4b67f) !important;
  /* 文字使用深色 */
  color: #1a1a1a !important;
  border: none !important;
  margin-left: 10px !important;
  transition: all 0.3s ease !important;
  border-radius: 4px !important;
  padding: 8px 16px !important;
}

.custom-create-btn:hover {
  /* 悬停时加深金色 */
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}
.search-area {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}
.search-area :deep(.el-input__wrapper) {
  background-color: #2a2a2a !important; /* 你要的背景色 */
  padding-left: 8px !important;  /* 根据需求调节 */
  padding-right: 8px !important;
  border: 1px solid #F8EBCB !important; /* 黑金主题的金色边框 */
  box-shadow: none !important; /* 去掉默认阴影 */
}

.search-area :deep(.el-input__inner) {
  color: #F8EBCB !important; /* 输入字体颜色 */
}

.search-area :deep(.el-input__inner::placeholder) {
  color: #aaa !important; /* placeholder 字体颜色 */
}

.project-header-row{
  color: #F8EBCB;
  font-weight: 500;
  font-size: 50px;
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 2fr;
  padding: 10px 15px;

  background-color: #ffffffc9;
  border-radius: 10px;
  margin-bottom: 8px;
  align-items: center;
  transition: all 0.2s ease;
}
.project-header {
  font-weight: 500;
  font-size: 20px;
}
.project-header-row {
  font-weight: bold;
  background-color: transparent;
  font-size: 18px;
}

.project-data-row:hover {
  transform: scale(1.01);
  background-color: #e6f7ff;
  cursor: pointer;
}
.project-name,
.project-time {
  color: #ffffff;
}
.severe {
  color: #e74c3c;
}
.medium {
  color: #f39c12;
}
.light {
  color: #3498db;
}
.total {
  color: #2ecc71;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}


.risk-bar {
  display: flex;
  height: 12px;
  border-radius: 8px;
  overflow: hidden;
  margin: 4px 0 10px 0;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1);
  background-color: #f0f0f0;
}

.risk-segment {
  height: 100%;
  transition: width 0.3s ease;
}

.severe-segment {
  background: linear-gradient(to right, #ff4d4f, #ff7875);
}

.medium-segment {
  background: linear-gradient(to right, #faad14, #ffc53d);
}

.light-segment {
  background: linear-gradient(to right, #40a9ff, #69c0ff);
}

.project-data-container {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 2fr;
  row-gap: 6px; /* 控制行距 */
  background-color: rgba(50, 50, 50, 0.9);                                 /*  卡片 2层   */
  border-radius: 10px;
  padding: 10px 15px;
  margin-bottom: 16px;
  transition: all 0.2s ease;
}

.project-data-container:hover {
  background-color: #424242;                                             /*  卡片 2层 hover   */
  transform: scale(1.01);
  cursor: pointer;
}

.project-data-row {
  display: contents; /* 让 row 项自动分布在父 grid 的列上 */
  padding-top: 20px;
}

.risk-bar-wrapper {
  grid-column: 2 / 5; /* 跨严重→总数 四列 */
  align-self: center;
}

.risk-bar {
  display: flex;
  height: 10px;
  border-radius: 6px;
  overflow: hidden;
  background-color: #f0f0f0;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1);
}
.project-header-row > div:nth-child(5),
.project-header-row > div:nth-child(6),
.project-data-row > div:nth-child(5),
.project-data-row > div:nth-child(6) {
  text-align: center;
}

.project-data-row > div:nth-child(1),
.project-data-row > div:nth-child(6) {
  font-weight: 500;
  font-size: 18px;
}
.project-data-row > div:nth-child(1),
.project-data-row > div:nth-child(2),
.project-data-row > div:nth-child(3),
.project-data-row > div:nth-child(4),
.project-data-row > div:nth-child(5),
.project-data-row > div:nth-child(6) {
  padding-top: 20px;
}

/* 使用:deep()穿透scoped，覆盖Element Plus分页器样式 */
.pagination-wrapper :deep(.el-pagination) {
  /* 基础样式重置 */
  --el-pagination-font-size: 14px;
}

/* 所有按钮和页码通用样式 */
.pagination-wrapper :deep(.el-pagination button, .el-pager li) {
  background-color: #464646 !important;
  color: #F8EBCB !important;
  margin: 0 3px !important;
  transition: all 0.3s ease !important;
}

/* 页码按钮 */
.pagination-wrapper :deep(.el-pager li) {
  min-width: 32px !important;
  height: 32px !important;
  line-height: 30px !important;
  background-color: #656565 !important;
  color: #F8EBCB !important;
  font-weight: bold !important;
}

 /* 当前页码样式 */
.pagination-wrapper :deep(.el-pager li.is-active) {
  background-color: #F8EBCB !important;
  color: #1a1a1a !important;
  font-weight: bold !important;
}

/* 页码悬停效果 */
.pagination-wrapper :deep(.el-pager li:not(.active):hover) {
  color: #ffffff;
  background-color: #464646 !important;
  transform: translateY(-1px) !important;
}

/* 悬停时的图标颜色 */
.pagination-wrapper :deep(.el-pagination__prev:hover .el-icon, .el-pagination__next:hover .el-icon) {
  color: #1a1a1a !important;
}

/* 禁用状态样式 */
.pagination-wrapper :deep(.el-pagination__prev.is-disabled, .el-pagination__next.is-disabled) {
  border-color: #555 !important;
  color: #555 !important;
  background-color: #1a1a1a !important;
}

.pagination-wrapper :deep(.el-pagination__prev.is-disabled .el-icon, .el-pagination__next.is-disabled .el-icon) {
  color: #555 !important;
}


/* 弹窗整体背景 */
:deep(.el-dialog) {
  background-color: rgba(34, 34, 34, 0.95) !important;
  color: #F8EBCB !important;
  border-radius: 12px !important;
}

/* 弹窗标题 */
:deep(.el-dialog__title) {
  color: #F8EBCB !important;
  font-weight: bold;
  font-size: 22px !important;
  margin-bottom: 10px !important;
  padding-top: 12px;
  padding-left: 10px;
}
:deep(.el-dialog__header) {
  margin-bottom: 20px !important;
}
/* 输入框 */
:deep(.el-input__wrapper) {
  background-color: #2a2a2a !important;
  border: 1px solid #F8EBCB !important;
  box-shadow: none !important;
}

:deep(.el-input__inner) {
  color: #F8EBCB !important;
}

:deep(.el-input__inner::placeholder) {
  color: #aaa !important;
}

/* 按钮样式 */
.custom-cancel-btn {
  background: #333 !important;
  border: 1px solid #555 !important;
  color: #ddd !important;
  transition: all 0.3s ease;
}

.custom-cancel-btn:hover {
  background: #444 !important;
  color: #fff !important;
  transform: translateY(-2px);
}

.custom-confirm-btn {
  background: linear-gradient(135deg, #F8EBCB, #d4b67f) !important;
  color: #1a1a1a !important;
  border: none !important;
  transition: all 0.3s ease;
}

.custom-confirm-btn:hover {
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}
</style>
