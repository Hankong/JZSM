<template>
  <div class="container">
    <img
        class="background"
        alt="背景图片"
        src="../../assets/background.jpg"
        style="background-size: cover;
        background-repeat: no-repeat;
        background-position: center;
        background-attachment: fixed;
        opacity: 0.8;
        z-index: -1;"
    />
    <div class="box1">
      <!-- 标题区域 -->
      <div class="login_box">
        <h1 class= "title_logo">找回密码</h1>
      </div>

      <!-- 表单区域 -->
      <div class="form_container">
        <el-form
            ref="ruleFormRef"
            :model="ruleForm"
            :rules="rules"
            label-width="auto"
            class="demo-ruleForm"
            :size="formSize"
            status-icon
        >
          <el-form-item label="手机号：" prop="phone">
            <el-input v-model="ruleForm.phone">
              <template slot="append">
                <el-button
                    @click="phoneVerify"
                    class="verify-btn"
                >获取验证码</el-button>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item label="验证码：" prop="verification">
            <el-input v-model="ruleForm.verification" />
          </el-form-item>

          <el-form-item label="新密码：" prop="password">
            <el-input v-model="ruleForm.password" type="password" />
          </el-form-item>

          <el-form-item label="确认密码：" prop="confirm">
            <el-input v-model="ruleForm.confirm" type="password" />
          </el-form-item>
        </el-form>
      </div>
      <div class="input_box">
        <el-button
            @click="submitForm"
            class="custom-btn"
            style="display: block; font-size: 18px"
        >
          确认修改
        </el-button>
      </div>
      <!-- 返回登录按钮 -->
      <div class="input_box">
        <el-button
            @click="login"
            class="custom-btn"
            style="display: block; font-size: 18px"
        >
          返回登录
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { ElMessage } from "element-plus";

export default {
  data() {
    return {
      formSize: 'default',
      ruleForm: {
        phone: '',
        verification: '',
        password: '',
        confirm: ''
      },
      rules: {
        phone: [
          { required: true, message: '请输入手机号！', trigger: 'blur' },
          { validator: this.checkPhone, trigger: 'blur' },
          { min: 11, max: 11, message: '请输入11位的手机号！', trigger: 'blur' }
        ],
        verification: [
          { required: true, message: '请输入验证码！', trigger: 'blur' },
          { validator: this.checkVer, trigger: 'blur' },
          { min: 4, max: 4, message: '请输入4位的验证码！', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码！', trigger: 'blur' },
          { min: 6, max: 20, message: '密码长度为6到20！', trigger: 'blur' }
        ],
        confirm: [
          { required: true, message: '请确认密码！', trigger: 'blur' },
          { min: 6, max: 20, message: '密码长度为6到20！', trigger: 'blur' },
          { validator: this.validatePass, trigger: 'blur' }
        ]
      }
    };
  },
  methods: {
    login() {
      this.$router.push({ path: "/" });
    },
    validatePass(rule, value, callback) {
      if (value === '') {
        callback(new Error('请输入二次密码！'));
      } else if (value !== this.ruleForm.password) {
        callback(new Error('两次密码不一致!'));
      } else {
        callback();
      }
    },
    checkPhone(rule, value, callback) {
      const phoneRegex = /^1[3-9]\d{9}$/;
      setTimeout(() => {
        if (!phoneRegex.test(value)) {
          callback(new Error('手机号格式错误！'));
        } else {
          callback();
        }
      }, 1000);
    },
    checkVer(rule, value, callback) {
      const verRegex = /^\d{4}$/;
      setTimeout(() => {
        if (!verRegex.test(value)) {
          callback(new Error('验证码格式错误！'));
        } else {
          callback();
        }
      }, 1000);
    },
    submitForm() {
      this.$refs.ruleFormRef.validate((valid, fields) => {
        if (valid) {
          ElMessage({
            message: '密码修改成功',
            type: 'success'
          });
          // 实际应用中添加修改密码的API调用
          setTimeout(() => {
            this.$router.push({ path: "/" });
          }, 1000);
        } else {
          console.log('error submit!', fields);
        }
      });
    },
    phoneVerify() {
      if (!this.ruleForm.phone) {
        ElMessage({
          message: '手机号不能为空',
          type: 'warning'
        });
        return;
      }
      const phoneRegex = /^1[3-9]\d{9}$/;
      if (!phoneRegex.test(this.ruleForm.phone)) {
        ElMessage({
          message: '手机号格式不正确',
          type: 'warning'
        });
      } else {
        // 实际应用中添加获取验证码的API调用
        ElMessage({
          message: '验证码已发送',
          type: 'success'
        });
      }
    }
  }
};
</script>

<style scoped>
.container {
  height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.background {
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 1;
  position: absolute;
  top: 0;
  left: 0;
}

.box1 {
  width: 800px;
  background-color: #222222;
  border-radius: 6px;
  opacity: 0.8;
  z-index: 2;
  padding: 40px 20px; /* 使用内边距代替固定高度 */
  box-sizing: border-box; /* 确保内边距不增加总宽度 */
}

.login_box {
  width: 100%;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form_container {
  width: 100%;
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.demo-ruleForm {
  width: 300px; /* 与登录页输入框宽度保持一致 */
  color: #F8EBCB; /* 表单文字颜色 */
}

/* 表单项样式调整 */
.el-form-item {
  margin-bottom: 15px;
}

.el-form-item__label {
  color: #F8EBCB !important; /* 标签文字颜色 */
}

.el-input__inner,
.el-input-password__inner {
  background-color: rgba(255, 255, 255, 0.1) !important;
  border-color: #F8EBCB !important;
  color: #ffffff !important;
}

/* 获取验证码按钮样式 */
.verify-btn {
  font-size: 12px;
  width: 80px;
  height: 32px;
  color: #222222 !important;
  background-color: #F8EBCB !important;
  border: none !important;
  transition: all 0.3s ease !important;
}

.verify-btn:hover {
  background-color: #ffffff !important;
}

/* 输入框聚焦样式 */
.el-input__inner:focus,
.el-input-password__inner:focus {
  border-color: #ffffff !important;
  box-shadow: 0 0 0 2px rgba(248, 235, 203, 0.2) !important;
}

/* 提交按钮容器 */
.submit-btn-container {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

/* 提交按钮样式 */
.submit-btn {
  font-size: 18px;
}

/* 输入框容器样式 */
.input_box {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 10px 0; /* 减小上下间距为10px */
}

/* 自定义按钮样式 - 与登录页保持一致 */
.el-button.custom-btn {
  width: 30%;
  background: transparent !important;
  color: #F8EBCB !important;
  border: none !important;
  padding: 10px 20px !important;
  transition: all 0.3s ease !important;
  display: block;
}

.el-button.custom-btn:hover {
  background: linear-gradient(90deg,
  rgba(248, 235, 203, 0),
  rgba(248, 235, 203, 0.8),
  rgba(248, 235, 203, 0)
  ) !important;
  color: #FFFFFF !important;
  cursor: pointer;
}
.title_logo {
  font-size: 40px;
  background: linear-gradient(to bottom, #ffffff, #F8EBCB);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
</style>
