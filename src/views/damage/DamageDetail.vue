<template>
  <div class="damage-detail-container">
    <div class="main-management">
      <!-- 标题与时间 -->
      <div class="header">
        <div class="imageTitle">{{ mainData.title }}</div>
        <div class="subtitle">
          所属项目：{{ mainData.location }} ｜ 检测时间：{{ mainData.date }}
        </div>

      </div>

      <!-- 主图 -->
      <div class="overview-section">
        <img class="main-image" :src="mainData.image" @click="openImage(mainData.image)" alt="" />
        <img class="main-image" :src="mainData.image" @click="openImage(mainData.image)" alt="" />
        <img class="main-image" :src="mainData.image" @click="openImage(mainData.image)" alt="" />
      </div>

      <!-- 图例 -->
      <div class="legend">
        <div class="legend-items">
          <span class="legend-item blue">缺损</span>
          <span class="legend-item green">开裂</span>
          <span class="legend-item yellow">附生</span>
          <span class="legend-item red">泛碱</span>
        </div>
      </div>
      <div class="gap">

      </div>
      <!-- 检测报告文本 + 检测配置 -->
      <div class="overview-texts">
        <div class="description">
          <div class="overview-title">检测参数配置：</div>
          <!-- 材料类型 -->
          <div class="description-item">
            <p class="description-label">材料类型：</p>
          </div>
          <!-- 换算比例系数 -->
          <div class="description-item">
            <p class="description-label">换算比例系数：</p>
          </div>
          <!-- 面积单位 + 距离单位 -->
          <div class="description-item">
            <p class="description-label">面积单位：</p>
          </div>
          <div class="description-item">
            <p class="description-label">距离单位：</p>
          </div>
          <!-- 检测置信度 -->
          <div class="description-item">
            <p class="description-label">检测置信度阈值：</p>
          </div>
          <!-- 分块形状 - 行列输入 -->
          <div class="description-item">
            <p class="description-label">分块形状：</p>
          </div>
        </div>
        <div class="overview-text">
          <div class="overview-title">{{ mainData.summaryTitle }}</div>
          <p v-for="(desc, idx) in mainData.summaryContent" :key="idx" style="color: #FFFFFF">{{ desc }}</p>
        </div>
      </div>

    </div>

    <div class="gap"></div>
    <!-- 表格 -->
    <div class="table-wrapper">
      <!-- 表头 -->
      <div class="table-header">
        <div class="table-cell check"></div>
        <div class="table-cell id">损伤ID</div>
        <div class="table-cell level">损伤等级</div>
        <div class="table-cell size">损伤描述</div>
        <div class="table-cell image">形态</div>
        <div class="table-cell strategy">修复策略</div>
      </div>
      <!-- 表格内容 -->
      <div
          class="table-row"
          v-for="(item, index) in tableData"
          :key="item.id"
          @click="toggleSelection(item.id)"
      >
        <!-- 复选框 -->
        <div class="table-cell check" @click.stop>
          <el-checkbox
              :model-value="selectedIds.includes(item.id)"
              @change="handleCheckboxChange($event, item.id)"
          />
        </div>

        <!-- 损伤ID -->
        <div class="table-cell index">{{ item.id }}</div>
        <!-- 损伤等级 -->
        <div class="table-cell damage">{{ item.level }}</div>
        <!-- 损伤描述 -->
        <div class="table-cell time">{{ item.discretion }}</div>
        <!-- 形态 -->
        <div class="table-cell image">
          <img :src="item.shapeImage" class="thumb" />
        </div>
        <!-- 修复策略 -->
        <div class="table-cell time">{{ item.strategy }}</div>
      </div>
      <!-- 按钮 -->
      <div class="action-buttons">
        <el-button type="primary" @click="handleExport">导出</el-button>
        <el-button type="danger" @click="handleDelete">删除</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {useRoute} from "vue-router";
const route = useRoute()
// 获取 imageId（从路由参数）
const imageId = route.params.id
const mainData = ref({
  title: sessionStorage.getItem("image_name") + "检测结果",
  location: sessionStorage.getItem("project_name"),
  date: '2025/05/23',
  image: 'http://47.100.219.144:8080/media/ori_images/2025/09/07/2922.jpeg',
  summaryTitle: '检测概述：',
  summaryContent: [
    '待检测'
  ]
})
let isDetectDialogShow = ref(false)
const tableData = ref([
  {
    id: '开裂-1',
    level: '重度',
    discretion: '5cm',
    shapeImage: '/shape1.jpg',
    strategy: '立即更换'
  },
  {
    id: '凹陷-1',
    level: '中度',
    discretion: '3cm',
    shapeImage: '/shape2.jpg',
    strategy: '定期监测'
  },
  {
    id: '刻痕-1',
    level: '轻度',
    discretion: '1cm',
    shapeImage: '/shape3.jpg',
    strategy: '无需行动'
  }
])
// 被选中的 id 列表
const selectedIds = ref([])

const handleCheckboxChange = (checked, id) => {
  if (checked) {
    selectedIds.value.push(id)
  } else {
    selectedIds.value = selectedIds.value.filter(itemId => itemId !== id)
  }
}
const toggleSelection = (id) => {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter(itemId => itemId !== id)
  } else {
    selectedIds.value.push(id)
  }
}

const handleExport = () => {
  if (selectedIds.value.length === 0) {
    ElMessageBox.alert('请先选择要导出的记录。')
    return
  }
  ElMessageBox.alert(
      `以下ID已导出：\n${selectedIds.value.join(', ')}`,
      '导出成功',
      {
        confirmButtonText: '确定'
      }
  )
}

const handleDelete = () => {
  if (selectedIds.value.length === 0) {
    ElMessageBox.alert('请先选择要删除的记录。')
    return
  }
  ElMessageBox.confirm(`确定删除以下ID的记录？\n${selectedIds.value.join(', ')}`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
}
const openImage = (url) => {
  if (url) {
    window.open(url, '_blank')   // ✅ 新建标签页打开图片
  }
}
</script>

<style scoped>
.main-management {
  padding: 20px;
  background-color: rgba(34, 34, 34, 0.85);
  border-radius: 8px; /* 圆角效果，数值可调整 */
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}
.damage-detail-container {
  padding: 20px;
  font-family: "Helvetica Neue", sans-serif;
}

.header .imageTitle {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 4px;
  color: #F8EBCB;
}

.header .subtitle {
  color: #666;
  margin-bottom: 20px;
}

.overview-section {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}
.description {
  flex: 1;
  font-size: 14px;
  color: #FFFFFF;
}
.overview-texts {
  display: grid;
  grid-template-columns:1fr 2fr;
}
.main-image {
  width: 30%;
  height: auto;
  border-radius: 6px;
  object-fit: cover;
}

.overview-text {
  flex: 1;
  font-size: 14px;
}

.overview-title {
  font-weight: bold;
  margin-bottom: 8px;
  color: #F8EBCB;
}
.legend {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  font-size: 14px;
  justify-content: space-between; /* 左右分开 */
  align-items: center;           /* 垂直居中 */
}
.legend-items {
  display: flex;
  gap: 12px; /* 图例之间留点间距 */
}
.legend-item {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 4px;
  color: white;
  font-weight: bold;
}
.legend-item.blue {
  background-color: #409EFF;
}

.legend-item.green {
  background-color: #67C23A;
}

.legend-item.yellow {
  background-color: #E6A23C;
}

.legend-item.red {
  background-color: #F56C6C;
}

.table-wrapper {
  padding: 20px;
  background-color: rgba(34, 34, 34, 0.85);
  border-radius: 8px; /* 圆角效果，数值可调整 */
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.table-header,
.table-row {
  color: #FFFFFF;
  display: grid;
  grid-template-columns: 0.3fr 0.8fr 1fr 1fr 4fr 4fr;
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
  grid-template-columns: 0.3fr 0.8fr 1fr 1fr 4fr 4fr;
}

.table-row:hover {
  background-color: #424242;
  transform: scale(1.01);
  cursor: pointer;
}

.table-cell {
  padding: 4px 8px;
}
.action-buttons {
  text-align: right;
  margin-top: 10px;
}
.gap {
  height: 40px;
}
.split-input .el-input-number {
  flex: 1; /* 行列数输入框也平分宽度 */
}
/* 下拉菜单-标题 */
.param-section :deep(.el-select__wrapper) {
  background-color: #2a2a2a !important;  /* 黑色背景 */
  border: 1px solid #F8EBCB !important;  /* 金色边框 */
  padding-left: 8px !important;
  padding-right: 8px !important;
  box-shadow: none !important; /* 去掉默认阴影 */
}

.param-section :deep(.el-select__placeholder) {
  color: #aaa !important; /* placeholder 浅灰色 */
}

.param-section :deep(.el-select__selection) {
  color: #F8EBCB !important; /* 已选文字金色 */
}

.param-section :deep(.el-select__caret) {
  color: #F8EBCB !important; /* 下拉箭头金色 */
}
/* 输入框 */
.param-section :deep(.el-input__wrapper) {
  background-color: #2a2a2a !important; /* 你要的背景色 */
  padding-left: 8px !important;  /* 根据需求调节 */
  padding-right: 8px !important;
  border: 1px solid #F8EBCB !important; /* 黑金主题的金色边框 */
  box-shadow: none !important; /* 去掉默认阴影 */
}

.param-section :deep(.el-input__inner) {
  color: #F8EBCB !important; /* 输入字体颜色 */
}

.param-section :deep(.el-input__inner::placeholder) {
  color: #aaa !important; /* placeholder 字体颜色 */
}

/* 下拉菜单-标题 */
.input-small :deep(.el-select__wrapper) {
  background-color: #2a2a2a !important;  /* 黑色背景 */
  border: 1px solid #F8EBCB !important;  /* 金色边框 */
  padding-left: 8px !important;
  padding-right: 8px !important;
  box-shadow: none !important; /* 去掉默认阴影 */
}

.input-small :deep(.el-select__placeholder) {
  color: #aaa !important; /* placeholder 浅灰色 */
}

.input-small :deep(.el-select__selection) {
  color: #F8EBCB !important; /* 已选文字金色 */
}

.input-small :deep(.el-select__caret) {
  color: #F8EBCB !important; /* 下拉箭头金色 */
}
/* 输入框 */
.input-small :deep(.el-input__wrapper) {
  background-color: #2a2a2a !important; /* 你要的背景色 */
  padding-left: 8px !important;  /* 根据需求调节 */
  padding-right: 8px !important;
  border: 1px solid #F8EBCB !important; /* 黑金主题的金色边框 */
  box-shadow: none !important; /* 去掉默认阴影 */
}

.input-small :deep(.el-input__inner) {
  color: #F8EBCB !important; /* 输入字体颜色 */
}

.input-small :deep(.el-input__inner::placeholder) {
  color: #aaa !important; /* placeholder 字体颜色 */
}

/* 搜索按钮样式 - 黑金主题 */
.detect-btn {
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
.detect-btn1 {
  /* 金色渐变背景 */
  background: linear-gradient(135deg, #F8EBCB, #d4b67f) !important;
  /* 文字使用深色 */
  color: #1a1a1a !important;
  border: none !important;
  transition: all 0.3s ease !important;
  border-radius: 4px !important;
  padding: 8px 16px !important;
}

.detect-btn:hover {
  /* 悬停时加深金色 */
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}
.file-input {
  display: none;
}

.param-item {
  display: flex;
  flex-direction: column;
  gap: 8px; /* 增大这个值可以增加提示词与输入框的间距（原5px） */
}
.split-input {
  display: flex;
  align-items: center;
  gap: 5px;
}

.split-label {
  color: #F8EBCB;
  font-size: 18px;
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

</style>
