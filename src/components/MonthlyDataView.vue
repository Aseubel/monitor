<template>
    <div class="monthly-data-container">
        <el-card class="monthly-card">
            <template #header>
                <div class="card-header">
                    <span>近一个月数据</span>
                    <div class="header-actions">
                        <el-button type="primary" size="small" :loading="exporting" @click="exportToExcel"
                            :disabled="loading || monthlyData.length === 0">
                            导出数据
                        </el-button>
                        <el-tag size="small" type="info" effect="plain">
                            {{ loading ? '加载中...' : '自动滚动' }}
                        </el-tag>
                    </div>
                </div>
            </template>
            <div v-if="loading" class="loading-container">
                <el-icon class="loading-icon">
                    <Loading />
                </el-icon>
                <span>加载数据中...</span>
            </div>
            <el-empty v-else-if="monthlyData.length === 0" description="暂无数据" />
            <el-scrollbar v-else height="300px" ref="scrollbarRef">
                <div class="data-list">
                    <div v-for="item in monthlyData" :key="item.id" class="data-item">
                        <div class="data-header">
                            <span class="sensor-name">{{ item.sensorName }}</span>
                            <span class="data-time">{{ formatTime(item.dataTime) }}</span>
                        </div>
                        <div class="data-content">
                            <el-tag size="small" :type="getTagType(item.paramName)" effect="light">
                                {{ item.paramName }}
                            </el-tag>
                            <span class="data-value">{{ item.value }} {{ item.paramSign }}</span>
                        </div>
                    </div>
                </div>
            </el-scrollbar>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { Loading } from '@element-plus/icons-vue';
import { useUserStore } from '../stores/user';
import request from '../utils/request';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { ElMessage } from "element-plus";

interface MonthlyData {
    id: number;
    sensorParamId: number;
    sensorId: number;
    value: number;
    dataTime: string;
    sensorName: string;
    paramName: string;
    paramSign: string;
}

const userStore = useUserStore();
const loading = ref(true);
const monthlyData = ref<MonthlyData[]>([]);
const scrollbarRef = ref<any>(null);
let scrollTimer: number | null = null;
let dataFetchTimer: number | null = null;
const exporting = ref(false);

// 获取近一个月的数据
const fetchMonthlyData = async () => {
    loading.value = true;
    try {
        // 计算近一个月的时间范围
        const now = new Date();
        const end = new Date(now);
        const start = new Date(now);
        start.setMonth(now.getMonth() - 1);

        const params = {
            startTime: formatDateTime(start),
            endTime: formatDateTime(end),
            areaId: userStore.userInfo?.areaId,
            current: 1,
            size: 100 // 获取较多数据以便滚动展示
        };

        const result = await request.get('/sensor/history', { params });
        monthlyData.value = result.data.records || [];

        // 启动滚动效果
        startScrolling();
    } catch (error) {
        console.error('获取月度数据失败:', error);
    } finally {
        loading.value = false;
    }
};

// 格式化日期时间
const formatDateTime = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// 格式化时间显示
const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleString();
};

// 根据参数名获取标签类型
const getTagType = (paramName: string) => {
    const typeMap: Record<string, string> = {
        '温度': 'danger',
        '湿度': 'success',
        '二氧化碳': 'info',
        '光照度': 'warning'
    };
    return typeMap[paramName] || 'primary';
};

// 启动滚动效果
const startScrolling = () => {
    if (scrollTimer) {
        clearInterval(scrollTimer);
    }

    // 每50毫秒滚动一次，步长改为2px，这样会更平滑
    scrollTimer = window.setInterval(() => {
        if (scrollbarRef.value && monthlyData.value.length > 0) {
            const scrollbar = scrollbarRef.value.wrapRef;
            const currentScroll = scrollbar.scrollTop;
            const maxScroll = scrollbar.scrollHeight - scrollbar.clientHeight;

            // 如果已经滚动到底部，则平滑回到顶部
            if (currentScroll >= maxScroll) {
                // 添加一个小延迟再回到顶部，让用户能看清到达底部
                setTimeout(() => {
                    scrollbar.scrollTop = 0;
                }, 1000);
            } else {
                // 每次滚动2px
                scrollbar.scrollTop = currentScroll + 2;
            }
        }
    }, 50);
};

// 导出Excel功能
const exportToExcel = async () => {
    if (monthlyData.value.length === 0) {
        ElMessage.warning('暂无数据可导出');
        return;
    }

    exporting.value = true;
    try {
        // 获取完整的一个月数据用于导出
        const now = new Date();
        const end = new Date(now);
        const start = new Date(now);
        start.setMonth(now.getMonth() - 1);

        const params = {
            startTime: formatDateTime(start),
            endTime: formatDateTime(end),
            areaId: userStore.userInfo?.areaId,
            current: 1,
            size: 1000 // 获取更多数据用于导出
        };

        // 专门为导出获取更完整的数据
        const result = await request.get('/sensor/history', { params });
        const exportDataList = result.data.records || [];

        if (exportDataList.length === 0) {
            ElMessage.warning('没有找到可导出的数据');
            return;
        }

        // 准备导出数据
        const exportData = exportDataList.map((item: MonthlyData) => ({
            '传感器名称': item.sensorName,
            '参数名称': item.paramName,
            '数值': item.value,
            '单位': item.paramSign,
            '时间': formatTime(item.dataTime)
        }));

        // 创建工作簿和工作表
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, '近一个月数据');

        // 设置列宽
        const colWidths = [
            { wch: 20 }, // 传感器名称
            { wch: 15 }, // 参数名称
            { wch: 10 }, // 数值
            { wch: 8 },  // 单位
            { wch: 20 }  // 时间
        ];
        worksheet['!cols'] = colWidths;

        // 导出文件
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

        // 生成文件名：区域名-月度数据-日期
        const areaName = userStore.userInfo?.areaName || '未知区域';
        const date = new Date().toISOString().split('T')[0];
        saveAs(blob, `${areaName}-月度数据-${date}.xlsx`);

        ElMessage.success(`数据导出成功，共 ${exportDataList.length} 条记录`);

        // 不需要清空当前显示的数据，保持用户体验的连续性
    } catch (error) {
        console.error('导出数据失败:', error);
        ElMessage.error('导出数据失败');
    } finally {
        exporting.value = false;
    }
};

onMounted(() => {
    if (localStorage.getItem('token')) {
        fetchMonthlyData();
    }
    // 每5分钟刷新一次数据
    dataFetchTimer = window.setInterval(fetchMonthlyData, 5 * 60 * 1000);
});

onUnmounted(() => {
    if (scrollTimer) {
        clearInterval(scrollTimer);
    }
    if (dataFetchTimer) {
        clearInterval(dataFetchTimer);
    }
});
</script>

<style scoped>
.monthly-data-container {
    margin-bottom: 16px;
}

.monthly-card {
    transition: transform 0.3s ease;
}

.monthly-card:hover {
    transform: translateY(-5px);
}

.header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
    color: #909399;
}

.loading-icon {
    font-size: 24px;
    margin-bottom: 8px;
    animation: rotating 2s linear infinite;
}

@keyframes rotating {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}

.data-list {
    padding: 8px;
}

.data-item {
    padding: 12px;
    border-bottom: 1px solid #f0f0f0;
    transition: background-color 0.3s;
}

.data-item:last-child {
    border-bottom: none;
}

.data-item:hover {
    background-color: #f5f7fa;
}

.data-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
}

.sensor-name {
    font-weight: bold;
    color: #303133;
}

.data-time {
    font-size: 12px;
    color: #909399;
}

.data-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.data-value {
    font-size: 16px;
    font-weight: 500;
    color: #409EFF;
}

:deep(.el-card__header) {
    padding: 12px 16px;
    border-bottom: 1px solid #f0f0f0;
}

:deep(.el-scrollbar__wrap) {
    scroll-behavior: smooth;
}
</style>