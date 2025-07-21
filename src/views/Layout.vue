<template>
    <el-container class="layout-container">
        <el-aside :width="isCollapse ? '0px' : '240px'" class="aside" :class="{ 'collapsed': isCollapse }">
            <div class="logo">
                <img src="../assets/logo.jpg" alt="logo" class="logo-img" />
                <span class="logo-text">空地一体化智慧农业 监控系统</span>
            </div>
            <el-menu :default-active="route.path" class="menu" router :collapse="isCollapse">
                <el-menu-item index="/monitor">
                    <el-icon>
                        <Location />
                    </el-icon>
                    <template #title>实时监控</template>
                </el-menu-item>
                <el-menu-item index="/monitor/imagedetect">
                    <el-icon>
                        <UploadFilled />
                    </el-icon>
                    <template #title>图片检测</template>
                </el-menu-item>
                <el-menu-item index="/monitor/ctrl">
                    <el-icon>
                        <Monitor />
                    </el-icon>
                    <template #title>遥感控制</template>
                </el-menu-item>
                <el-menu-item index="/monitor/alerts">
                    <el-icon>
                        <WarningFilled />
                    </el-icon>
                    <template #title>预警通知</template>
                </el-menu-item>
                <el-menu-item v-if="userStore.userInfo?.admin" index="/monitor/users">
                    <el-icon>
                        <User />
                    </el-icon>
                    <template #title>用户管理</template>
                </el-menu-item>
            </el-menu>
        </el-aside>

        <el-container>
            <el-header class="header">
                <div class="header-left">
                    <el-icon class="collapse-btn" @click="toggleCollapse">
                        <Fold v-if="!isCollapse" />
                        <Expand v-else />
                    </el-icon>
                    <el-breadcrumb v-if="route.meta.title">
                        <el-breadcrumb-item>{{ route.meta.title }}</el-breadcrumb-item>
                    </el-breadcrumb>
                </div>
                <div class="header-right">
                    <el-select v-if="userStore.userInfo?.admin === 2" v-model="currentArea" placeholder="选择区域"
                        class="area-select" @change="handleAreaChange">
                        <el-option v-for="area in areas" :key="area.id" :label="area.name" :value="area.id" />
                    </el-select>

                    <el-dropdown @command="handleCommand">
                        <span class="user-info">
                            <el-avatar :size="32" :icon="User" />
                            <span class="username">{{ userStore.userInfo?.username }}</span>
                        </span>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </div>
            </el-header>

            <el-main class="main">
                <router-view v-slot="{ Component }">
                    <transition name="fade" mode="out-in">
                        <component :is="Component" />
                    </transition>
                </router-view>
            </el-main>
        </el-container>
    </el-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Monitor, User, Fold, Expand, WarningFilled, UploadFilled } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'
import { fetchAreas } from '../services/area';

interface Area {
    id: number;
    name: string;
}

const areas = ref<Area[]>([
    { id: 0, name: 'NO DATA' }
]);
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const isCollapse = ref(false)
const currentArea = ref(userStore.userInfo?.areaId || 1)

onMounted(async () => {
    try {
        const res = await fetchAreas();
        areas.value = res.data;
    } catch (error) {
        console.error('Failed to fetch areas:', error);
    }
});

const handleAreaChange = async (value: number) => {
    await userStore.changeArea(value)
}

const toggleCollapse = () => {
    isCollapse.value = !isCollapse.value
}

const handleCommand = (command: string) => {
    if (command === 'logout') {
        userStore.logout()
        router.push('/monitor/login')
    }
}
</script>

<style scoped>
.layout-container {
    height: 100vh;
}

.aside {
    background-color: #001529;
    transition: width 0.3s;
    overflow: hidden;
    width: 190px;
}

.aside.collapsed {
    width: 0 !important;
    min-width: 0 !important;
    max-width: 0 !important;
}

.logo {
    height: 60px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    color: white;
    background-color: #002140;
}

.logo-img {
    width: 32px;
    height: 32px;
    margin-right: 12px;
}

.logo-text {
    font-size: 18px;
    /* 稍微减小字体大小 */
    font-weight: bold;
    text-align: center;
    color: #ffffff;
    margin-left: 10px;
    white-space: normal;
    /* 允许文本换行 */
    word-break: break-all;
    /* 强制在任意字符处换行 */
    width: calc(100% - 60px);
    /* 调整宽度以适应换行，减去logo图片和margin的宽度 */
    line-height: 1.2;
    /* 调整行高 */
}

.menu {
    border-right: none;
    background-color: transparent;
}

:deep(.el-menu) {
    border-right: none;
}

:deep(.el-menu-item) {
    color: #a6adb4;
}

:deep(.el-menu-item.is-active) {
    color: #409eff;
    background-color: #1890ff1a;
}

.header {
    background-color: white;
    border-bottom: 1px solid #f0f0f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 16px;
}

.collapse-btn {
    font-size: 20px;
    cursor: pointer;
    color: #666;
}

.header-right {
    display: flex;
    align-items: center;
    gap: 16px;
}

.area-select {
    width: 120px;
}

.user-info {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
}

.username {
    font-size: 14px;
    color: #666;
}

.main {
    background-color: #f0f2f5;
    padding: 16px;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>