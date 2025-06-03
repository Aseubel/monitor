<template>
    <div class="gis-page">
        <div class="gis-header">
            <div class="gis-title">
                <el-icon>
                    <location />
                </el-icon>
                <span>智慧农业GIS监控系统</span>
            </div>
            <!-- <div class="gis-tools">
                <el-button-group>
                    <el-button type="primary" plain size="small">
                        <el-icon><zoom-in /></el-icon>
                        放大
                    </el-button>
                    <el-button type="primary" plain size="small">
                        <el-icon><zoom-out /></el-icon>
                        缩小
                    </el-button>
                    <el-button type="primary" plain size="small">
                        <el-icon><refresh-right /></el-icon>
                        重置
                    </el-button>
                </el-button-group>
            </div> -->
        </div>

        <div class="gis-content">
            <div class="gis-sidebar">
                <div class="gis-legend card-shadow">
                    <div class="legend-title">图例</div>
                    <div class="legend-item">
                        <div class="legend-color"
                            style="background-color: rgba(255, 0, 0, 0.1); border: 2px solid rgba(255, 0, 0, 0.8);">
                        </div>
                        <div class="legend-label">种植区域</div>
                    </div>
                    <div class="legend-item">
                        <div class="legend-color"
                            style="background-color: rgba(0, 120, 255, 1); border: 2px solid white; border-radius: 50%;">
                        </div>
                        <div class="legend-label">传感器</div>
                    </div>
                </div>

                <div class="gis-info card-shadow">
                    <div class="info-title">区域信息</div>
                    <div class="info-content">
                        <div class="info-item" v-for="area in areas" :key="'area-' + area.id">
                            <div class="info-label">{{ area.info }}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="gis-map card-shadow">
                <div class="image-container">
                    <img :src="imageUrl" @click="handleImageClick" ref="imageRef" />
                    <div v-for="(area, index) in areas" :key="index" :style="getAreaStyle(area)"
                        @click.stop="showAreaInfo(area)" @mouseover="hoveredItem = { type: 'area', id: area.id }"
                        @mouseleave="hoveredItem = null" class="area-marker">
                        <div v-if="isHovered('area', area.id)" class="tooltip">{{ area.info }}</div>
                    </div>
                    <div v-for="(point, index) in points" :key="index" :style="getPointStyle(point)"
                        @click.stop="showSensorInfo(point)" @mouseover="hoveredItem = { type: 'point', id: point.id }"
                        @mouseleave="hoveredItem = null" class="point-marker">
                        <div v-if="isHovered('point', point.id)" class="tooltip">{{ point.info }}</div>
                    </div>
                </div>

                <div class="map-controls">
                    <div class="scale-bar card-shadow">
                        <div class="scale-line"></div>
                        <div class="scale-text">500米</div>
                    </div>
                    <div class="north-arrow card-shadow">
                        <div class="arrow">↑</div>
                        <div class="arrow-text">N</div>
                    </div>
                </div>
            </div>
        </div>

        <el-dialog v-model="dialogVisible" :title="dialogTitle">
            <p>{{ dialogContent }}</p>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive } from 'vue';
import { ElDialog, ElButton, ElButtonGroup, ElIcon } from 'element-plus';
import { Location, ZoomIn, ZoomOut, RefreshRight } from '@element-plus/icons-vue';

const imageUrl = new URL('@/assets/base.png', import.meta.url).href

// 图片尺寸
const imageSize = reactive({
    width: 0,
    height: 0
});

// 区域数据 - 使用相对坐标（百分比）
const areas = ref([
    { id: 1, xPercent: 18, yPercent: 26, widthPercent: 18, heightPercent: 15, info: '一号番茄场', color: 'rgba(255, 0, 0, 0.3)' },
    { id: 2, xPercent: 10, yPercent: 42, widthPercent: 20, heightPercent: 28, info: '二号番茄场', color: 'rgba(255, 0, 0, 0.3)' },
]);

// 标记点数据 - 使用相对坐标（百分比）
const points = ref([
    { id: 1, xPercent: 36, yPercent: 40, info: '湿度传感器1：xx', color: 'rgba(0, 120, 255, 1)' },
    { id: 2, xPercent: 30, yPercent: 45, info: '湿度传感器2：xx', color: 'rgba(0, 120, 255, 1)' },
    { id: 3, xPercent: 30, yPercent: 52, info: '温度传感器1：xx', color: 'rgba(0, 120, 255, 1)' },
    { id: 4, xPercent: 30, yPercent: 70, info: 'CO2浓度传感器1：xx', color: 'rgba(0, 120, 255, 1)' },
]);

// 对话框相关
const dialogVisible = ref(false);
const dialogTitle = ref('');
const dialogContent = ref('');

// 当前悬停的元素
const hoveredItem = ref<{ type: 'area' | 'point', id: number } | null>(null);

// 判断元素是否被悬停
const isHovered = (type: 'area' | 'point', id: number) => {
    return hoveredItem.value && hoveredItem.value.type === type && hoveredItem.value.id === id;
};

// 图片引用
const imageRef = ref<HTMLImageElement | null>(null);

// 处理图片点击事件
const handleImageClick = (event: MouseEvent) => {
    if (imageRef.value) {
        const rect = imageRef.value.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        // 计算点击位置相对于图片实际尺寸的百分比
        // 需要考虑图片可能被缩放的情况
        const displayWidth = rect.width;
        const displayHeight = rect.height;

        // 计算相对百分比
        const xPercent = (x / displayWidth) * 100;
        const yPercent = (y / displayHeight) * 100;

        console.log(`点击位置：x百分比=${xPercent.toFixed(2)}%, y百分比=${yPercent.toFixed(2)}%`);

        // 这里可以添加逻辑来判断点击位置是否在区域或标记点上
        // 例如添加新的区域或点
        // areas.value.push({ id: areas.value.length + 1, xPercent, yPercent, widthPercent: 10, heightPercent: 10, info: `新区域 ${areas.value.length + 1}`, color: 'rgba(0, 255, 0, 0.3)' });
    }
};

// 更新图片尺寸
const updateImageSize = () => {
    if (imageRef.value) {
        const rect = imageRef.value.getBoundingClientRect();
        imageSize.width = rect.width;
        imageSize.height = rect.height;
        console.log(`图片显示尺寸：${imageSize.width} x ${imageSize.height}`);
        console.log(`图片原始尺寸：${imageRef.value.naturalWidth} x ${imageRef.value.naturalHeight}`);
    }
};

// 获取区域样式
const getAreaStyle = (area: any) => {
    const isHovering = isHovered('area', area.id);
    return {
        position: 'absolute',
        left: `${area.xPercent}%`,
        top: `${area.yPercent}%`,
        width: `${area.widthPercent}%`,
        height: `${area.heightPercent}%`,
        backgroundColor: area.color || 'rgba(255, 0, 0, 0.3)',
        border: '2px solid rgba(255, 0, 0, 0.8)',
        borderRadius: '4px',
        pointerEvents: 'auto',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: isHovering ? 'scale(1.02)' : 'scale(1)',
        boxShadow: isHovering ? '0 4px 8px rgba(0, 0, 0, 0.2)' : 'none',
        zIndex: isHovering ? 10 : 1,
    };
};

// 获取标记点样式
const getPointStyle = (point: any) => {
    const isHovering = isHovered('point', point.id);
    // 点的大小固定为12px，但位置使用百分比
    return {
        position: 'absolute',
        left: `calc(${point.xPercent}% - 6px)`,
        top: `calc(${point.yPercent}% - 6px)`,
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        backgroundColor: point.color || 'rgba(0, 120, 255, 1)',
        border: '2px solid white',
        pointerEvents: 'auto',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: isHovering ? 'scale(1.3)' : 'scale(1)',
        boxShadow: isHovering ? '0 0 8px rgba(0, 120, 255, 0.8)' : '0 0 4px rgba(0, 0, 0, 0.3)',
        zIndex: 20,
    };
};

// 显示区域信息
const showAreaInfo = (area: any) => {
    dialogTitle.value = `区域 ${area.id} 信息`;
    dialogContent.value = area.info;
    dialogVisible.value = true;
};

// 显示传感器信息
const showSensorInfo = (point: any) => {
    dialogTitle.value = `传感器 ${point.id} 信息`;
    dialogContent.value = point.info;
    dialogVisible.value = true;
};

// 监听窗口大小变化
const handleResize = () => {
    updateImageSize();
};

onMounted(() => {
    // 图片加载完成后获取尺寸
    if (imageRef.value) {
        if (imageRef.value.complete) {
            // 如果图片已经加载完成
            updateImageSize();
        } else {
            // 如果图片还未加载完成，添加加载事件监听
            imageRef.value.onload = updateImageSize;
        }
    }

    // 添加窗口大小变化的监听
    window.addEventListener('resize', handleResize);
});

// 组件卸载时移除事件监听
onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
/* 全局GIS页面样式 */
.gis-page {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 120px);
    max-height: 100vh;
    padding: 15px;
    background-color: #f5f7fa;
    overflow: hidden;
}

/* 卡片阴影效果 */
.card-shadow {
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    background-color: white;
}

/* 头部样式 */
.gis-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    padding: 10px 15px;
    border-radius: 8px;
    background-color: white;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.gis-title {
    display: flex;
    align-items: center;
    font-size: 18px;
    font-weight: bold;
    color: #409EFF;
}

.gis-title .el-icon {
    margin-right: 8px;
    font-size: 20px;
}

/* 内容区域样式 */
.gis-content {
    display: flex;
    flex: 1;
    gap: 15px;
    height: 100%;
    overflow: hidden;
}

/* 侧边栏样式 */
.gis-sidebar {
    width: 220px;
    display: flex;
    flex-direction: column;
    gap: 15px;
    overflow: hidden;
}

.gis-legend,
.gis-info {
    padding: 15px;
    overflow: hidden;
}

.legend-title,
.info-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
    padding-bottom: 8px;
    border-bottom: 1px solid #ebeef5;
    color: #303133;
}

.legend-item {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
}

.legend-color {
    width: 20px;
    height: 20px;
    margin-right: 10px;
}

.legend-label {
    font-size: 14px;
    color: #606266;
}

.info-content {
    max-height: 180px;
    overflow-y: auto;
}

.info-item {
    padding: 8px 0;
    border-bottom: 1px dashed #ebeef5;
}

.info-label {
    font-size: 14px;
    color: #606266;
}

/* 地图区域样式 */
.gis-map {
    flex: 1;
    position: relative;
    padding: 15px;
    display: flex;
    justify-content: center;
    align-items: center;
    overflow: hidden;
}

.image-container {
    position: relative;
    display: inline-block;
    max-width: 100%;
    max-height: 100%;
    overflow: hidden;
}

.image-container img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

.area-marker,
.point-marker {
    position: relative;
}

.tooltip {
    position: absolute;
    background-color: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 5px 10px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    z-index: 100;
    top: -30px;
    left: 50%;
    transform: translateX(-50%);
    pointer-events: none;
}

.tooltip::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 5px solid rgba(0, 0, 0, 0.8);
}

/* 地图控件样式 */
.map-controls {
    position: absolute;
    bottom: 20px;
    right: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.scale-bar {
    padding: 5px 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.scale-line {
    width: 100px;
    height: 4px;
    background-color: #409EFF;
    position: relative;
}

.scale-line::before,
.scale-line::after {
    content: '';
    position: absolute;
    width: 2px;
    height: 8px;
    background-color: #409EFF;
    top: -2px;
}

.scale-line::before {
    left: 0;
}

.scale-line::after {
    right: 0;
}

.scale-text {
    font-size: 12px;
    color: #606266;
    margin-top: 4px;
}

.north-arrow {
    width: 40px;
    height: 40px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.arrow {
    font-size: 20px;
    font-weight: bold;
    color: #409EFF;
    line-height: 1;
}

.arrow-text {
    font-size: 12px;
    font-weight: bold;
    color: #409EFF;
}
</style>