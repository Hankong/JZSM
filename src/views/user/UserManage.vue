<template>
  <div class="user-management">
    <!-- 搜索区域 - 添加了新增按钮 -->
    <div class="search-area">
      <el-select v-model="searchType" placeholder="请选择搜索方式" style="width: 150px;">
        <el-option label="用户名" value="username" />
        <el-option label="姓名" value="name" />
        <el-option label="手机号" value="phone" />
      </el-select>
      <el-input
          v-model="searchKeyword"
          placeholder="请输入关键词"
          style="width: 200px; margin: 0 10px;"
          @keyup.enter="handleSearch"
      />
      <el-button type="primary" @click="handleSearch" class="custom-search-btn">搜索</el-button>
      <!-- 新增用户按钮 -->
      <el-button type="success" @click="openAddDialog" class="custom-create-btn" style="margin-left: 10px;">
        新增用户
      </el-button>
    </div>

    <!-- 用户列表表头 -->
    <div class="user-table header-row">
      <div>用户名</div>
      <div>姓名</div>
      <div>手机号</div>
      <div>负责项目</div>
      <div>注册时间</div>
      <div>上次登录时间</div>
      <div>身份</div>
      <div>管理操作</div>
    </div>

    <!-- 用户数据列表 -->
    <div
        class="user-table data-row"
        v-for="user in users"
        :key="user.user_id"
        @mouseenter="hoveredUserId = user.user_id"
        @mouseleave="hoveredUserId = null"
        :class="{ 'hovered': hoveredUserId === user.user_id }"
    >
      <div>{{ user.account }}</div>
      <div>{{ user.username }}</div>
      <div>{{ user.phone }}</div>
      <div>{{ user.projects?.map(item => item.project_name).join('、') || '无关联项目' }}</div>
      <div>{{ formatIsoTime(user.created_at) }}</div>
      <div>{{ formatIsoTime(user.updated_at) }}</div>
      <div>{{ user.permission_level === 0 ? '管理员' : '用户'  }}</div>
      <div>
        <el-button type="primary" size="small" @click="editUser(user)">修改</el-button>
        <el-button type="danger" size="small" @click="deleteUser(user)">删除</el-button>
      </div>
    </div>

    <!-- 分页器 -->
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

    <!-- 修改用户弹窗 -->
    <el-dialog v-model="editDialogVisible" title="修改用户" class="custom-dialog">
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="用户名"><el-input v-model="editForm.account" /></el-form-item>
        <el-form-item label="姓名"><el-input v-model="editForm.username" /></el-form-item>
        <el-form-item label="手机号"><el-input v-model="editForm.phone" /></el-form-item>
        <el-form-item label="负责项目" prop="projectIds">
          <el-select
              v-model="editForm.projectIds"
              multiple
              placeholder="请选择负责项目"
              clearable
          >
            <el-option
                v-for="project in allProjects"
                :key="project.project_id"
                :label="project.project_name"
                :value="project.project_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="权限" prop="permission_level">
          <el-radio-group v-model="editForm.permission_level">
            <el-radio label="0">管理员</el-radio>
            <el-radio label="1">用户</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button class="custom-cancel-btn" @click="editDialogVisible = false">取消</el-button>
        <el-button class="custom-confirm-btn" type="primary" @click="submitEdit">保存</el-button>
      </template>
    </el-dialog>

    <!-- 新增用户弹窗 -->
    <el-dialog v-model="addDialogVisible" title="新增用户" class="custom-dialog">
      <el-form :model="addForm" label-width="80px" :rules="addRules" ref="addFormRef">
        <el-form-item label="姓名" prop="username"><el-input v-model="addForm.username" /></el-form-item>
        <el-form-item label="账号" prop="account"><el-input v-model="addForm.account" /></el-form-item>
        <el-form-item label="密码" prop="password"><el-input v-model="addForm.password" type="password" /></el-form-item>
        <el-form-item label="确认密码" prop="password_confirm"><el-input v-model="addForm.password_confirm" type="password" /></el-form-item>
        <el-form-item label="手机号" prop="phone"><el-input v-model="addForm.phone" /></el-form-item>
        <el-form-item label="负责项目" prop="projectIds">
          <el-select
              v-model="addForm.projectIds"
              multiple
              placeholder="请选择负责项目"
              clearable
          >
            <el-option
                v-for="project in allProjects"
                :key="project.project_id"
                :label="project.project_name"
                :value="project.project_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="权限" prop="permission_level">
          <el-radio-group v-model="addForm.permission_level">
            <el-radio label="0">管理员</el-radio>
            <el-radio label="1">用户</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button class="custom-cancel-btn" @click="addDialogVisible = false">取消</el-button>
        <el-button class="custom-confirm-btn" type="primary" @click="submitAdd">创建</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {getUserList, getProjectList, deleteUserApi, assignProject, unassignProject, signUp} from "@/api";
// 搜索相关
const searchType = ref('username')
const searchKeyword = ref('')

// 数据列表
const users = ref([])
const hoveredUserId = ref(null)
const listLoading = ref(false) // 列表加载状态

// 编辑用户
const editDialogVisible = ref(false)
const editForm = ref({
  user_id: '',
  account: '',
  username: '',
  phone: '',
  projectIds: [], // 存储选中的项目ID（多选值）
  permission_level: '1' // 默认普通用户
});

// 模拟分页数据
const pageSize = 100
const total = ref(20);

//获取用户列表的核心函数（调用接口）
const fetchUserList = async () => {
  listLoading.value = true // 开启加载
  try {
    // 调用接口：无需传参，直接 await 接口返回
    console.log(sessionStorage.getItem('token'))
    const res = await getUserList();
    // 适配后端数据：后端返回 { count: 2, results: [...] }，将 results 赋值给 users
    users.value = res.data.results;
    // 可选：更新总条数（后续分页用）
    total.value = res.data.count;
    console.log(`成功加载 ${res.data.count} 个用户`);
  } catch (err) {
    // 错误处理：接口失败时清空列表，提示错误
    users.value = [];
    console.error('用户列表接口错误：', err);
  } finally {
    listLoading.value = false; // 关闭加载
  }
};

// 组件挂载时自动调用接口，加载用户列表
fetchUserList();

const handleSearch = () => {
  ElMessage.info(`搜索：${searchType.value} = ${searchKeyword.value}`)
}

const handlePageChange = (page) => {
  ElMessage.info(`切换到第 ${page} 页`)
}

// 所有项目列表
const allProjects = ref([]);
const editFormRef = ref(null);
const loading = ref(false);
const editUser = async (user) => {
  // 重置表单
  editFormRef.value?.resetFields();
  // 加载所有项目列表
  try {
    loading.value = true;
    const res = await getProjectList();
    allProjects.value = res.data.results || [];
  } catch (err) {
    ElMessage.error('加载项目列表失败');
    console.error(err);
  } finally {
    loading.value = false;
  }
  // 填充用户数据到表单（重点：处理多选默认值和权限默认值）
  if (user) {
    // 基础信息赋值
    editForm.value.user_id = user.user_id;
    editForm.value.account = user.account || '';
    editForm.value.username = user.username || '';
    editForm.value.phone = user.phone || '';

    // 权限默认值：后端返回的是数字（如 1），转为字符串 '1' 匹配单选框的 label
    editForm.value.permission_level = user.permission_level.toString() || '0';

    // 项目多选默认值：从 user.projects 中提取 project_id 数组
    editForm.value.projectIds = user.projects?.map(item => item.project_id) || [];
  }
  editDialogVisible.value = true
}
// 修改用户
const submitEdit = async () => {
  // 获取用户原有的项目ID（从用户原始数据中提取，避免表单篡改影响）
  const originalUser = users.value.find(item => item.user_id === editForm.value.user_id);
  const originalProjectIds = originalUser?.projects?.map(item => item.project_id) || [];

  // 获取表单中选中的新项目ID（去重，避免重复提交）
  const newProjectIds = [...new Set(editForm.value.projectIds)];

  // 筛选出「新增的项目ID」
  const addedProjectIds = newProjectIds.filter(id => !originalProjectIds.includes(id));
  // 筛选出「移除的项目ID」
  const removedProjectIds = originalProjectIds.filter(id => !newProjectIds.includes(id));

  // 如果没有任何变化，直接提示并关闭弹窗
  if (addedProjectIds.length === 0 && removedProjectIds.length === 0) {
    ElMessage.info('未修改任何负责项目');
    editDialogVisible.value = false;
    return;
  }

  try {
    loading.value = true;

    // 先处理新增
    for (const projectId of addedProjectIds) {
      await assignProject({
        user_id: editForm.value.user_id,
        project_id: projectId
      });
      console.log('负责项目分配成功，项目id：', projectId);
    }

    // 再处理解绑
    for (const projectId of removedProjectIds) {
      await unassignProject({
        user_id: editForm.value.user_id,
        project_id: projectId
      });
      console.log('负责项目解绑成功，项目id：', projectId);
    }

    ElMessage.success('修改成功！');
    editDialogVisible.value = false;
    // 重新加载用户列表，更新最新的项目分配状态
    await fetchUserList();
  } catch (error) {
    ElMessage.error(`修改失败：${error.message || '未知错误'}`);
    console.error('修改项目分配错误详情：', error);
  } finally {
    loading.value = false;
  }
}

const deleteUser = (user) => {
  ElMessageBox.confirm(
      `确定要删除用户【${user.username}】吗？此操作不可撤销。`,
      '删除确认',
      {
        confirmButtonText: '确认删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
  )
      .then(async () => {
        // 点击确认后执行删除操作
        try {
          console.log("user_id", user.user_id);
          await deleteUserApi(user.user_id); // 调用之前定义的删除用户API
          ElMessage.success(`用户【${user.username}】删除成功`);
          // 可以在这里添加重新获取用户列表等操作
          await fetchUserList();
        } catch (error) {
          console.log(`删除失败：${error.message || '未知错误'}`);
          await fetchUserList();
        }
      })
      .catch(() => {
      });
};

// 新增用户
const addDialogVisible = ref(false)
const addForm = reactive({
  account: '',
  username: '',
  password: '',
  password_confirm: '',
  phone: '',
  projectIds: [], // 存储选中的项目ID（多选值）
  permission_level: '1' // 默认普通用户
})
const addFormRef = ref(null)

// 新增表单验证规则
const addRules = reactive({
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
        } else if (value !== addForm.password) {
          callback(new Error("两次密码不一致！"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ]
})

// 打开新增用户弹窗
const openAddDialog = async () => {
  // 重置表单
  Object.keys(addForm).forEach(key => {
    addForm[key] = ''
  })
  // 加载所有项目列表
  try {
    loading.value = true;
    const res = await getProjectList();
    allProjects.value = res.data.results || [];
  } catch (err) {
    ElMessage.error('加载项目列表失败');
    console.error(err);
  } finally {
    loading.value = false;
  }
  addDialogVisible.value = true
}

// 提交新增用户
const submitAdd = async () => {
  // 先进行表单验证（使用新增表单的ref：addFormRef）
  addFormRef.value.validate(async (isValid) => {
    if (!isValid) {
      // 验证失败：提示用户修正表单
      ElMessage.error("表单验证失败！请检查输入内容是否符合要求");
      return;
    }

    // 2. 验证通过：开始注册流程（加载状态防止重复提交）
    loading.value = true;
    try {
      // 2.1 调用注册接口（signUp需提前导入，参数与注册逻辑对齐）
      const signUpRes = await signUp({
        username: addForm.username,    // 姓名（与注册接口字段匹配）
        account: addForm.account,      // 账号（登录用）
        password: addForm.password,    // 密码
        password_confirm: addForm.password_confirm, // 确认密码
        phone: addForm.phone           // 手机号
      });

      // 2.2 注册成功：获取新用户的user_id（关键！用于后续分配项目）
      console.log("signUpRes:", signUpRes)
      console.log("signUpRes.data:", signUpRes.data)
      const newUserId = signUpRes.data.user_id;
      console.log("用户注册成功！开始分配负责项目");

      // 2.3 处理项目分配（参考edit的项目分配逻辑，去重+循环调用接口）
      const selectedProjectIds = [...new Set(addForm.projectIds)]; // 去重选中的项目ID
      console.log("分配id--selectedProjectIds:", selectedProjectIds)
      if (selectedProjectIds.length > 0) {
        // 循环分配每个项目（确保每个项目都分配成功）
        for (const projectId of selectedProjectIds) {
          await assignProject({
            user_id: newUserId,       // 新用户的ID
            project_id: projectId     // 当前要分配的项目ID
          });
          console.log(`项目【${projectId}】分配给新用户【${newUserId}】成功`);
        }
        console.log("所有选中项目分配完成！");
      } else {
        // 未选择项目：仅提示注册成功
        console.log("用户注册成功（未分配任何项目）");
      }
      ElMessage.success("用户注册成功!")
      // 2.4 收尾操作：关闭弹窗+刷新用户列表（展示最新数据）
      addDialogVisible.value = false;
      await fetchUserList();
    } catch (error) {
      console.error("新增用户流程出错：", error);
    } finally {
      // 4. 无论成功/失败，都关闭加载状态
      loading.value = false;
    }
  });
};

const formatIsoTime = (isoTime) => {
  if (!isoTime) return ''; // 处理空时间，避免报错

  const date = new Date(isoTime);
  // 提取年、月、日（补零，确保两位数）
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // 月份从 0 开始，需+1
  const day = String(date.getDate()).padStart(2, '0');

  // 提取时、分、秒（补零）
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  // 拼接成目标格式
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};
</script>

<style scoped>
.user-management {
  padding: 20px;
  background-color: rgba(34, 34, 34, 0.85);
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}
/* 搜索按钮样式 - 黑金主题 */
.custom-search-btn {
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

.custom-search-btn:hover {
  /* 悬停时加深金色 */
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}

/* 新建项目按钮样式 - 黑金主题 */
.custom-create-btn {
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

.custom-create-btn:hover {
  /* 悬停时加深金色 */
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}
.search-area {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}
/* 下拉菜单-标题 */
.search-area :deep(.el-select__wrapper) {
  background-color: #2a2a2a !important;  /* 黑色背景 */
  border: 1px solid #F8EBCB !important;  /* 金色边框 */
  padding-left: 8px !important;
  padding-right: 8px !important;
  box-shadow: none !important; /* 去掉默认阴影 */
}

.search-area :deep(.el-select__placeholder) {
  color: #aaa !important; /* placeholder 浅灰色 */
}

.search-area :deep(.el-select__selection) {
  color: #F8EBCB !important; /* 已选文字金色 */
}

.search-area :deep(.el-select__caret) {
  color: #F8EBCB !important; /* 下拉箭头金色 */
}
/* 输入框 */
.search-area :deep(.el-input__wrapper) {
  background-color: #2a2a2a !important; /* 你要的背景色 */
  padding-left: 8px !important;  /* 根据需求调节 */
  padding-right: 8px !important;
  border: 1px solid #F8EBCB !important; /* 黑金主题的金色边框 */
  box-shadow: none !important; /* 去掉默认阴影 */
}

.search-area :deep(.el-input__inner) {
  color: #F8EBCB !important; /* 输入字体颜色 */
}

.search-area :deep(.el-input__inner::placeholder) {
  color: #aaa !important; /* placeholder 字体颜色 */
}
.user-table {
  display: grid;
  grid-template-columns: 0.5fr 0.5fr 0.8fr 2fr 1fr 1fr 0.5fr 0.8fr;
  padding: 20px 25px;
  border-radius: 12px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  font-size: 16px;
  background-color: rgba(255, 255, 255, 0.6);
  margin-bottom: 12px;
  align-items: center;
  min-height: 70px;
  gap: 15px; /* 网格项之间的间距 */

}
/* ⭐ 让格子里的文字换行而不是撑开 */
.user-table > div {
  min-width: 0;            /* 必须有，避免内容撑开 grid */
  word-break: break-word;  /* 长单词也能断行 */
  white-space: normal;     /* 允许换行 */
}
.header-row {
  color: #F8EBCB;
  font-weight: bold;
  background-color: transparent;
  font-size: 18px; /* 更大标题字体 */
  height: 60px;
  align-items: center;
  display: grid;
}

.data-row {
  color: #ffffff;
  cursor: pointer;
  background-color: rgba(50, 50, 50, 0.9);
  font-size: 18px;
  display: grid;
  align-items: center; /* 垂直居中 */
  min-height: 50px;
}

.data-row.hovered {
  background-color: #424242;
  transform: scale(1.01);
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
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
/* 输入框 */
:deep(.el-input__wrapper) {
  background-color: #2a2a2a !important;
  border: 1px solid #F8EBCB !important;
  box-shadow: none !important;
}

:deep(.el-input__inner) {
  color: #F8EBCB !important;
}

:deep(.el-input__inner::placeholder) {
  color: #aaa !important;
}

/* 按钮样式 */
.custom-cancel-btn {
  background: #333 !important;
  border: 1px solid #555 !important;
  color: #ddd !important;
  transition: all 0.3s ease;
}

.custom-cancel-btn:hover {
  background: #444 !important;
  color: #fff !important;
  transform: translateY(-2px);
}

.custom-confirm-btn {
  background: linear-gradient(135deg, #F8EBCB, #d4b67f) !important;
  color: #1a1a1a !important;
  border: none !important;
  transition: all 0.3s ease;
}

.custom-confirm-btn:hover {
  background: linear-gradient(135deg, #e6d3a8, #c2a469) !important;
  transform: translateY(-2px);
}

</style>