<template>
    <div class="monitor-container">
        <el-row :gutter="16">
            <!-- 左侧：实时数据展示 -->
            <el-col :span="16">
                <div class="left-panel">
                    <!-- 实时传感器数据卡片 -->
                    <el-empty v-if="hasError" description="获取数据失败" :image-size="100">
                        <el-button type="primary" @click="fetchSensorData">重试</el-button>
                    </el-empty>

                    <el-empty v-else-if="!loading && Object.keys(sensorData).length === 0" description="暂无传感器数据"
                        :image-size="100">
                    </el-empty>

                    <el-row v-else :gutter="6">
                        <el-col :xs="24" :sm="12" :md="12" :lg="8" v-for="(data, sensorName) in sensorData"
                            :key="sensorName">
                            <el-card class="sensor-card compact-card"
                                :class="{ 'environment-card': isEnvironmentSensor(sensorName) }">
                                <template #header>
                                    <div class="card-header">
                                        <el-tooltip :content="sensorName" effect="dark" placement="top">
                                            <span class="sensor-title">{{ sensorName }}</span>
                                        </el-tooltip>
                                        <el-tag size="small" type="success" effect="dark">
                                            {{ getLastUpdateTime(data) }}
                                        </el-tag>
                                    </div>
                                </template>
                                <div class="sensor-data">
                                    <template v-if="isEnvironmentSensor(sensorName)">
                                        <div v-if="loading" class="chart-loading">
                                            <el-icon class="loading-icon">
                                                <Loading />
                                            </el-icon>
                                            加载数据中...
                                        </div>
                                        <div v-else-if="data && data.length > 0" class="environment-data-row">
                                            <div v-for="item in data" :key="item.paramName" class="data-item">
                                                <el-statistic :title="item.paramName" :value="item.value || 0">
                                                    <template #suffix>
                                                        <span class="unit">{{ item.paramSign }}</span>
                                                    </template>
                                                </el-statistic>
                                            </div>
                                        </div>
                                        <el-empty v-else description="暂无数据" :image-size="50"></el-empty>
                                    </template>
                                    <template v-else>
                                        <div v-if="data && data.length > 0">
                                            <div v-for="item in data" :key="item.paramName" class="data-item">
                                                <el-statistic :title="item.paramName" :value="item.value || 0">
                                                    <template #suffix>
                                                        <span class="unit">{{ item.paramSign }}</span>
                                                    </template>
                                                </el-statistic>
                                            </div>
                                        </div>
                                        <el-empty v-else description="暂无数据" :image-size="50"></el-empty>
                                    </template>
                                </div>
                            </el-card>
                        </el-col>
                    </el-row>
                </div>
            </el-col>

            <!-- 右侧：历史数据 -->
            <el-col :span="8">
                <div class="right-panel">
                    <!-- 右下：历史数据查询 -->
                    <div class="history-panel">
                        <history-data-query :key="userStore.userInfo?.areaId" />
                    </div>
                </div>
            </el-col>
        </el-row>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'
import * as echarts from 'echarts'
import request from '../utils/request'
import HistoryDataQuery from '../components/HistoryDataQuery.vue'

interface SensorData {
    id: null
    sensorParamId: null
    sensorId: null
    value: number
    updatedAt: string
    sensorName: string
    paramName: string
    paramSign: string
}

const loading = ref(true)
const hasError = ref(false)
const userStore = useUserStore()
const sensorData = ref<Record<string, SensorData[]>>({})
let timer: number | null = null

watch(
    () => userStore.userInfo?.areaId,
    (newAreaId) => {
        if (newAreaId) {
            fetchSensorData()
        }
    }
)

const fetchSensorData = async () => {
    loading.value = true
    hasError.value = false
    try {
        const params = {
            areaId: userStore.userInfo?.areaId
        }
        const result = await request.get('/sensor/realtime', { params })
        sensorData.value = result.data || {}
        loading.value = false
    } catch (error) {
        // 错误已在请求拦截器中处理
        loading.value = false
        hasError.value = true
        sensorData.value = {}
    }
}

const isEnvironmentSensor = (sensorName: string) => {
    // 识别n合一环境传感器
    return sensorName.includes('合一') || sensorName.includes('合1')    // sensorName.includes('合1环境传感器') || sensorName.includes('合一') || sensorName.includes('环境传感器')
}

const getLastUpdateTime = (data: SensorData[]) => {
    if (!data || !data.length) return ''
    else return data[0].updatedAt
}


const getParamColor = (paramName: string) => {
    const colorMap: Record<string, string> = {
        '温度': '#ff6b6b',
        '湿度': '#4ecdc4',
        '二氧化碳': '#45b7d1'
    }
    return colorMap[paramName] || '#409EFF'
}

onMounted(() => {
    fetchSensorData()
    timer = window.setInterval(fetchSensorData, 61 * 1000) // 每61秒刷新一次
})

onUnmounted(() => {
    if (timer) {
        clearInterval(timer)
    }
})

// 不再需要处理图表的resize事件
</script>

<style scoped>
.monitor-container {
    height: 100vh;
    /* overflow: hidden; */
    padding: 6px;
    box-sizing: border-box;
    display: flex;
}

/* 左右面板布局 */
.left-panel,
.right-panel {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.panel-header-card {
    margin-bottom: 8px;
}

/* 传感器卡片样式 */
.sensor-card {
    margin-bottom: 6px;
    transition: transform 0.2s ease;
    max-height: calc((100vh - 40px) / 4);
}

.sensor-card:hover {
    transform: translateY(-2px);
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.9em;
}

.sensor-title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 70%;
}

.environment-card .sensor-data {
    height: auto;
    min-height: 60px;
    /* 减小高度以适应更紧凑的布局 */
}

.environment-data-row {
    display: flex;
    flex-direction: row;
    justify-content: space-around;
    align-items: center;
    width: 100%;
    height: 100%;
    padding: 5px 0;
}

.chart-container {
    width: 100%;
    height: 100%;
}

.chart {
    width: 100%;
    height: 100%;
}

.data-item {
    text-align: center;
    padding: 3px 5px;
    /* 减小内边距以适应更紧凑的布局 */
    flex: 1;
}

.unit {
    margin-left: 2px;
    font-size: 12px;
    color: #909399;
}

.chart-loading {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    color: #909399;
    font-size: 12px;
}

.loading-icon {
    font-size: 18px;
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

.chart-container {
    position: relative;
}

/* 右侧面板布局 */
.monthly-panel {
    margin-bottom: 8px;
}

.history-panel {
    margin-bottom: 8px;
}

/* 紧凑卡片样式 */
.compact-card {
    --el-card-padding: 6px;
}

/* Element Plus 组件样式覆盖 */
:deep(.el-card__header) {
    padding: 6px 10px;
    border-bottom: 1px solid #f0f0f0;
    min-height: auto;
}

:deep(.el-card__body) {
    padding: 6px;
    overflow: auto;
}

:deep(.el-statistic__head) {
    margin-bottom: 2px;
    font-size: 12px;
}

:deep(.el-statistic__content) {
    color: #409EFF;
    font-size: 14px;
    /* 减小字体大小以适应更紧凑的布局 */
}

:deep(.el-row) {
    margin-bottom: 0 !important;
}

:deep(.el-scrollbar__wrap) {
    max-height: calc(100vh - 100px);
}

/* 优化左侧面板布局 */
.left-panel .el-row {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    height: 100%;
    overflow-y: auto;
}

.left-panel .el-col {
    display: flex;
    flex-direction: column;
}

/* 确保图表容器适应卡片大小 */
.chart-container {
    flex: 1;
    min-height: 0;
}
</style>