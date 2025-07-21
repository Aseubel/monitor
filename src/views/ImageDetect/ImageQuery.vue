<template>
    <!-- 图片查询功能 -->
    <el-card class="query-card" :body-style="{ padding: '15px' }">
        <div class="query-container">
            <!-- 添加花期选择器和时间选择器 -->
            <div class="query-form">
                <!-- 花期选择器 -->
                <el-select v-model="selectedFlowerPeriod" style="max-width: 20%;" placeholder="请选择花期"
                    :disabled="!isFarmAreaSelected" @change="handleFlowerPeriodChange">
                    <el-option label="全年" :value="'all'" />
                    <el-option label="萌芽期" :value="'budding'" />
                    <el-option label="开花期" :value="'flowering'" />
                    <el-option label="结果期" :value="'fruiting'" />
                    <el-option label="成熟期" :value="'ripening'" />
                    <el-option label="休眠期" :value="'dormancy'" />
                </el-select>

                <el-date-picker v-model="dateRange" type="datetimerange" range-separator="至" start-placeholder="开始时间"
                    end-placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DDTHH:mm:ss"
                    :disabled="!isFarmAreaSelected" :clearable="false" @change="handleDateChange"
                    :disabled-date="disabledDate" />
                <!-- 添加虫害类型选择器 -->
                <el-select v-model="pestType" style="max-width: 20%;" placeholder="请选择虫害类型"
                    :disabled="!isFarmAreaSelected" @change="handlePestTypeChange">
                    <el-option label="全部" :value="0" />
                    <el-option label="无虫害" :value="1" />
                    <el-option label="可能有虫害" :value="2" />
                </el-select>
                <el-button type="primary" @click="handleQuery" :loading="querying"
                    :disabled="!isFarmAreaSelected">查询</el-button>
            </div>

            <div class="query-result" v-if="imageGroups.length > 0">
                <div v-for="(group, groupIndex) in imageGroups" :key="groupIndex" class="image-group">
                    <div class="group-header">
                        <el-tag :type="hasPest(group) ? 'danger' : 'success'" size="small" effect="dark">
                            {{ hasPest(group) ? '可能检测到虫害' : '未检测到虫害' }}
                        </el-tag>
                    </div>
                    <div class="image-container">
                        <div class="image-item" v-for="(image, imageIndex) in group" :key="imageIndex">
                            <el-image :src="image.imageUrl" :alt="'图片' + imageIndex"
                                :preview-src-list="[image.imageUrl]" hide-on-click-modal preview-teleported fit="cover"
                                style="width: 100%; height: 140px;" />
                            <div class="image-info">{{ formatTime(image.createTime) }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <el-empty v-else-if="hasQueried" description="暂无图片数据" />
        </div>
    </el-card>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed, onUnmounted } from 'vue'
import { ElMessage, ElImage, ElDatePicker, ElButton, ElEmpty, ElTag, ElSelect, ElOption } from 'element-plus'
import { fetchAllImages } from '@/services/image'

// 接收父组件传递的农场和区域
const props = defineProps<{
    farm: string;
    area: string;
}>();
const querying = ref(false)
const hasQueried = ref(false)
const imageGroups = ref<any[]>([])
const dateRange = ref<[string, string]>(['', ''])
const pestType = ref<number>(0) // 默认为全部
const selectedFlowerPeriod = ref<string>('all') // 默认为全年

// 花期时间范围定义
const flowerPeriods = {
    all: { start: null, end: null, label: '全年' },
    budding: { start: '03-01', end: '04-30', label: '萌芽期' }, // 3月-4月
    flowering: { start: '05-01', end: '06-30', label: '开花期' }, // 5月-6月
    fruiting: { start: '07-01', end: '08-31', label: '结果期' }, // 7月-8月
    ripening: { start: '09-01', end: '10-31', label: '成熟期' }, // 9月-10月
    dormancy: { start: '11-01', end: '02-28', label: '休眠期' } // 11月-2月
}

// 计算属性：判断是否已选择农场和区域
const isFarmAreaSelected = computed(() => !!props.farm && !!props.area);

// 禁用日期函数
const disabledDate = (time: Date) => {
    if (selectedFlowerPeriod.value === 'all') {
        return false; // 全年不禁用任何日期
    }

    const period = flowerPeriods[selectedFlowerPeriod.value as keyof typeof flowerPeriods];
    if (!period.start || !period.end) {
        return false;
    }

    const currentYear = new Date().getFullYear();
    const timeMonth = time.getMonth() + 1;
    const timeDay = time.getDate();

    // 处理跨年的情况（如休眠期：11月-2月）
    if (selectedFlowerPeriod.value === 'dormancy') {
        const startMonth = 11;
        const endMonth = 2;
        return !(timeMonth >= startMonth || timeMonth <= endMonth);
    }

    // 其他花期的处理
    const [startMonth, startDay] = period.start.split('-').map(Number);
    const [endMonth, endDay] = period.end.split('-').map(Number);

    const startDate = new Date(currentYear, startMonth - 1, startDay);
    const endDate = new Date(currentYear, endMonth - 1, endDay);

    return time < startDate || time > endDate;
};

// 处理花期变化
const handleFlowerPeriodChange = () => {
    // 当花期变化时，重新设置时间范围
    setDateRangeForPeriod();
    if (isFarmAreaSelected.value) {
        handleQuery();
    }
};

// 根据花期设置时间范围
const setDateRangeForPeriod = () => {
    if (selectedFlowerPeriod.value === 'all') {
        setTodayDateRange();
        return;
    }

    const period = flowerPeriods[selectedFlowerPeriod.value as keyof typeof flowerPeriods];
    if (!period.start || !period.end) {
        setTodayDateRange();
        return;
    }

    const currentYear = new Date().getFullYear();

    // 处理跨年的情况（如休眠期：11月-2月）
    if (selectedFlowerPeriod.value === 'dormancy') {
        const startDate = new Date(currentYear - 1, 10, 1); // 去年11月1日
        const endDate = new Date(currentYear, 1, 28, 23, 59, 59); // 今年2月28日

        dateRange.value = [
            formatDateForPicker(startDate),
            formatDateForPicker(endDate)
        ];
        return;
    }

    // 其他花期的处理
    const [startMonth, startDay] = period.start.split('-').map(Number);
    const [endMonth, endDay] = period.end.split('-').map(Number);

    const startDate = new Date(currentYear, startMonth - 1, startDay, 0, 0, 0);
    const endDate = new Date(currentYear, endMonth - 1, endDay, 23, 59, 59);

    dateRange.value = [
        formatDateForPicker(startDate),
        formatDateForPicker(endDate)
    ];
};

// 格式化日期为选择器需要的格式
const formatDateForPicker = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};

// 处理虫害类型变化
const handlePestTypeChange = () => {
    if (isFarmAreaSelected.value) {
        handleQuery();
    }
};

// 格式化时间显示
const formatTime = (timeString: string) => {
    if (!timeString) return '';
    const date = new Date(timeString);
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes()}`;
};

// 设置当天的时间范围
const setTodayDateRange = () => {
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    dateRange.value = [
        formatDateForPicker(startOfDay),
        formatDateForPicker(endOfDay)
    ];
};

// 处理日期变化
const handleDateChange = () => {
    if (isFarmAreaSelected.value) {
        handleQuery();
    }
};

// 判断一组图片是否有虫害（通过比较组内所有图片的 imageId 是否相同）
const hasPest = (group: any[]) => {
    if (!group || group.length < 2) return false;
    const firstId = group[0].imageId;
    return group.some(image => image.imageId !== firstId);
}

// 查询图片
const handleQuery = async () => {
    if (!isFarmAreaSelected.value) {
        ElMessage.warning('请先选择农场和区域');
        return;
    }

    querying.value = true
    hasQueried.value = true
    try {
        console.log(`查询图片: farm=${props.farm}, area=${props.area}, type=${pestType.value}, startTime=${dateRange.value[0]}, endTime=${dateRange.value[1]}, flowerPeriod=${selectedFlowerPeriod.value}`);
        const res = await fetchAllImages({
            farm: props.farm,
            area: props.area,
            type: pestType.value,
            startTime: dateRange.value[0],
            endTime: dateRange.value[1]
        })
        imageGroups.value = res.data || []
    } catch (e) {
        console.error(e)
        ElMessage.error('查询图片失败')
        imageGroups.value = []
    } finally {
        querying.value = false
    }
}

// 监听父组件传递的农场和区域变化
watch(() => [props.farm, props.area], () => {
    // 当农场或区域变化时，可以选择自动查询或清空结果
    // 这里选择清空结果，让用户手动点击查询按钮
    imageGroups.value = []
    hasQueried.value = false
}, { deep: true })

// 组件挂载时设置默认时间范围
onMounted(() => {
    setDateRangeForPeriod();
});

</script>

<style scoped>
.query-container {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.query-form {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 5px;
    flex-wrap: nowrap;
    /* 防止换行 */
    overflow-x: auto;
    /* 在小屏幕上允许水平滚动 */
    padding-bottom: 5px;
    /* 为可能的滚动条留出空间 */
}

.query-result {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
}

@media (max-width: 768px) {
    .query-result {
        grid-template-columns: 1fr;
    }
}

.image-group {
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 10px;
    background-color: #fafafa;
}

.group-header {
    margin-bottom: 8px;
}

.image-container {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 10px;
}

.image-item {
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    overflow: hidden;
    background-color: white;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    transition: transform 0.2s;
}

.image-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 3px 5px rgba(0, 0, 0, 0.1);
}

.image-info {
    padding: 5px 8px;
    font-size: 12px;
    color: #606266;
    background-color: #f5f7fa;
    border-top: 1px solid #ebeef5;
    text-align: center;
}
</style>