<template>
  <div
      class="sidebar"
      :class="{ expanded: isHovered }"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
  >
    <div class="nav-container">
      <!-- 用户信息区域 -->
      <div class="user-info" :style="userInfoStyle">
        <img v-if="isHovered" :src="userAvatar" alt="用户头像" class="user-avatar">
        <i v-else class="icon-user-avatar"></i>
        <span v-if="isHovered" class="user-name">{{ currentUserName }}</span>
      </div>

      <!-- 导航项 -->
      <div
          v-for="(item, index) in orderedNavItems"
          :key="item.name"
          :class="['nav-item', { active: currentRoute === item.route }]"
          :style="getItemStyle(index)"
          @click="navigateTo(item.route)"
      >
        <!-- 仅在展开状态显示文本 -->
        <span v-if="isHovered">{{ item.label }}</span>
        <!-- 收缩状态显示图标替代文本 -->
        <i v-else :class="['icon-' + item.name]"></i>
      </div>

      <!-- 登出按钮 -->
      <div
          class="logout-btn"
          :style="logoutBtnStyle"
          @click="showLogoutConfirm = true"
      >
        <span v-if="isHovered">登出</span>
        <i v-else class="icon-logout"></i>
      </div>
    </div>
  </div>

  <!-- 自定义登出确认框 -->
  <div
      class="logout-confirm-backdrop"
      v-if="showLogoutConfirm"
      @click="showLogoutConfirm = false"
  >
    <div
        class="logout-confirm-dialog"
        @click.stop
        :class="{ show: showLogoutConfirm }"
    >
      <div class="dialog-header">
        <h3>确认登出</h3>
        <button class="close-btn" @click="showLogoutConfirm = false">
          <i class="icon-close"></i>
        </button>
      </div>
      <div class="dialog-body">
        <p>您确定要退出当前账户吗？</p>
      </div>
      <div class="dialog-footer">
        <button class="cancel-btn" @click="showLogoutConfirm = false">取消</button>
        <button class="confirm-btn" @click="handleLogout">确认登出</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Sidebar',
  data() {
    return {
      isHovered: false,
      showLogoutConfirm: false, // 控制登出确认框显示
      // 用户信息
      userName: '张三',
      userAvatar: '/src/assets/avatar.png',
      navItems: [
        { name: 'user', label: '用户管理', route: '/home/user' },
        { name: 'project', label: '项目管理', route: '/home/project' },
        { name: 'damage', label: '损伤设置', route: '/home/damageSetting' },
        { name: 'report', label: '生成报告', route: '/home/report' },
      ]
    }
  },
  computed: {
    currentUserName() {
      return sessionStorage.getItem('username') || this.userName;
    },
    currentRoute() {
      return this.$route.path
    },
    // orderedNavItems() {
    //   // 将当前项始终置于索引 1，模拟旋转木马视觉中居中项
    //   const activeIndex = this.navItems.findIndex(item => item.route === this.currentRoute)
    //   if (activeIndex === -1) return this.navItems
    //   const reordered = [...this.navItems]
    //   const [activeItem] = reordered.splice(activeIndex, 1)
    //   reordered.splice(1, 0, activeItem)
    //   return reordered
    // },
    // 用户信息样式
    userInfoStyle() {
      return {
        position: 'absolute',
        left: '10px',
        top: '30px',
        transition: 'all 0.3s ease'
      }
    },
    // 登出按钮样式
    logoutBtnStyle() {
      return {
        position: 'absolute',
        left: '60px',
        bottom: '50px',
        transition: 'all 0.3s ease'
      }
    },
    // 1. 新增：先过滤“有权限显示的导航项”（用户管理仅权限0显示，其他项都显示）
    filteredNavItems() {
      const permissionLevel = this.getPermissionLevel();
      return this.navItems.filter(item => {
        // 非“用户管理”项：直接保留；“用户管理”项：仅权限0保留
        return item.name !== 'user' || permissionLevel === 0;
      });
    },
    // 2. 优化排序逻辑：基于“过滤后的数组”排序，避免 undefined
    orderedNavItems() {
      // 基于过滤后的数组计算，而非原始数组
      const filtered = this.filteredNavItems;
      // 找当前路由在“过滤后数组”中的索引（而非原始数组）
      const activeIndex = filtered.findIndex(item => item.route === this.currentRoute);

      // 边界情况：若当前路由无匹配项（或过滤后数组为空），直接返回过滤后的数组
      if (activeIndex === -1 || filtered.length === 0) {
        return filtered;
      }

      // 排序逻辑：仅对“过滤后的数组”操作
      const reordered = [...filtered];
      const [activeItem] = reordered.splice(activeIndex, 1); // 此时 activeItem 一定存在
      reordered.splice(1, 0, activeItem); // 插入到索引1的位置
      return reordered;
    }
  },
  methods: {
    navigateTo(route) {
      if (route !== this.currentRoute) {
        this.$router.push(route)
      }
    },
    // getItemStyle(index) {
    //   // 增加了垂直间距，使导航项分布更合理
    //   const baseLeft = [10, 40, 10, 5] // 模拟弧形偏移
    //   const baseTop = [120, 200, 280, 360] // 增加了间距
    //   return {
    //     left: `${baseLeft[index]}px`,
    //     top: `${baseTop[index]}px`,
    //     fontSize: index === 1 ? '20px' : '14px',
    //     fontWeight: index === 1 ? 'bold' : 'normal',
    //     transform: index === 1 ? 'scale(1.2)' : 'scale(1)',
    //     zIndex: index === 1 ? 2 : 1
    //   }
    // },
    // 登出处理
    handleLogout() {
      // 执行登出逻辑
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('username')
      sessionStorage.removeItem('permission_level')
      this.$router.push('/login')
      this.showLogoutConfirm = false
    },
    getPermissionLevel() {
      // 从 sessionStorage 读权限（字符串转数字，处理未存储的异常情况）
      const permissionStr = sessionStorage.getItem("permission_level");
      return permissionStr ? Number(permissionStr) : 1; // 默认返回1（隐藏）
    },
    getItemStyle(index) {
      const items = this.orderedNavItems; // 实际显示的菜单项
      const total = items.length;

      // 导航起始位置
      const startTop = 120; // 顶部偏移
      const gap = 80;       // 每个导航的垂直间距
      const baseLeft = 30;  // 左偏移的基准
      const curveAmplitude = 30; // 左右摆动幅度，越大越弯

      // 计算 top
      const top = startTop + index * gap;

      // 计算 left（用 sin 做弧形效果，index 越大越弯）
      const left = baseLeft + Math.sin((index / (total - 1)) * Math.PI) * curveAmplitude;

      return {
        left: `${left}px`,
        top: `${top}px`,
        fontSize: index === 1 ? '20px' : '14px',
        fontWeight: index === 1 ? 'bold' : 'normal',
        transform: index === 1 ? 'scale(1.2)' : 'scale(1)',
        zIndex: index === 1 ? 2 : 1
      };
    }

  },
  mounted() {
    // 监听 sessionStorage 变化（如其他页面修改 username）
    this.handleStorageChange = (e) => {
      // 仅当修改的是 "username" 键时，更新默认 userName 触发视图更新
      if (e.key === 'username') {
        this.userName = e.newValue || '张三';
      }
    };
    window.addEventListener('storage', this.handleStorageChange);
  },
  beforeUnmount() {
    // 组件销毁时移除监听，避免内存泄漏
    window.removeEventListener('storage', this.handleStorageChange);
  },
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  top: 15%;
  left: 0;
  width: 30px;
  height: 550px;
  transition: all 0.3s ease;
  background-color: transparent;
  z-index: 1000;
  overflow: visible;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sidebar.expanded {
  width: 180px;
  background-color: rgba(34, 34, 34, 0.85);
  box-shadow: 2px 2px 10px rgba(248, 235, 203, 0.8);
  border-top-right-radius: 50px;
  border-bottom-right-radius: 50px;
}

.nav-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.nav-item {
  position: absolute;
  color: rgba(248, 235, 203, 0.8);
  cursor: pointer;
  padding: 6px 12px;
  transition: all 0.3s ease;
  white-space: nowrap;
  border-radius: 20px;
  background-color: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 用户信息样式 */
.user-info {
  color: #444;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border-radius: 20px;
  cursor: default;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-weight: 500;
  color: #F8EBCB;
  white-space: nowrap;
}

/* 登出按钮样式 */
.logout-btn {
  color: #e74c3c;
  cursor: pointer;
  padding: 6px 12px;
  transition: all 0.3s ease;
  white-space: nowrap;
  border-radius: 20px;
  background-color: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logout-btn:hover {
  background-color: rgba(231, 76, 60, 0.1);
  font-weight: bold;
}

/* 图标样式 - 收缩状态显示 */
.nav-item i, .user-info i, .logout-btn i {
  font-size: 18px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sidebar.expanded .nav-item:hover {
  font-size: 18px;
  font-weight: bold;
  color: #F8EBCB;
  background-color: rgba(50, 50, 50, 0.9);
}

.nav-item.active {
  color: #F8EBCB;
  font-weight: bold;
}

/* 自定义登出确认框样式 */
.logout-confirm-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.logout-confirm-backdrop:hover {
  opacity: 1;
}

.logout-confirm-dialog {
  background-color: rgba(40, 40, 40, 0.9);
  border-radius: 12px;
  width: 380px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  transform: translateY(-20px) scale(0.95);
  transition: all 0.3s ease;
  opacity: 0;
}

.logout-confirm-dialog.show {
  transform: translateY(0) scale(1);
  opacity: 1;
}

.dialog-header {
  padding: 20px 24px;
  border-bottom: 1px solid #F8EBCB;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dialog-header h3 {
  margin: 0;
  font-size: 18px;
  color: #F8EBCB;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  font-size: 18px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background-color: #f5f5f5;
  color: #666;
}

.dialog-body {
  padding: 24px;
}

.dialog-body p {
  margin: 0 0 10px 0;
  color: #F8EBCB;
  font-size: 16px;
}

.small-text {
  font-size: 14px;
  color: #888;
}

.dialog-footer {
  padding: 16px 24px;
  border-top: 1px solid #F8EBCB;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-btn, .confirm-btn {
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn {
  background: #333 !important;
  border: 1px solid #555 !important;
  color: #ddd !important;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  background: #444 !important;
  color: #fff !important;
  transform: translateY(-2px);
}

.confirm-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  transition: all 0.3s ease;
}

.confirm-btn:hover {
  background-color: #c0392b;
  transform: translateY(-2px);
}
</style>
