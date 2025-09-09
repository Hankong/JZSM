<template>
  <div class="layout">
    <Sidebar />
    <div class="main-content">

      <!-- 标题图片容器 - 调整后样式 -->
      <div class="title-image-container" >
        <div class="title-image-container-2">
          建筑饰面智能诊断系统
        </div>
      </div>
      <router-view class="router-view-content" />
    </div>
  </div>
</template>

<script>
import Sidebar from "@/components/Sidebar.vue";

export default {
  name: "HomeLayout",
  components: {
    Sidebar
  }
};
</script>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  position: relative;
  overflow: hidden; /* 防止容器溢出 */
}

/* 背景图样式 */
.layout::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('@/assets/home1.jpg');
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  background-attachment: fixed;
  opacity: 0.8;
  z-index: -1;
}

.main-content {
  flex: 1;
  overflow: auto;
  position: relative;
  /* 移除顶部内边距，确保容器能紧贴顶部 */
}

/* 标题容器：上左紧贴屏幕，右下角缺口带边框 */
.title-image-container {
  width: 68.2%; /* 页面宽度的0.318 */
  height: 7%;
  background-color: #F8EBCB; /* 深黑色背景 */
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  font-size: 40px;
  letter-spacing: 3px; /* 增加3px字间距 */
  color: #F8EBCB;
  /* 关键：上左紧贴屏幕 */
  position: absolute;
  top: 0;
  left: 15.9%;
  /* 多边形形状 */
  clip-path: polygon(0 0, 100% 0, 100% 68.2%, 86% 98%, 85% 99%, 83% 99.5%, 82% 99%, 18% 99%, 17% 99.5%, 16% 99%, 14% 98%, 0 68.2%);
}

/* 路由视图内容样式 */
.router-view-content {
  margin-left: 60px;
  margin-right: 30px;
  margin-top: 180px; /* 调整内容位置，避免被标题容器遮挡 */
  border-radius: 8px;
}
.title-image-container-2 {
  width: 96%;
  height: 90%;
  background-color: #343434; /* 深黑色背景 */
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  letter-spacing: 3px; /* 增加3px字间距 */
  color: #F8EBCB;
  /* 关键：上左紧贴屏幕 */
  position: absolute;
  top: 0;
  /* 多边形形状 */
  clip-path: polygon(0 0, 100% 0, 100% 68.2%, 86% 98%, 85% 99%, 83% 99.5%, 82% 99%, 18% 99%, 17% 99.5%, 16% 99%, 14% 98%, 0 68.2%);
}
</style>
