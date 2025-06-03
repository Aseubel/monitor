<template>
    <div class="history-query-container">
        <el-card class="query-card">
            <!-- <template #header>
                <div class="card-header">
                    <span>历史数据查询</span>
                </div>
            </template> -->
            <el-form :model="queryForm" label-width="80px" size="small">
                <el-row :gutter="16">
                    <el-col :span="12">
                        <el-form-item label="开始时间">
                            <el-date-picker v-model="queryForm.startTime" type="datetime" placeholder="选择开始时间"
                                format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :disabled="loading"
                                style="width: 100%" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="结束时间">
                            <el-date-picker v-model="queryForm.endTime" type="datetime" placeholder="选择结束时间"
                                format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :disabled="loading"
                                style="width: 100%" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-form-item>
                    <el-button type="primary" @click="handleQuery" :loading="loading">查询</el-button>
                    <el-button @click="resetForm" :disabled="loading">重置</el-button>
                </el-form-item>
            </el-form>

            <el-table v-loading="loading" :data="historyData" style="width: 100%" max-height="300" border stripe>
                <el-table-column prop="sensorName" label="传感器名称" min-width="120" show-overflow-tooltip />
                <el-table-column prop="paramName" label="参数名称" min-width="80" />
                <el-table-column prop="value" label="数值" min-width="80">
                    <template #default="{ row }">
                        {{ row.value }} {{ row.paramSign }}
                    </template>
                </el-table-column>
                <el-table-column prop="dataTime" label="时间" min-width="150" show-overflow-tooltip />
            </el-table>

            <div class="pagination-container">
                <el-pagination v-model:current-page="queryForm.current" v-model:page-size="queryForm.size"
                    :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper" :total="total"
                    @size-change="handleSizeChange" @current-change="handleCurrentChange" />
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useUserStore } from '../stores/user';
import request from '../utils/request';
import { ElMessage } from 'element-plus';

interface HistoryData {
    id: number;
    sensorParamId: number;
    sensorId: number;
    value: number;
    dataTime: string;
    sensorName: string;
    paramName: string;
    paramSign: string;
}

interface QueryForm {
    startTime: string;
    endTime: string;
    areaId?: number;
    sensorTypeId?: number;
    current: number;
    size: number;
}

const userStore = useUserStore();
const loading = ref(false);
const historyData = ref<HistoryData[]>([]);
const total = ref(0);

// 初始化查询表单
const queryForm = reactive<QueryForm>({
    startTime: '',
    endTime: '',
    current: 1,
    size: 10
});

// 设置默认时间范围（当前时间前后12小时）
const initDateRange = () => {
    const now = new Date();
    const end = new Date(now);
    const start = new Date(now);
    start.setHours(now.getHours() - 12);

    queryForm.endTime = formatDateTime(end);
    queryForm.startTime = formatDateTime(start);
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

// 查询历史数据
const fetchHistoryData = async () => {
    loading.value = true;
    try {
        // 添加区域ID
        if (userStore.userInfo?.areaId) {
            queryForm.areaId = userStore.userInfo.areaId;
        }

        const result = await request.get('/sensor/history', { params: queryForm });
        historyData.value = result.data.records || [];
        total.value = result.data.total || 0;
    } catch (error) {
        console.error('获取历史数据失败:', error);
    } finally {
        loading.value = false;
    }
};

// 查询按钮点击事件
const handleQuery = () => {
    queryForm.current = 1; // 重置页码
    fetchHistoryData();
};

// 重置表单
const resetForm = () => {
    queryForm.current = 1;
    initDateRange();
    fetchHistoryData();
};

// 处理页码变化
const handleCurrentChange = (val: number) => {
    queryForm.current = val;
    fetchHistoryData();
};

// 处理每页条数变化
const handleSizeChange = (val: number) => {
    queryForm.size = val;
    queryForm.current = 1;
    fetchHistoryData();
};

onMounted(() => {
    if (localStorage.getItem('token')) {
        initDateRange();
        // fetchHistoryData();
    }
});
</script>

<style scoped>
.history-query-container {
    margin-bottom: 16px;
}

.query-card {
    transition: transform 0.3s ease;
}

.query-card:hover {
    transform: translateY(-5px);
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.pagination-container {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
}

:deep(.el-card__header) {
    padding: 12px 16px;
    border-bottom: 1px solid #f0f0f0;
}
</style>