<template>
    <div class="uploader-container">
        <el-upload class="image-uploader" action="#" :http-request="handleUpload" 
            :before-upload="beforeImageUpload" :disabled="!isFarmAreaSelected || isSubscribing"
            :multiple="true" :drag="true" :limit="10" :show-file-list="true"
            :on-exceed="handleExceed" list-type="picture">
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
                <em>点击上传或拖拽文件到此处</em>
            </div>
            <template #tip>
                <div class="el-upload__tip">
                    只能上传 jpg/png 文件，且不超过 5MB (需要先选择农场和区域)
                    <span v-if="isSubscribing" style="color: red;"> (MQTT订阅中，暂停手动上传)</span>
                </div>
            </template>
        </el-upload>
        <div v-if="uploadProgress > 0 && uploadProgress < 100">
            <el-progress :percentage="uploadProgress" />
        </div>
        <div v-if="uploadResults.length > 0" class="upload-results">
            <h4>上传结果：</h4>
            <el-table :data="uploadResults" style="width: 100%" size="small">
                <el-table-column prop="fileName" label="文件名" width="180" />
                <el-table-column prop="status" label="状态">
                    <template #default="scope">
                        <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
                            {{ scope.row.status === 'success' ? '成功' : '失败' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="message" label="消息" />
            </el-table>
            <div class="clear-results">
                <el-button size="small" @click="clearResults">清除结果</el-button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, defineProps, defineEmits } from 'vue';
import { ElMessage, type UploadProps, type UploadRequestOptions, ElMessageBox } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { uploadImage } from '@/services/image'; // 假设的 API 服务

interface UploadResult {
    fileName: string;
    status: 'success' | 'error';
    message: string;
    data?: any;
}

const props = defineProps<{
    farm: string;
    area: string;
    isSubscribing?: boolean; // 从父组件接收 MQTT 订阅状态
}>();

const emit = defineEmits(['upload-success']);

const uploadProgress = ref(0);
const uploadResults = ref<UploadResult[]>([]);
const uploadingCount = ref(0);

const isFarmAreaSelected = computed(() => !!props.farm && !!props.area);

const beforeImageUpload: UploadProps['beforeUpload'] = (rawFile) => {
    if (!isFarmAreaSelected.value) {
        ElMessage.error('请先选择农场和区域!');
        return false;
    }
    if (rawFile.type !== 'image/jpeg' && rawFile.type !== 'image/png') {
        ElMessage.error('图片必须是 JPG 或 PNG 格式!');
        return false;
    }
    if (rawFile.size / 1024 / 1024 > 5) {
        ElMessage.error('图片大小不能超过 5MB!');
        return false;
    }
    return true;
};

const handleExceed = (files: File[]) => {
    ElMessageBox.alert(
        `当前限制选择 10 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + 10} 个文件`,
        '提示',
        {
            confirmButtonText: '确定',
        }
    );
};

const handleUpload = async (options: UploadRequestOptions) => {
    const { file } = options;
    uploadingCount.value++;
    
    // 如果是第一个开始上传的文件，重置进度
    if (uploadingCount.value === 1) {
        uploadProgress.value = 0;
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('farm', props.farm);
    formData.append('area', props.area);

    try {
        // 使用 axios 或其他库上传，并监听进度
        const response = await uploadImage(formData, (progressEvent) => {
            if (progressEvent.total) {
                // 这里只显示当前文件的上传进度
                uploadProgress.value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            }
        });

        if (response.code === 200) {
            // 添加到上传结果列表
            uploadResults.value.push({
                fileName: (file as File).name,
                status: 'success',
                message: '上传成功',
                data: response.data
            });
            
            // 触发事件通知父组件
            emit('upload-success', response.data);
        } else {
            uploadResults.value.push({
                fileName: (file as File).name,
                status: 'error',
                message: `上传失败: ${response.info}`
            });
            ElMessage.error(`图片 ${(file as File).name} 上传失败: ${response.info}`);
        }
    } catch (error) {
        console.error('上传错误:', error);
        uploadResults.value.push({
            fileName: (file as File).name,
            status: 'error',
            message: '上传失败，请检查网络或联系管理员'
        });
        ElMessage.error(`图片 ${(file as File).name} 上传失败，请检查网络或联系管理员。`);
    } finally {
        uploadingCount.value--;
        // 所有文件上传完成后，隐藏进度条
        if (uploadingCount.value === 0) {
            setTimeout(() => {
                uploadProgress.value = 0;
            }, 500); // 延迟半秒隐藏进度条，让用户看到100%
        }
    }
};

const clearResults = () => {
    uploadResults.value = [];
};
</script>

<style scoped>
.uploader-container {
    margin-bottom: 20px;
}

.image-uploader .el-upload {
    border: 1px dashed var(--el-border-color);
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);
}

.image-uploader .el-upload:hover {
    border-color: var(--el-color-primary);
}

.el-icon.el-icon--upload {
    font-size: 67px;
    color: #c0c4cc;
    width: 178px;
    height: 178px;
    text-align: center;
}

.el-upload__text {
    width: 178px;
    /* 与图标宽度一致 */
    text-align: center;
    /* 文本居中 */
}

.upload-results {
    margin-top: 20px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 10px;
}

.clear-results {
    margin-top: 10px;
    text-align: right;
}
</style>