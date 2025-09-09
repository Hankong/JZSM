<template>
  <div class="container">
    <!-- 背景图 -->
    <img
        class="background"
        alt="背景图片"
        src="../../assets/background.jpg"
    />

    <div class="box">
      <div class="login_box">
        <h1 class="title_logo">用户注册</h1>
      </div>

      <div class="form_container">
        <el-form
            ref="ruleFormRef"
            :model="ruleForm"
            :rules="rules"
            label-width="auto"
            class="demo-ruleForm"
            size="default"
            status-icon
        >
          <!-- 姓名 -->
          <el-form-item label="姓名：" prop="username">
            <el-input v-model="ruleForm.username" />
          </el-form-item>

          <!-- 账号 -->
          <el-form-item label="账号：" prop="account">
            <el-input v-model="ruleForm.account" />
          </el-form-item>

          <!-- 密码 -->
          <el-form-item label="密码：" prop="password">
            <el-input v-model="ruleForm.password" type="password" />
          </el-form-item>

          <!-- 确认密码 -->
          <el-form-item label="确认密码：" prop="password_confirm">
            <el-input v-model="ruleForm.password_confirm" type="password" />
          </el-form-item>

          <!-- 手机号 -->
          <el-form-item label="手机号：" prop="phone">
            <el-input v-model="ruleForm.phone" />
          </el-form-item>
        </el-form>
      </div>

      <!-- 注册按钮 -->
      <div class="input_box">
        <el-button @click="submitForm" class="custom-btn" style="font-size: 18px">
          注册
        </el-button>
      </div>

      <!-- 返回登录按钮 -->
      <div class="input_box">
        <el-button @click="login" class="custom-btn" style="font-size: 18px">
          返回登录
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { signUp } from "@/api";
import axios from "axios";
const router = useRouter();
const ruleFormRef = ref();

const ruleForm = reactive({
  username: "",
  account: "",
  phone: "",
  password: "",
  password_confirm: ""
});

const rules = {
  username: [
    { required: true, message: "请输入用户名！", trigger: "blur" },
    { min: 3, max: 20, message: "用户名长度为3到20！", trigger: "blur" }
  ],
  account: [
    { required: true, message: "请输入账号！", trigger: "blur" },
    { min: 3, max: 20, message: "账号长度为3到20！", trigger: "blur" }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号！", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码！", trigger: "blur" },
    { min: 6, max: 20, message: "密码长度为6到20！", trigger: "blur" }
  ],
  password_confirm: [
    {
      required: true,
      message: "请确认密码！",
      trigger: "blur"
    },
    {
      validator: (_, value, callback) => {
        if (!value) {
          callback(new Error("请输入二次密码！"));
        } else if (value !== ruleForm.password) {
          callback(new Error("两次密码不一致！"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ]
};

// 返回登录
const login = () => {
  router.push({ name: "login" });
};

// 提交注册
const submitForm = () => {
  ruleFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const res = await signUp( {
          username: ruleForm.username,
          account: ruleForm.account,
          password: ruleForm.password,
          password_confirm: ruleForm.password_confirm,
          phone: ruleForm.phone
        });
        console.log(res)
        console.log("接口1：", res.data)
        ElMessage.success("注册成功！即将跳转到登录页");
        setTimeout(() => {
          router.push({ name: "login" });
        }, 1500);
      } catch (e) {
        console.log(e)
      }
    } else {
      ElMessage.error("请输入正确的信息！");
    }
  });
};
</script>

<style scoped>
.container {
  height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.background {
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 1;
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0.8;
}

.box {
  width: 800px;
  background-color: #222222;
  border-radius: 6px;
  opacity: 0.8;
  z-index: 2;
  padding: 40px 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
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
  width: 300px;
  color: #F8EBCB;
}

.el-form-item {
  margin-bottom: 15px;
}

.el-form-item__label {
  color: #F8EBCB !important;
}

.el-input__inner,
.el-input-password__inner {
  background-color: rgba(255, 255, 255, 0.1) !important;
  border-color: #F8EBCB !important;
  color: #ffffff !important;
}

.el-input__inner:focus,
.el-input-password__inner:focus {
  border-color: #ffffff !important;
  box-shadow: 0 0 0 2px rgba(248, 235, 203, 0.2) !important;
}

.input_box {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 10px 0;
}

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
  background: linear-gradient(
      90deg,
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
