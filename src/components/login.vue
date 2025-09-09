<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { loginApi } from "@/api";

const router = useRouter();

// 响应式变量
const input_account = ref("");
const input_password = ref("");

// 登录方法
const login = async () => {
  if (input_account.value === "") {
    ElMessage.error("请输入账号");
    return;
  }
  if (input_password.value === "") {
    ElMessage.error("请输入密码");
    return;
  }

  try {
    const res = await loginApi({
      account: input_account.value,
      password: input_password.value,
    });
    ElMessage.success("登录成功");
    console.log(res.data);
    sessionStorage.setItem("token", res.data.access_token);
    sessionStorage.setItem("username", res.data.user.username);
    sessionStorage.setItem("permission_level", res.data.user.permission_level);
    await router.push({path: "/home"});
  } catch (err) {
    console.error(err);
  }

};

// 找回密码
const retrievePassword = () => {
  router.push({ name: "retrievePassword" });
};

// 注册
const signup = () => {
  router.push({ name: "signup" });
};
</script>

<template>
  <div class="container">
    <img
        class="background"
        alt="加载错误"
        src="../assets/background.jpg"
        style="background-size: cover;
        background-repeat: no-repeat;
        background-position: center;
        background-attachment: fixed;
        opacity: 0.8;
        z-index: -1;"
    />
    <div class="box">
      <div class="login_box">
        <div
            style="font-family: Arial; font-size: 40px;
          background: linear-gradient(to bottom, #ffffff, #F8EBCB);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;"
        >
          建筑饰面智能诊断系统
        </div>
      </div>
      <div class="input_box" style="margin-top: 50px">
        <el-input
            v-model="input_account"
            clearable
            placeholder="请输入账号"
            style="width: 300px"
        />
      </div>
      <div class="input_box">
        <el-input
            v-model="input_password"
            clearable
            show-password
            placeholder="请输入密码"
            style="width: 300px"
            @keyup.enter="login"
        />
      </div>
      <div class="input_box" style="margin-top: 50px">
        <el-button
            @click="login"
            class="custom-btn"
            style="display: block; margin-bottom: 10px; font-size: 18px"
        >
          登录
        </el-button>
      </div>
      <div class="input_box">
        <el-button
            @click="retrievePassword"
            class="custom-btn"
            style="display: block; margin-bottom: 10px; font-size: 18px"
        >
          找回密码
        </el-button>
      </div>
      <div class="input_box">
        <el-button
            @click="signup"
            class="custom-btn"
            style="display: block; margin-bottom: 10px; font-size: 18px"
        >
          免费注册
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.box {
  width: 800px;
  background-color: #222222;
  border-radius: 6px;
  opacity: 0.8;
  z-index: 2;
  padding: 40px 20px;
  box-sizing: border-box;
}
.input_box {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 10px 0;
}
.background {
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 1;
  position: absolute;
}
.login_box {
  width: 100%;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.el-button.custom-btn {
  width: 30%;
  background: transparent !important;
  color: #F8EBCB !important;
  border: none !important;
  padding: 10px 20px !important;
  transition: all 0.3s ease !important;
}
.el-button.custom-btn:hover {
  background: linear-gradient(
      90deg,
      rgb(248, 235, 203, 0),
      rgba(248, 235, 203, 0.8),
      rgb(248, 235, 203, 0)
  ) !important;
  color: #ffffff !important;
  cursor: pointer;
}
</style>
