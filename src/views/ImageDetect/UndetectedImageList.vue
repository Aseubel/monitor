<template>
    <div class="undetected-image-list">
        <h4>待检测图片列表 ({{ images.length }} 张)</h4>

        <!-- 添加时间选择器 -->
        <div class="filter-row">
            <el-date-picker v-model="dateRange" type="datetimerange" range-separator="至" start-placeholder="开始时间"
                end-placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DDTHH:mm:ss"
                :disabled="!isFarmAreaSelected" :clearable="false" @change="handleDateChange" />
            <el-button @click="fetchImages" :loading="isLoading" size="small" :disabled="!isFarmAreaSelected">
                刷新列表
            </el-button>
            <el-button @click="toggleSelectAllImages" size="small" type="primary"
                :disabled="!isFarmAreaSelected || images.length === 0 || isLoading">
                {{ selectedImageIds.length > 0 ? '取消选择' : '全选图片' }}
            </el-button>
        </div>

        <el-divider />
        <div v-if="isLoading" class="loading-state">
            <el-icon class="is-loading">
                <Loading />
            </el-icon>
            <span>加载中...</span>
        </div>
        <div v-else-if="!isFarmAreaSelected" class="empty-state">
            请先选择农场和区域以查看图片。
        </div>
        <div v-else-if="images.length === 0 && !isLoading" class="empty-state">
            当前农场/区域没有待检测的图片。
        </div>
        <el-checkbox-group v-else v-model="selectedImageIds" @change="handleSelectionChange" class="image-grid">
            <el-card v-for="image in images" :key="image.imageId" shadow="hover" class="image-card">
                <el-image style="width: 100%; height: 150px" :src="image.imageUrl" fit="contain"
                    :preview-src-list="[image.imageUrl]" hide-on-click-modal preview-teleported />
                <div style="padding: 10px;">
                    <el-checkbox :value="image.imageId" size="large">
                    </el-checkbox>
                    <span class="image-id-display">{{ image.createTime }}</span>
                </div>
            </el-card>
        </el-checkbox-group>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, defineProps, defineEmits, defineExpose, onMounted } from 'vue';
import { ElMessage, ElCheckboxGroup, ElCheckbox, ElCard, ElImage, ElIcon, ElDivider, ElButton, ElDatePicker, type CheckboxValueType } from 'element-plus';
import { Loading } from '@element-plus/icons-vue';
import { fetchUndetectedImages } from '@/services/image';

// 定义从 API 获取的图片信息结构
interface UndetectedImageInfo {
    imageId: string;
    imageUrl: string;
    createTime: string;
}

const props = defineProps<{
    farm: string;
    area: string;
}>();

const emit = defineEmits(['selection-change']);

const images = ref<UndetectedImageInfo[]>([]);
const selectedImageIds = ref<string[]>([]);
const isLoading = ref(false);
const dateRange = ref<[string, string]>(['', '']);

const isFarmAreaSelected = computed(() => !!props.farm && !!props.area);

// 设置当天的时间范围
const setTodayDateRange = () => {
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    // 格式化为 YYYY-MM-DD HH:mm:ss
    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
    };

    dateRange.value = [
        formatDate(startOfDay),
        formatDate(endOfDay)
    ];
};

// 处理日期变化
const handleDateChange = () => {
    if (isFarmAreaSelected.value) {
        fetchImages();
    }
};

// 切换全选/取消选择
const toggleSelectAllImages = () => {
    if (selectedImageIds.value.length > 0) {
        // 如果已经选择了至少一张图片，则取消所有选择
        selectedImageIds.value = [];
    } else {
        // 如果没有选择任何图片，则全选
        selectedImageIds.value = images.value.map(image => image.imageId);
    }
    // 通知父组件选择已更新
    emit('selection-change', selectedImageIds.value);
};

// 获取未检测图片列表的函数
const fetchImages = async () => {
    if (!isFarmAreaSelected.value) {
        images.value = []; // 清空列表
        selectedImageIds.value = []; // 清空选择
        emit('selection-change', []); // 通知父组件选择已清空
        return; // 如果未选择农场区域，则不请求
    }

    isLoading.value = true;
    selectedImageIds.value = []; // 刷新时清空选择
    emit('selection-change', []); // 通知父组件选择已清空

    try {
        console.log(`获取未检测图片: farm=${props.farm}, area=${props.area}, startTime=${dateRange.value[0]}, endTime=${dateRange.value[1]}`);
        const response = await fetchUndetectedImages({
            farm: props.farm,
            area: props.area,
            startTime: dateRange.value[0],
            endTime: dateRange.value[1]
        });
        if (response.code === 200) {
            images.value = response.data || []; // 确保 data 存在，否则为空数组
            console.log(`获取到 ${images.value.length} 张未检测图片`);
        } else {
            images.value = []; // 出错时清空列表
            ElMessage.error(`获取未检测图片失败: ${response.info}`);
        }
    } catch (error) {
        images.value = []; // 异常时清空列表
        console.error('获取未检测图片异常:', error);
        ElMessage.error('获取未检测图片失败，请检查网络或联系管理员。');
    } finally {
        isLoading.value = false;
    }
};

const handleSelectionChange = (value: CheckboxValueType[]) => {
    // 因为我们知道 label 都是 string，所以这里可以安全地断言为 string[]
    emit('selection-change', value as string[]);
};

// 组件挂载时设置默认时间范围为当天
onMounted(() => {
    setTodayDateRange();
});

// 监听农场或区域变化，自动刷新列表
watch(() => [props.farm, props.area], () => {
    if (isFarmAreaSelected.value) {
        fetchImages();
    }
}, { immediate: true });

// 暴露 fetchImages 方法给父组件调用
defineExpose({
    fetchImages
});
</script>

<style scoped>
.undetected-image-list {
    margin-top: 20px;
}

.filter-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 10px;
    margin-bottom: 10px;
}

.image-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    /* 响应式网格布局 */
    gap: 15px;
    /* 网格间距 */
    margin-top: 15px;
}

.image-card {
    /* 卡片样式 */
}

.image-card .el-card__body {
    padding: 0;
    /* 去除卡片内部padding，让图片填满 */
}

.image-id-display {
    font-size: 12px;
    color: #909399;
    margin-left: 10px;
    word-break: break-all;
    /* 防止 ID 过长溢出 */
}

.loading-state,
.empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100px;
    color: #909399;
    font-size: 14px;
}

.loading-state .el-icon {
    margin-right: 5px;
}
</style>