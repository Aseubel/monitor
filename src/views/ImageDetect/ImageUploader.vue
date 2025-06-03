<template>
    <div class="uploader-container">
        <el-upload class="image-uploader" action="#" :http-request="handleUpload" :show-file-list="false"
            :before-upload="beforeImageUpload" :disabled="!isFarmAreaSelected || isSubscribing">
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
                <em>点击上传</em>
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
    </div>
</template>

<script setup lang="ts">
import { ref, computed, defineProps, defineEmits } from 'vue';
import { ElMessage, type UploadProps, type UploadRequestOptions } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { uploadImage } from '@/services/image'; // 假设的 API 服务

const props = defineProps<{
    farm: string;
    area: string;
    isSubscribing?: boolean; // 从父组件接收 MQTT 订阅状态
}>();

const emit = defineEmits(['upload-success']);

const uploadProgress = ref(0);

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

const handleUpload = async (options: UploadRequestOptions) => {
    const { file } = options;
    uploadProgress.value = 0; // 重置进度

    const formData = new FormData();
    formData.append('image', file);
    formData.append('farm', props.farm);
    formData.append('area', props.area);

    try {
        // 使用 axios 或其他库上传，并监听进度
        const response = await uploadImage(formData, (progressEvent) => {
            if (progressEvent.total) {
                uploadProgress.value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            }
        });

        if (response.code === 200) {
            ElMessage.success('图片上传成功!');
            emit('upload-success', response.data); // 触发事件通知父组件
        } else {
            ElMessage.error(`图片上传失败: ${response.info}`);
        }
    } catch (error) {
        console.error('上传错误:', error);
        ElMessage.error('图片上传失败，请检查网络或联系管理员。');
    } finally {
        uploadProgress.value = 0; // 上传结束后隐藏进度条
    }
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
</style>