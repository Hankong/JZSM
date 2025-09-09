<template>
  <div class="damage-detail-container">
    <div class="main-management">
      <!-- 标题与时间 -->
      <div class="header">
        <div class="title">{{ mainData.title }}</div>
        <div class="subtitle">
          检测地点：{{ mainData.location }} ｜ 拍摄时间：{{ mainData.date }}
        </div>
      </div>
      <!-- 表格 -->
      <div class="table-wrapper">
        <!-- 表头 -->
        <div class="table-header">
          <div class="table-cell check"></div>
          <div class="table-cell id">损伤ID</div>
          <div class="table-cell location">损伤部位</div>
          <div class="table-cell level">损伤等级</div>
          <div class="table-cell size">尺寸</div>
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
          <!-- 损伤部位 -->
          <div class="table-cell material">{{ item.location }}</div>
          <!-- 损伤等级 -->
          <div class="table-cell damage">{{ item.level }}</div>
          <!-- 尺寸 -->
          <div class="table-cell time">{{ item.size }}</div>
          <!-- 形态 -->
          <div class="table-cell image">
            <img :src="item.shapeImage" class="thumb" />
          </div>
          <!-- 修复策略 -->
          <div class="table-cell time">{{ item.strategy }}</div>
        </div>

    </div>

    </div>
    <div class="gap"></div>
    <div class="export-container">
      <h3 style="color: #F8EBCB">选择导出文件选项</h3>
      <div class="checkbox-group" style="color: #FFFFFF">
        <label>
          <input type="checkbox" v-model="selectedOptions" value="原图" /> 原图
        </label>
        <label>
          <input type="checkbox" v-model="selectedOptions" value="标定图" /> 标定图
        </label>
        <label>
          <input type="checkbox" v-model="selectedOptions" value="损伤记录" /> 损伤记录
        </label>
        <label>
          <input type="checkbox" v-model="selectedOptions" value="损伤形态图" /> 损伤形态图
        </label>
      </div>
      <div class="export-path">
        <label for="exportAddress" style="color: #F8EBCB">导出地址</label>
        <input type="text" id="exportAddress" v-model="exportPath" placeholder="请输入导出路径" />
      </div>
      <button class="export-btn" @click="handleExport">立即导出</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessageBox } from 'element-plus'

const mainData = ref({
  title: '损伤导出',
  location: '上海音乐厅',
  date: '2025/05/23',
  image: '/main.jpg',
  summaryTitle: '检测概述 1',
  summaryContent: [
    '开裂-1，长度: 32.42mm，宽度:10.22mm，中度损伤。',
    '缺损-1，面积: 0.0341㎡，重度损伤。'
  ]
})
const tableData = ref([
  {
    id: '开裂-1',
    location: '翼尖下缘',
    level: '重度',
    size: '5cm',
    shapeImage: '/shape1.jpg',
    strategy: '立即更换'
  },
  {
    id: '凹陷-1',
    location: '机身中部',
    level: '中度',
    size: '3cm',
    shapeImage: '/shape2.jpg',
    strategy: '定期监测'
  },
  {
    id: '刻痕-1',
    location: '尾翼左侧',
    level: '轻度',
    size: '1cm',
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

// 已选择的导出选项
const selectedOptions = ref(['原图']);
// 导出路径
const exportPath = ref('C:/导出/');

// 模拟导出操作，实际应结合后端接口等处理
const handleExport = () => {
  console.log('选择的导出选项：', selectedOptions.value);
  console.log('导出路径：', exportPath.value);
  // 这里可添加调用后端接口，传递参数进行文件导出的逻辑，比如使用fetch或axios
  alert('开始导出，请查看控制台日志');
};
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

.header .title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 4px;
  color: #F8EBCB;
}

.header .subtitle {
  color: #666;
  margin-bottom: 20px;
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
  grid-template-columns: 0.3fr 0.8fr 1.5fr 1fr 1fr 4fr 4fr;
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
  grid-template-columns: 0.3fr 0.8fr 1.5fr 1fr 1fr 4fr 4fr;
}

.table-row:hover {
  background-color: #424242;
  transform: scale(1.01);
  cursor: pointer;
}

.table-cell {
  padding: 4px 8px;
}
.gap {
  height: 40px;
}
.export-container {
  padding: 20px;
  background-color: rgba(34, 34, 34, 0.85);
}
.checkbox-group {
  margin-bottom: 15px;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  display: grid;
  width: 40%;
}
.checkbox-group label {
  display: block;
  margin-bottom: 8px;
  cursor: pointer;
}
.export-path {
  margin-bottom: 20px;
}
.export-path label {
  display: block;
  margin-bottom: 5px;
}
.export-path input {
  width: 100%;
  padding: 8px;
  border: 1px solid #F8EBCB !important; /* 黑金主题的金色边框 */
  border-radius: 4px;
  background-color: #2a2a2a !important; /* 你要的背景色 */
  color: #F8EBCB
}
.export-btn {
  /* 金色渐变背景 */
  background: linear-gradient(135deg, #F8EBCB, #d4b67f) !important;
  /* 文字使用深色 */
  color: #1a1a1a !important;
  border: none !important;
  transition: all 0.3s ease !important;
  border-radius: 4px !important;
  padding: 8px 16px !important;
  font-size: 14px;
  font-weight: bold;
}
.export-btn:hover {
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}
</style>
