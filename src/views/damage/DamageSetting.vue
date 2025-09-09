<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 下拉选项
const damageOptions = ref(['严重', '中等', '轻微']);

// 开裂参数
const crackDamage = ref('严重');
const crackLength = ref('');
const crackWidth = ref('');

// 缺损参数
const defectDamage = ref('严重');
const defectLength = ref('');
const defectWidth = ref('');

// 附生参数
const adhesionDamage = ref('严重');
const adhesionLength = ref('');
const adhesionWidth = ref('');

// 提交逻辑
const handleSubmit = () => {
  // 简单校验：长度/宽度需为数字且≥0
  const validateNumber = (value, name) => {
    if (isNaN(value) || value < 0) {
      ElMessage.error(`${name} 需为非负数字`);
      return false;
    }
    return true;
  };

  // 校验所有参数
  if (
      !validateNumber(crackLength.value, '开裂长度') ||
      !validateNumber(crackWidth.value, '开裂宽度') ||
      !validateNumber(defectLength.value, '缺损长度') ||
      !validateNumber(defectWidth.value, '缺损宽度') ||
      !validateNumber(adhesionLength.value, '附生长度') ||
      !validateNumber(adhesionWidth.value, '附生宽度')
  ) {
    return;
  }

  // 组装提交数据
  const submitData = {
    crack: {
      damage: crackDamage.value,
      length: crackLength.value,
      width: crackWidth.value
    },
    defect: {
      damage: defectDamage.value,
      length: defectLength.value,
      width: defectWidth.value
    },
    adhesion: {
      damage: adhesionDamage.value,
      length: adhesionLength.value,
      width: adhesionWidth.value
    }
  };

  // 模拟接口请求
  console.log('提交参数：', submitData);

  // 显示成功消息
  ElMessage.success({
    message: '参数提交成功！',
    duration: 3000,
    showClose: true
  });
};

// 重置逻辑
const handleReset = () => {
  crackDamage.value = '严重';
  crackLength.value = '';
  crackWidth.value = '';

  defectDamage.value = '严重';
  defectLength.value = '';
  defectWidth.value = '';

  adhesionDamage.value = '严重';
  adhesionLength.value = '';
  adhesionWidth.value = '';

  ElMessage.info({
    message: '所有参数已重置为默认值',
    duration: 2000
  });
};
</script>

<template>
  <div class="app-container">
    <div class="parameter-setting">
      <div class="setting-header">
        <div class="setting-title">
          <i class="el-icon-setting"></i>参数设置区域
        </div>
      </div>

      <div class="setting-content">
        <div class="setting-grid">
          <!-- 开裂设置 -->
          <div class="setting-card">
            <div class="card-header">
              <div class="card-icon crack-icon">
                <i class="el-icon-error"></i>
              </div>
              <div class="card-title">开裂参数设置</div>
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-warning-outline"></i>损伤程度
              </label>
              <el-select v-model="crackDamage" placeholder="选择损伤程度">
                <el-option  style="padding-left: 10px"
                    v-for="(option, index) in damageOptions"
                    :key="index"
                    :label="option"
                    :value="option"
                />
              </el-select>
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-edit"></i>长度(cm)
              </label>
              <el-input
                  v-model.number="crackLength"
                  placeholder="请输入开裂长度"
                  class="param-input"
                  type="number"
                  min="0"
              />
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-edit"></i>宽度(cm)
              </label>
              <el-input
                  v-model.number="crackWidth"
                  placeholder="请输入开裂宽度"
                  class="param-input"
                  type="number"
                  min="0"
              />
            </div>
          </div>

          <!-- 缺损设置 -->
          <div class="setting-card">
            <div class="card-header">
              <div class="card-icon defect-icon">
                <i class="el-icon-remove-outline"></i>
              </div>
              <div class="card-title">缺损参数设置</div>
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-warning-outline"></i>损伤程度
              </label>
              <el-select v-model="defectDamage" placeholder="选择损伤程度">
                <el-option  style="padding-left: 10px"
                    v-for="(option, index) in damageOptions"
                    :key="index"
                    :label="option"
                    :value="option"
                />
              </el-select>
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-edit"></i>长度(cm)
              </label>
              <el-input
                  v-model.number="defectLength"
                  placeholder="请输入缺损长度"
                  class="param-input"
                  type="number"
                  min="0"
              />
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-edit"></i>宽度(cm)
              </label>
              <el-input
                  v-model.number="defectWidth"
                  placeholder="请输入缺损宽度"
                  class="param-input"
                  type="number"
                  min="0"
              />
            </div>
          </div>

          <!-- 附生设置 -->
          <div class="setting-card">
            <div class="card-header">
              <div class="card-icon adhesion-icon">
                <i class="el-icon-copy-document"></i>
              </div>
              <div class="card-title">附生参数设置</div>
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-warning-outline"></i>损伤程度
              </label>
              <el-select v-model="adhesionDamage" placeholder="选择损伤程度">
                <el-option  style="padding-left: 10px"
                    v-for="(option, index) in damageOptions"
                    :key="index"
                    :label="option"
                    :value="option"
                />
              </el-select>
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-edit"></i>长度(cm)
              </label>
              <el-input
                  v-model.number="adhesionLength"
                  placeholder="请输入附生长度"
                  class="param-input"
                  type="number"
                  min="0"
              />
            </div>

            <div class="input-group">
              <label class="input-label">
                <i class="el-icon-edit"></i>宽度(cm)
              </label>
              <el-input
                  v-model.number="adhesionWidth"
                  placeholder="请输入附生宽度"
                  class="param-input"
                  type="number"
                  min="0"
              />
            </div>
          </div>
        </div>

        <div class="submit-area">
          <el-button type="primary" @click="handleSubmit">
            <i class="el-icon-check"></i> 提交修改
          </el-button>
          <el-button @click="handleReset">
            <i class="el-icon-refresh"></i> 重置参数
          </el-button>
        </div>

        <div class="footer-note">
          提示：请确保所有参数正确填写后再提交，重置操作将清除所有输入内容
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-container {
  padding: 20px;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.parameter-setting {
  background-color: rgba(34, 34, 34, 0.85);
  border-radius: 16px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  position: relative;
}

.setting-header {
  background: linear-gradient(135deg, rgba(38, 38, 38, 0.8),  rgba(58, 58, 58, 0.9));
  padding: 15px 20px;
  color: #F8EBCB;
}

.setting-title {
  font-size: 24px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

.setting-title i {
  margin-right: 12px;
  font-size: 26px;
}

.setting-content {
  padding: 40px;
}

.setting-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 30px;
}

.setting-card {
  background-color: rgba(50, 50, 50, 0.9);
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  transition: all 0.3s ease;
}

.setting-card:hover {
  transform: translateY(-5px);
  background-color: #424242;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 1px solid #F8EBCB;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 22px;
}

.crack-icon {
  background: rgba(231, 76, 60, 0.85);
  color: #e74c3c;
}
.defect-icon {
  background: rgba(241, 196, 15, 0.85);
  color: #f1c40f;
}
.adhesion-icon {
  background: rgba(46, 204, 113, 0.85);
  color: #2ecc71;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #F8EBCB;
}

.input-group {
  margin-bottom: 22px;
}
/* 下拉菜单-标题 */
.input-group :deep(.el-select__wrapper) {
  background-color: #2a2a2a !important;  /* 黑色背景 */
  border: 1px solid #F8EBCB !important;  /* 金色边框 */
  padding-left: 8px !important;
  padding-right: 8px !important;
  box-shadow: none !important; /* 去掉默认阴影 */
}

.input-group :deep(.el-select__placeholder) {
  color: #aaa !important; /* placeholder 浅灰色 */
}

.input-group :deep(.el-select__selection) {
  color: #F8EBCB !important; /* 已选文字金色 */
}

.input-group :deep(.el-select__caret) {
  color: #F8EBCB !important; /* 下拉箭头金色 */
}
/* 输入框 */
.input-group :deep(.el-input__wrapper) {
  background-color: #2a2a2a !important; /* 你要的背景色 */
  padding-left: 8px !important;  /* 根据需求调节 */
  padding-right: 8px !important;
  border: 1px solid #F8EBCB !important; /* 黑金主题的金色边框 */
  box-shadow: none !important; /* 去掉默认阴影 */
}

.input-group :deep(.el-input__inner) {
  color: #F8EBCB !important; /* 输入字体颜色 */
}

.input-group :deep(.el-input__inner::placeholder) {
  color: #aaa !important; /* placeholder 字体颜色 */
}
.input-label {
  font-size: 15px;
  color: #FFFFFF;
  margin-bottom: 10px;
  font-weight: 500;
  display: flex;
  align-items: center;
}

.input-label i {
  margin-right: 8px;
  font-size: 16px;
}

.el-select,
.el-input {
  width: 100%;
}

.param-input {
  margin-top: 5px;
}

.submit-area {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #F8EBCB;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.el-button {
  padding: 14px 36px;
  font-size: 16px;
  border-radius: 10px;
  transition: all 0.3s ease;
  font-weight: 500;
}

.el-button--primary {
  color: #1a1a1a;
  background: linear-gradient(135deg, #F8EBCB, #d4b67f);
  border: none;
}

.el-button--primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(245, 239, 207, 0.68);
}

.el-button:not(.el-button--primary) {
  background: #f0f4f8;
  border: 1px solid #dce4ec;
  color: #1a1a1a;
}

.el-button:not(.el-button--primary):hover {
  background: #e4edf5;
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(52, 152, 219, 0.2);
}

.footer-note {
  text-align: center;
  margin-top: 30px;
  font-size: 14px;
  color: #7f8c8d;
}

@media (max-width: 900px) {
  .setting-content {
    padding: 30px 20px;
  }

  .app-title {
    font-size: 28px;
  }
}

@media (max-width: 600px) {
  .setting-grid {
    grid-template-columns: 1fr;
  }

  .submit-area {
    flex-direction: column;
    gap: 15px;
  }

  .el-button {
    width: 100%;
  }
}
</style>