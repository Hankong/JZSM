<script setup>

</script>

<template>
  <div id="app">
    <router-view />
  </div>
</template>

<style>
/* 🎨 1. el-select 外层输入框（多选模式下的背景） */
.el-select__wrapper {
  background-color: #2a2a2a !important; /* 输入框背景色 */
  color: #F8EBCB !important;              /* 输入框文字颜色 */
  border-radius: 5px !important;       /* 圆角可选 */
  /* 覆盖默认边框 */
  border: 1px solid #F8EBCB !important;
  box-shadow: none !important;  /* 可能还需要把阴影去掉 */
}

/* 🎨 2. 已选中的标签样式（tag） */
.el-tag.is-closable.el-tag--info.el-tag--default.el-tag--light {
  background-color: #2a2a2a !important; /* tag 背景色 */
  color: #F8EBCB !important;            /* tag 字体颜色 */
  border: 1px solid #F8EBCB !important; /* tag 边框颜色 */
  font-weight: 500;                     /* 文字加粗可选 */
}

/* 🎨 3. tag 的关闭按钮（小叉号） */
.el-tag.is-closable .el-tag__close {
  color: #F8EBCB !important;
}
.el-tag.is-closable .el-tag__close:hover {
  background-color: #F8EBCB !important;
  color: #2a2a2a !important;
}
.el-radio__input.is-checked + .el-radio__label {
  color: #F8EBCB !important;
}
.el-radio__input.is-checked .el-radio__inner {
  border-color: #e0c68c !important;
  background-color: #e0c68c !important; /* 圆点颜色 */
}

/* 未选中状态的外圈 */
.el-radio__inner {
  border: 1px solid #e5e5e5 !important;  /* 灰色边框 */
  background-color: #e5e5e5 !important; /* 灰色背景，可选 */
}

/* hover 时让它稍微深一点 */
.el-radio__inner:hover {
  border-color: #606060 !important;
}
.el-select-dropdown {
  background-color: #2a2a2a !important;
  border: 1px solid #F8EBCB !important;
}

.el-select-dropdown__item {
  color: #A1A1A1 !important;
}
/* 键盘导航高亮项 (鼠标移开后仍然可见的项) */
.el-select-dropdown__item.is-hovering {
  height: 40px !important;
  line-height: 40px !important;
  color: #F8EBCB !important;
  background-color: #414141 !important;
}

/* 鼠标悬停项 */
.el-select-dropdown__item:hover {
  height: 40px !important;
  line-height: 40px !important;
  color: #F8EBCB !important;
  background-color: #414141 !important;
}

/* 修改加号按钮 */
.el-input-number__increase {
  background-color: #F8EBCB !important; /* 背景色 */
  color: #333; /* 字体颜色 */
  border-left: 1px solid #F8EBCB; /* 分隔线 */
}

/* 修改减号按钮 */
.el-input-number__decrease {
  background-color: #F8EBCB !important;
  color: #333;
  border-right: 1px solid #F8EBCB;
}

/* 鼠标悬停时效果 */
.el-input-number__increase:hover,
.el-input-number__decrease:hover {
  background-color: #d4b67f !important; /* Element 默认主题色 */
  color: #333 !important;
}

/* 修改弹窗背景色和文字颜色 */
.el-message-box {
  background-color: #2c2c2c !important; /* 背景色 */
  color: #f5f5f5 !important;            /* 文字颜色 */
}

/* 修改标题颜色 */
.el-message-box__title {
  color: #F8EBCB !important;
}

/* 修改内容文字颜色 */
.el-message-box__message {
  color: #ddd !important;
}

/* 确认按钮样式 */
.el-message-box__btns .el-button--primary {
  background-color: #e74c3c !important;
  color: white !important;
  border: none !important;
  transition: all 0.3s ease;
}
.el-message-box__btns .el-button--primary:hover {
  background-color: #c0392b !important;
  transform: translateY(-2px);
}

/* 取消按钮样式（只选非 primary 的按钮） */
.el-message-box__btns .el-button:not(.el-button--primary) {
  background: #333 !important;
  border: 1px solid #555 !important;
  color: #ddd !important;
  transition: all 0.3s ease;
}
.el-message-box__btns .el-button:not(.el-button--primary):hover {
  background: #444 !important;
  color: #fff !important;
  transform: translateY(-2px);
}
</style>
