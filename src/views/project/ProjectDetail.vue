<template>
  <div class="project-detail-container">
    <!-- 标题 -->
    <h2 class="title">{{ project_name }}</h2>

    <!-- 顶部按钮 -->
    <div class="button-group">
      <el-upload
          class="upload-demo"
          :show-file-list="false"
          :before-upload="handleBeforeUpload"
          multiple
      >
        <el-button type="success" class="buttons-1-btn">上传图片</el-button>
      </el-upload>
      <el-button type="primary" @click="handleExport" class="buttons-1-btn">导出</el-button>
      <el-button type="danger" @click="handleDelete" class="buttons-1-btn">删除</el-button>
    </div>

    <!-- 表头 -->
    <div class="table-header">
      <div class="table-cell check"></div>
      <div class="table-cell index">序号</div>
      <div class="table-cell image">图片</div>
      <div class="table-cell name">名称</div>
      <div class="table-cell damage">检测描述</div>
      <div class="table-cell time">上传时间</div>
      <div class="table-cell action">操作</div>
    </div>

    <!-- 表格内容 -->
    <div
        class="table-row"
        v-for="(item, index) in Data"
        :key="item.id"
        @click="toggleSelection(item.id, item.name)"
    >
      <!-- 复选框 -->
      <div class="table-cell check" @click.stop>
        <el-checkbox
            :model-value="selectedIds.includes(item.id)"
            @change="handleCheckboxChange($event, item.id, item.name)"
        />
      </div>

      <!-- 序号 -->
      <div class="table-cell index">{{ (currentPage - 1) * pageSize + index + 1 }}</div>

      <!-- 图片 -->
      <div class="table-cell image">
        <img :src="item.image" @click="openImage(item.image)" class="thumb" />
      </div>

      <!-- 名称 -->
      <div class="table-cell name">{{ item.name }}</div>

      <!-- 损伤描述 -->
      <div class="table-cell damage">{{ item.damage }}</div>

      <!-- 上传时间 -->
      <div class="table-cell time">{{ item.uploadTime }}</div>

      <!-- 操作 -->
      <div class="table-cell action" @click.stop>
        <el-button type="success" size="small" @click="detectDialog(item.id, item.name)" class="button-2-btn">检测</el-button>
        <el-button type="success" size="small" @click="viewDetail(item.id, item.name)" class="button-2-btn">查看详情</el-button>
      </div>
    </div>

    <!-- 分页器 -->
    <!-- 需要修改 total -->
    <div class="pagination-wrapper">
      <el-pagination
          background
          layout="prev, pager, next"
          :page-size="pageSize"
          :total="total"
          @current-change="handlePageChange"
          class="black-gold-pagination"
      />
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { getImageList, uploadImage, deleteImageApi } from '@/api'

const router = useRouter()
const route = useRoute()
// 被选中的 id 列表
const selectedIds = ref([])
const selectedNames = ref([])
const Data = ref([])
const project_name = sessionStorage.getItem("project_name");
// 获取项目 ID（从路由参数）
const projectId = route.params.id

const pageSize = 20
const total = ref(0)
const currentPage = ref(1)
const handlePageChange = (page) => {
  currentPage.value = page
  console.log("查询",currentPage,"页")
  fetchImages(currentPage.value)
}
// 获取图像数据
const fetchImages = async (page = 1) => {
  try {
    const res = await getImageList(projectId, { page, page_size: pageSize })

    if (res.code === 200) {
      total.value = res.data.count   // 外层 count 是总条数
      // ✅ 取内层的 results 数组
      const list = res.data.results.results || []

      Data.value = list.map(img => {
        const url = img.image_url || ''
        let name = ''
        if (url) {
          // 截取最后一个 / 和最后一个 . 之间的内容
          const lastSlash = url.lastIndexOf('/')
          const lastDot = url.lastIndexOf('.')
          if (lastSlash !== -1 && lastDot !== -1 && lastDot > lastSlash) {
            name = url.substring(lastSlash + 1, lastDot)
          }
        }

        return {
          id: img.image_id,
          image: url,
          name,  // ✅ 新增的文件名字段
          material: img.surface_type || '未知材料',
          damage: '待检测',
          uploadTime: img.create_time ? img.create_time.replace('T', ' ') : ''
        }
      })
    } else {
      ElMessage.error('获取图像失败')
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('请求出错')
  }
}

// 页面加载时获取第一页
onMounted(() => {
  fetchImages(currentPage.value)
})

// 上传前的处理 - 修改为支持多文件
const handleBeforeUpload = async (file) => {
  // 当选择多个文件时，el-upload会逐个调用before-upload
  // 我们需要避免重复上传处理，只在第一个文件时显示加载状态
  try {
    const res = await uploadImage(projectId, file)
    ElMessage.success("上传成功！")
    console.log("上传结果：", res.data)

    // 为避免频繁请求，可考虑使用防抖
    await fetchImages(currentPage.value)
  } catch (err) {
    console.error(err)
    ElMessage.error("上传出错")
  }
  return false // 仍然阻止默认上传行为
}

// 导出逻辑
const handleExport = () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要导出的项')
    return
  }

  ElMessageBox.alert(
      `以下图片已导出：\n${selectedNames.value.join(', ')}`,
      '导出成功',
      {
        confirmButtonText: '确定'
      }
  )
}

// 删除逻辑
const handleDelete = () => {
  if (selectedNames.value.length === 0) {
    ElMessage.warning('请先选择要删除的项')
    return
  }

  ElMessageBox.confirm(
      `确认删除以下图片？\n${selectedNames.value.join(', ')}`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
  )
      .then(async () => {
        try {
          // 并发删除选中的所有图像
          await Promise.all(
              selectedIds.value.map(id => deleteImageApi(id))
          )
          ElMessage.success('删除成功')
          await fetchImages(currentPage.value)
          selectedIds.value = []
          selectedNames.value = []
        } catch (error) {
          console.error(error)
          ElMessage.error('删除失败，请稍后再试')
        }
      })
      .catch(() => {
        ElMessage.info('已取消删除')
      })
}

const handleCheckboxChange = (checked, id, name) => {
  if (checked) {
    // 选中时添加
    selectedIds.value.push(id)
    selectedNames.value.push(name)
  } else {
    // 取消选中时移除
    const idIndex = selectedIds.value.indexOf(id)
    if (idIndex !== -1) {
      selectedIds.value.splice(idIndex, 1)
      selectedNames.value.splice(idIndex, 1)
    }
  }
}
const toggleSelection = (id, name) => {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter(itemId => itemId !== id)
    selectedNames.value = selectedNames.value.filter(itemName => itemName !== name)
  } else {
    selectedIds.value.push(id)
    selectedNames.value.push(name)
  }
}
// 检测跳转
const detectDialog = (id, name) => {
  sessionStorage.setItem("image_name", name);
  router.push({ name: 'DamageAdd', params: { id: id } })
}
// 查看详情跳转
const viewDetail = (id, name) => {
  sessionStorage.setItem("image_name", name);
  router.push({ name: 'DamageDetail', params: { id: id } })
}
const openImage = (url) => {
  if (url) {
    window.open(url, '_blank')   // ✅ 新建标签页打开图片
  }
}
</script>

<style scoped>
.project-detail-container {
  padding: 20px;
  background-color: rgba(34, 34, 34, 0.85);
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.title {
  color: #F8EBCB;
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 20px;
}

.button-group {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 15px;
  gap: 10px;
}

.table-header,
.table-row {
  color: #FFFFFF;
  display: grid;
  grid-template-columns: 0.3fr 0.4fr 1fr 1.5fr 4fr 2fr 2fr;
  background-color: rgba(50, 50, 50, 0.9);
  padding: 12px 10px;
  border-radius: 10px;
  margin-bottom: 10px;
  align-items: center;
  transition: all 0.2s ease;
}

.table-header {
  color: #F8EBCB;
  font-weight: bold;
  font-size: 16px;
  background-color: transparent;
  grid-template-columns: 0.3fr 0.4fr 1fr 1.5fr 4fr 2fr 2fr;
}
.table-header > div:nth-child(2),
.table-header > div:nth-child(3),
.table-header > div:nth-child(6),
.table-header > div:nth-child(7),
.table-row > div:nth-child(2),
.table-row > div:nth-child(3),
.table-row > div:nth-child(6),
.table-row > div:nth-child(7) {
  text-align: center;
}
.table-row:hover {
  background-color: #424242;
  transform: scale(1.01);
  cursor: pointer;
}

.table-cell {
  padding: 4px 8px;
}

.thumb {
  width: 100px;
  height: 60px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #ddd;
  transition: transform 0.3s ease;
}

.thumb:hover {
  transform: scale(1.05);
}

.el-button {
  font-size: 13px;
}
/* 搜索按钮样式 - 黑金主题 */

.buttons-1-btn,
.button-2-btn{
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

.buttons-1-btn:hover,
.button-2-btn:hover {
  /* 悬停时加深金色 */
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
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

</style>
