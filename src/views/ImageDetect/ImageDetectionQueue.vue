<template>
    <div class="detection-queue">
        <h4>
            检测队列 (选中 {{ imageIds.length }} 张, 待处理 {{ processingQueue.length }} 张)
        </h4>
        <el-button @click="startDetection"
            :disabled="isDetecting || imageIds.length === 0 || processingQueue.length === 0" :loading="isDetecting"
            type="primary" size="small">
            {{ isDetecting ? '检测中...' : '开始检测选中图片' }}
        </el-button>
        <el-divider />

        <el-table :data="detectionStatus" style="width: 100%" v-loading="isDetecting && detectionStatus.length > 0"
            empty-text="请先在上方列表选择图片">
            <el-table-column prop="imageId" label="图片 ID" width="180">
                <template #default="scope">
                    <el-tooltip :content="scope.row.imageId" placement="top">
                        <span>{{ scope.row.imageId.substring(0, 8) }}...</span>
                    </el-tooltip>
                    <!-- 修改为使用 el-image 组件 -->
                    <el-image v-if="scope.row.result?.originUrl"
                        style="width: 24px; height: 24px; margin-left: 5px; cursor: pointer;"
                        :src="scope.row.result.originUrl" :preview-src-list="[scope.row.result.originUrl]"
                        hide-on-click-modal preview-teleported fit="cover">
                        <template #error>
                            <el-icon>
                                <View />
                            </el-icon>
                        </template>
                    </el-image>
                </template>
            </el-table-column>
            <el-table-column label="状态" width="120">
                <template #default="scope">
                    <el-tag :type="getStatusTagType(scope.row.status)" disable-transitions>
                        <el-icon v-if="scope.row.status === 'processing'" class="is-loading"
                            style="vertical-align: middle; margin-right: 4px;">
                            <Loading />
                        </el-icon>
                        {{ getStatusText(scope.row.status) }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column label="检测结果">
                <template #default="scope">
                    <span v-if="scope.row.status === 'success' && scope.row.result">
                        <el-tag :type="scope.row.result.hasVirus ? 'danger' : 'success'" size="small">
                            {{ scope.row.result.hasVirus ? '可能检测到虫害' : '未检测到虫害' }}
                        </el-tag>
                        <!-- 修改结果图的显示方式 -->
                        <el-image v-if="scope.row.result.resultUrl"
                            style="width: 24px; height: 24px; margin-left: 10px; cursor: pointer;"
                            :src="scope.row.result.resultUrl" :preview-src-list="[scope.row.result.resultUrl]"
                            hide-on-click-modal preview-teleported fit="cover">
                            <template #error>
                                <el-icon>
                                    <Link />
                                </el-icon>
                            </template>
                            <template #placeholder>
                                <div style="display: flex; align-items: center;">
                                    <span style="margin-right: 5px;">查看结果图</span>
                                    <el-icon>
                                        <Link />
                                    </el-icon>
                                </div>
                            </template>
                        </el-image>
                        <span v-else-if="!scope.row.result.hasVirus"
                            style="margin-left: 10px; font-size: 12px; color: #909399;">(无结果图)</span>
                    </span>
                    <span v-else style="color: #909399; font-size: 12px;">--</span>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, defineProps, defineEmits } from 'vue';
import { ElMessage, ElTable, ElTableColumn, ElTag, ElButton, ElDivider, ElIcon, ElTooltip, ElLink } from 'element-plus';
import { Loading, View, Link } from '@element-plus/icons-vue';
import { executeDetection } from '@/services/image'; // API 调用

// 定义从 API 获取的检测结果结构
interface DetectionResult {
    originImageId: string;
    resultImageId: string | null;
    originUrl: string;
    resultUrl: string | null;
    hasVirus: boolean;
}

// 定义表格中每一行的状态结构
interface DetectionStatus {
    imageId: string;
    status: 'pending' | 'processing' | 'success' | 'failed';
    result?: DetectionResult; // 检测成功或失败时的结果数据
    errorMessage?: string; // 检测失败时的错误信息
}

const props = defineProps<{
    imageIds: string[]; // 从父组件接收选中的图片 ID 列表
}>();

// 添加 emit 定义，用于通知父组件刷新列表
const emit = defineEmits(['detection-start', 'detection-complete']);

const processingQueue = ref<string[]>([]); // 待处理的图片 ID 队列
const detectionStatus = ref<DetectionStatus[]>([]); // 表格显示的数据源
const isDetecting = ref(false); // 是否正在执行检测流程

// 监听父组件传入的 imageIds 变化
watch(() => props.imageIds, (newIds) => {
    // 当选中的图片列表变化时，更新待处理队列和表格状态
    // 只将当前不在表格中或状态不是 'success' 的 ID 加入队列
    const existingIds = new Set(detectionStatus.value.map(item => item.imageId));
    const newStatuses = newIds
        .filter(id => !existingIds.has(id)) // 添加新选中的
        .map(id => ({ imageId: id, status: 'pending' } as DetectionStatus));

    // 更新表格数据，保留已有的，添加新的
    detectionStatus.value = [
        ...detectionStatus.value.filter(item => newIds.includes(item.imageId)), // 保留仍然被选中的
        ...newStatuses
    ].sort((a, b) => newIds.indexOf(a.imageId) - newIds.indexOf(b.imageId)); // 按选中顺序排序

    // 更新待处理队列，只包含状态为 'pending' 的 ID
    processingQueue.value = detectionStatus.value
        .filter(item => item.status === 'pending')
        .map(item => item.imageId);

    // 如果当前不在检测中，则允许重新开始
    if (!isDetecting.value) {
        // isDetecting.value = false; // 这行似乎不需要，因为 watch 外部会控制
    }
    console.log("Detection queue updated. Pending:", processingQueue.value.length);

}, { deep: true }); // 使用 deep watch 确保数组内部变化也能被监听到

// 更新指定图片 ID 的状态和结果
const updateStatus = (imageId: string, status: DetectionStatus['status'], result?: DetectionResult, errorMessage?: string) => {
    const index = detectionStatus.value.findIndex(item => item.imageId === imageId);
    if (index !== -1) {
        detectionStatus.value[index].status = status;
        detectionStatus.value[index].result = result; // 即使失败也可能需要清空 result
        detectionStatus.value[index].errorMessage = errorMessage; // 记录错误信息
        console.log(`Status updated for ${imageId}: ${status}`);
    }
};

// 开始执行检测队列
const startDetection = async () => {
    // 防止重复点击或在无待处理项时执行
    if (isDetecting.value || processingQueue.value.length === 0) {
        if (processingQueue.value.length === 0 && props.imageIds.length > 0) {
            ElMessage.info('所有选中的图片都已处理或正在处理。');
        }
        return;
    }
    isDetecting.value = true;
    ElMessage.info(`开始检测 ${processingQueue.value.length} 张图片...`);

    // 触发检测开始事件，通知父组件刷新列表
    // emit('detection-start');

    // 创建当前待处理队列的副本进行迭代，防止 watch 修改队列导致问题
    const queueToProcess = [...processingQueue.value];
    processingQueue.value = []; // 清空待处理队列，表示这些已开始处理

    for (const imageId of queueToProcess) {
        // 检查是否在处理过程中列表发生了变化（例如用户取消了选择）
        const currentItem = detectionStatus.value.find(item => item.imageId === imageId);
        if (!currentItem || currentItem.status !== 'pending') {
            console.log(`Skipping ${imageId}, status changed or removed.`);
            continue; // 如果状态不再是 pending（可能被 watch 更新），则跳过
        }

        updateStatus(imageId, 'processing'); // 更新状态为处理中
        try {
            console.log(`Executing detection for ${imageId}`);
            const response = await executeDetection(imageId); // 调用 API
            if (response.code === 200) {
                updateStatus(imageId, 'success', response.data);
                console.log(`Detection success for ${imageId}`);
            } else {
                // API 返回错误码
                const errorMsg = `检测失败: ${response.info || '未知错误'}`;
                updateStatus(imageId, 'failed', undefined, errorMsg);
                console.error(`Detection failed for ${imageId}:`, response.info);
                ElMessage.error(`图片 ${imageId.substring(0, 8)}... ${errorMsg}`);
                // 这里可以选择中断循环或继续处理下一个
                // break; // 如果需要中断
            }
        } catch (error) {
            // 网络或其他请求异常
            const errorMsg = error instanceof Error ? error.message : '网络或服务异常';
            updateStatus(imageId, 'failed', undefined, errorMsg);
            console.error(`Detection request exception for ${imageId}:`, error);
            ElMessage.error(`图片 ${imageId.substring(0, 8)}... 检测请求异常: ${errorMsg}`);
            // 这里可以选择中断循环或继续处理下一个
            // break; // 如果需要中断
        }
        // 可以在这里添加一个小的延迟，避免请求过于频繁（如果需要）
        // await new Promise(resolve => setTimeout(resolve, 100));
    }

    isDetecting.value = false;
    ElMessage.success('检测队列处理完成。');
    console.log("Detection queue processing finished.");

    // emit('detection-complete');
};

// --- Helper functions for UI ---
const getStatusTagType = (status: DetectionStatus['status']): ('primary' | 'warning' | 'success' | 'danger' | 'info') => {
    switch (status) {
        case 'pending': return 'info';
        case 'processing': return 'primary';
        case 'success': return 'success';
        case 'failed': return 'danger';
        default: return 'info';
    }
};

const getStatusText = (status: DetectionStatus['status']): string => {
    switch (status) {
        case 'pending': return '待处理';
        case 'processing': return '处理中';
        case 'success': return '成功';
        case 'failed': return '失败';
        default: return '未知';
    }
};

</script>

<style scoped>
.detection-queue {
    margin-top: 20px;
}

.el-table .el-tag {
    /* 表格内标签样式微调 */
}

.el-link {
    vertical-align: middle;
    /* 让链接图标和文字对齐 */
    margin-left: 5px;
}

.el-icon--right {
    margin-left: 2px;
}
</style>