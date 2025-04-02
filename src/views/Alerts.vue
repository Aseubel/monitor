<template>
    <div class="alerts-container">
        <el-row :gutter="16">
            <el-col :span="24">
                <alert-list />
            </el-col>
        </el-row>
    </div>
</template>

<script setup lang="ts">
import AlertList from '../components/AlertList.vue';
import { onMounted, onUnmounted } from 'vue';

// 在页面加载时订阅SSE
onMounted(() => {
    // AlertList组件内部已经处理了SSE订阅，这里不需要重复订阅
});

// 在页面卸载时取消SSE订阅
onUnmounted(() => {
    // AlertList组件内部已经处理了SSE取消订阅，这里不需要重复操作
});
</script>

<style scoped>
.alerts-container {
    padding: 16px;
    min-height: 100%;
}
</style>