<template>
    <div>
        <!-- 农场/区域选择 -->
        <FarmAreaSelector v-model:farm="selectedFarm" v-model:area="selectedArea" />

        <el-tabs>
            <el-tab-pane label="上传与检测">
                <!-- 使用 ImageUploader 组件 -->
                <ImageUploader :farm="selectedFarm" :area="selectedArea" :is-subscribing="isMqttSubscribing"
                    @upload-success="handleUploadSuccess" />
                <!-- 使用 MqttController 组件 -->
                <MqttController :farm="selectedFarm" :area="selectedArea" @new-image="handleNewMqttImage"
                    @subscription-change="updateMqttStatus" @upload-success="handleUploadSuccess" />
            </el-tab-pane>
            <el-tab-pane label="待检测列表">
                <!-- ref="undetectedList" 用于调用子组件方法 -->
                <UndetectedImageList ref="undetectedList" :farm="selectedFarm" :area="selectedArea"
                    @selection-change="handleSelectionChange" />
                <!-- ImageDetectionQueue 接收选中的 IDs，并添加事件监听 -->
                <ImageDetectionQueue :image-ids="selectedImageIds" @detection-start="refreshUndetectedList"
                    @detection-complete="refreshUndetectedList" />
            </el-tab-pane>
            <el-tab-pane label="图片查询">
                <ImageQuery :farm="selectedFarm" :area="selectedArea" />
            </el-tab-pane>
        </el-tabs>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import FarmAreaSelector from '@/views/ImageDetect/FarmAreaSelector.vue';
import ImageUploader from '@/views/ImageDetect/ImageUploader.vue';
import MqttController from '@/views/ImageDetect/MqttController.vue';
import UndetectedImageList from '@/views/ImageDetect/UndetectedImageList.vue'; // 确认路径正确
import ImageDetectionQueue from '@/views/ImageDetect/ImageDetectionQueue.vue';
import ImageQuery from '@/views/ImageDetect/ImageQuery.vue';

const selectedFarm = ref('');
const selectedArea = ref('');
const selectedImageIds = ref<string[]>([]);
// 类型断言，确保 ref 能正确访问子组件暴露的方法
const undetectedList = ref<InstanceType<typeof UndetectedImageList> | null>(null);
const isMqttSubscribing = ref(false);

// 调用子组件暴露的 fetchImages 方法
const refreshUndetectedList = () => {
    console.log('Refreshing undetected image list...');
    undetectedList.value?.fetchImages();
};

// 更新从 UndetectedImageList 传来的选中 ID 列表
const handleSelectionChange = (ids: string[]) => {
    console.log('Selection changed:', ids);
    selectedImageIds.value = ids;
};

const handleUploadSuccess = (uploadData: any) => {
    console.log('Upload successful:', uploadData);
    refreshUndetectedList(); // 上传成功后刷新列表
};

const handleNewMqttImage = (imageData: any) => {
    console.log('New image via MQTT:', imageData);
};

const updateMqttStatus = (isSubscribing: boolean) => {
    console.log('MQTT subscription status changed:', isSubscribing);
    isMqttSubscribing.value = isSubscribing;
};

</script>