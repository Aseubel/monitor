<template>
    <div class="alert-list-container">
        <el-card class="alert-card">
            <template #header>
                <div class="card-header">
                    <span>预警通知</span>
                    <el-badge :value="alerts.length" :max="99" type="danger" v-if="alerts.length > 0" />
                </div>
            </template>
            <div class="alert-content">
                <el-empty description="暂无预警信息" v-if="alerts.length === 0" />
                <el-scrollbar height="400px" v-else>
                    <div v-for="alert in alerts" :key="alert.id" class="alert-item">
                        <div class="alert-info">
                            <el-icon class="alert-icon">
                                <WarningFilled />
                            </el-icon>
                            <div class="alert-details">
                                <div class="alert-title">传感器: {{ alert.sensorName }} <br>参数: {{ alert.sensorParamName }}
                                </div>
                                <div class="alert-time">{{ formatTime(alert.alertTime) }}</div>
                            </div>
                        </div>
                        <div class="alert-actions">
                            <el-button type="primary" size="small" :disabled="alert.status === 1"
                                @click="handleMarkAsResolved(alert.id)">
                                {{ alert.status === 1 ? '已处理' : '标记为已处理' }}
                            </el-button>
                        </div>
                    </div>
                </el-scrollbar>
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { WarningFilled } from '@element-plus/icons-vue';
import { useUserStore } from '../stores/user';
import { getAlerts, updateAlertStatus, type AlertNotification } from '../services/alert';
import { ElMessage } from 'element-plus';
import { subscribeToSSE, unsubscribeFromSSE } from '../services/sse';

const userStore = useUserStore();
const alerts = ref<AlertNotification[]>([]);

// 获取警报列表
const fetchAlerts = async () => {
    try {
        const areaId = userStore.userInfo?.areaId;
        const response = await getAlerts(areaId);
        alerts.value = response.data || [];
    } catch (error) {
        console.error('获取警报列表失败:', error);
    }
};

// 标记警报为已处理
const handleMarkAsResolved = async (alertId: number) => {
    try {
        await updateAlertStatus(alertId, 1);
        ElMessage.success('警报已标记为已处理');
        // 更新本地列表
        const index = alerts.value.findIndex(alert => alert.id === alertId);
        if (index !== -1) {
            alerts.value[index].status = 1;
        }
    } catch (error) {
        ElMessage.error('操作失败');
        console.error('更新警报状态失败:', error);
    }
};

// 格式化时间
const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleString();
};

// 处理SSE消息
const handleSseMessage = (event: MessageEvent) => {
    try {
        const data = JSON.parse(event.data);
        console.log(data)
        if (data && data.type === 'ALERT') {
            // 收到新警报，刷新列表
            fetchAlerts();
            ElMessage({
                message: '收到新的预警通知',
                type: 'warning',
            });
        }
    } catch (error) {
        console.error('处理SSE消息失败:', error);
    }
};

watch(
    () => userStore.userInfo?.areaId,
    (newAreaId) => {
        if (newAreaId) {
            fetchAlerts()
        }
    }
)

onMounted(async () => {
    await fetchAlerts();
    // 订阅SSE事件
    subscribeToSSE(handleSseMessage);
});

onUnmounted(() => {
    // 取消SSE订阅
    unsubscribeFromSSE();
});
</script>

<style scoped>
.alert-list-container {
    margin-bottom: 16px;
    width: 100%;
    height: calc(90vh - 32px);
}

.alert-card {
    transition: transform 0.3s ease;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.alert-card:hover {
    transform: translateY(-5px);
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.alert-content {
    min-height: 100px;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.alert-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #f0f0f0;
    font-size: 0.9em;
}

.alert-item:last-child {
    border-bottom: none;
}

.alert-info {
    display: flex;
    align-items: center;
    flex: 1;
    overflow: hidden;
}

.alert-icon {
    color: #f56c6c;
    font-size: 18px;
    margin-right: 8px;
    flex-shrink: 0;
}

.alert-details {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    text-overflow: ellipsis;
}

.alert-title {
    font-weight: bold;
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.alert-time {
    font-size: 11px;
    color: #909399;
}

.alert-actions {
    margin-left: 8px;
    flex-shrink: 0;
}

:deep(.el-scrollbar) {
    flex: 1;
    height: auto !important;
}

:deep(.el-card__body) {
    height: calc(100% - 50px);
}

:deep(.el-scrollbar) {
    height: 100% !important;
}

:deep(.el-scrollbar__wrap--hidden-default) {
    height: 100% !important;
}
</style>