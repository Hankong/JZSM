<template>
  <div class="damage-add-container">
    <!-- 标题 -->
    <h2 class="title">{{title}}</h2>

    <div class="upload-section">
      <!-- 上传点云照片 -->
      <input
          type="file"
          accept="image/png,image/jpeg"
          @change="handleCloudUpload"
          class="file-input"
          id="cloudUpload"
      />
      <!-- 自定义按钮 -->
      <label for="cloudUpload" class="custom-btn">上传点云图片并绑定</label>
      <!-- 显示绑定后的点云图像 -->
      <div v-if="cloudImageUrl" class="preview">
        <img :src="cloudImageUrl" alt="点云图像" class="preview-img" />
      </div>
    </div>

    <!-- 参数设置 -->
    <div class="param-section">
      <!-- 材料类型 -->
      <div class="param-item">
        <label class="param-label">材料类型</label>
        <el-select v-model="materialType" placeholder="请选择材料类型" class="param-input">
          <el-option label="水磨石" value="水磨石" />
          <el-option label="拉毛" value="拉毛" />
          <el-option label="清水砖面" value="清水砖面" />
          <el-option label="石材" value="石材" />
        </el-select>
      </div>

      <!-- 换算比例系数 -->
      <div class="param-item">
        <label class="param-label">换算比例系数</label>
        <el-input v-model="ratio" placeholder="输入换算比例系数" class="param-input" />
      </div>

      <!-- 面积单位 + 距离单位 -->
      <div class="param-item">
        <label class="param-label">面积单位(可选)</label>
        <el-input v-model="areaUnit" placeholder="输入面积单位" class="param-input" />
      </div>

      <div class="param-item">
        <label class="param-label">距离单位(可选)</label>
        <el-input v-model="distanceUnit" placeholder="输入距离单位" class="param-input" />
      </div>

      <!-- 检测置信度 -->
      <div class="param-item">
        <label class="param-label">检测置信度阈值</label>
        <el-input v-model="confidence" placeholder="检测置信度阈值" class="param-input" />
      </div>
      <div>

      </div>
      <!-- 分块形状 - 行列输入 -->
      <div class="param-item">
        <label class="param-label">分块形状</label>
        <div class="split-input">
          <el-input-number v-model="splitRow" :min="1" label="行数" />
          <span class="split-label">×</span>
          <el-input-number v-model="splitCol" :min="1" label="列数" />
        </div>
      </div>
    </div>

    <!-- 检测按钮 -->
    <div class="action-section">
      <el-button type="primary" class="detect-btn">开始检测</el-button>
    </div>

    <!-- 检测结果 -->
    <div class="result-section">
      <div class="result-left">
        <h3 class="subtitle">检测结果：</h3>
        <img src="../../assets/home.jpg" alt="检测结果图片" class="result-image" />
      </div>

      <div class="result-right">
        <h3 class="subtitle">检测信息输出：</h3>
        <div class="info-box">
          <p>裂缝2条，缺损1处</p>
          <p>面积：0.34㎡</p>
          <p>材料类型：石材</p>
        </div>

        <div class="result-actions">
          <el-input v-model="resultId" placeholder="输入序号" class="input-small" />
          <el-input v-model="resultType" placeholder="输入材料类别" class="input-small" />
          <div class="buttons">
            <el-button type="danger">删除</el-button>
            <el-button type="success">添加</el-button>
            <el-button type="primary">保存</el-button>
            <el-button type="warning">导出</el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import {ElMessage} from "element-plus";
import {useRoute} from "vue-router";
import {uploadCloudImage} from '@/api'
const route = useRoute()

const title = sessionStorage.getItem("image_name") || "检测详情"
const materialType = ref("水磨石");
const ratio = ref("");
const confidence = ref(0.5);
const areaUnit = ref();
const distanceUnit = ref();
// 分块形状
const splitRow = ref(1);
const splitCol = ref(1);
// 结果
const resultId = ref("");
const resultType = ref("");
// 响应式变量存储点云图像路径
const cloudImageUrl = ref(null)
// 处理文件上传
const handleCloudUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  try {
    // 从路由参数获取原始图像ID
    const originalImageId = route.params.id

    const res = await uploadCloudImage(originalImageId, file)

    cloudImageUrl.value = res.data.cloud_image_path // 后端返回的点云图像路径
    ElMessage.success(res.data.message || "点云图片上传并绑定成功")
  } catch (error) {
    if (error.response) {
      console.error("上传失败:", error.response.data)
      ElMessage.error(error.response.data.message || "上传失败")
    } else {
      console.error("请求异常:", error)
      ElMessage.error("请求异常")
    }
  }
}
</script>

<style scoped>
.damage-add-container {
  padding: 20px;
  background-color: rgba(34, 34, 34, 0.85);
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  color: #fff;
}

.title {
  color: #F8EBCB;
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 20px;
  margin-left: 20px;
}

.upload-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-color: rgba(50, 50, 50, 0.9);
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.upload-block {
  width: 100%;
}

.file-input {
  color: #F8EBCB;
}

.upload-tip {
  font-size: 14px;
  color: #ccc;
}

.param-section {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-bottom: 20px;
  background-color: rgba(50, 50, 50, 0.9);
  padding: 15px;
  border-radius: 10px;
}

.param-label {
  color: #aaa; /* 白色文字，与深色背景对比 */
  font-size: 14px;
  line-height: 1.2;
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

.action-section {
  text-align: center;
  margin-bottom: 20px;
}

.detect-btn {
  background: linear-gradient(135deg, #F8EBCB, #d4b67f) !important;
  color: #1a1a1a !important;
  border: none !important;
  padding: 10px 20px !important;
  font-size: 16px !important;
  border-radius: 6px !important;
}

.result-section {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin-top: 20px;
}

.result-left,
.result-right {
  flex: 1;
  background: rgba(50, 50, 50, 0.7);
  padding: 15px;
  border-radius: 10px;
}

.subtitle {
  color: #F8EBCB;
  font-size: 18px;
  margin-bottom: 10px;
}

.result-image {
  width: 100%;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.info-box {
  background: #222;
  border: 1px solid #555;
  border-radius: 8px;
  padding: 10px;
  min-height: 150px;
  margin-bottom: 15px;
}

.result-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.input-small {
  width: 100%;
}

.buttons {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  width: 50%;
  margin: 0 auto; /* 水平居中 */
}

/* 下拉菜单-标题 */
.upload-section :deep(.el-select__wrapper) {
  background-color: #2a2a2a !important;  /* 黑色背景 */
  border: 1px solid #F8EBCB !important;  /* 金色边框 */
  padding-left: 8px !important;
  padding-right: 8px !important;
  box-shadow: none !important; /* 去掉默认阴影 */
}

.upload-section :deep(.el-select__placeholder) {
  color: #aaa !important; /* placeholder 浅灰色 */
}

.upload-section :deep(.el-select__selection) {
  color: #F8EBCB !important; /* 已选文字金色 */
}

.upload-section :deep(.el-select__caret) {
  color: #F8EBCB !important; /* 下拉箭头金色 */
}
/* 输入框 */
.upload-section :deep(.el-input__wrapper) {
  background-color: #2a2a2a !important; /* 你要的背景色 */
  padding-left: 8px !important;  /* 根据需求调节 */
  padding-right: 8px !important;
  border: 1px solid #F8EBCB !important; /* 黑金主题的金色边框 */
  box-shadow: none !important; /* 去掉默认阴影 */
}

.upload-section :deep(.el-input__inner) {
  color: #F8EBCB !important; /* 输入字体颜色 */
}

.upload-section :deep(.el-input__inner::placeholder) {
  color: #aaa !important; /* placeholder 字体颜色 */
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
  width: 15%;
  letter-spacing: 0.5em;
}

.detect-btn:hover {
  /* 悬停时加深金色 */
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}
.file-input {
  display: none;
}
.custom-btn {
   /* 金色渐变背景 */
   background: linear-gradient(135deg, #F8EBCB, #d4b67f) !important;
   /* 文字使用深色 */
   color: #1a1a1a !important;
   border: none !important;
   margin-left: 10px !important;
   transition: all 0.3s ease !important;
   border-radius: 4px !important;
   padding: 8px 16px !important;
   width: 150px;
 }
.custom-btn:hover {
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}
.folder-info {
  margin-top: 10px;
  font-size: 14px;
  color: #ccc;
}
</style>
