<template>
    <div class="gis-page">
        <div class="gis-header">
            <div class="gis-title">
                <el-icon>
                    <location />
                </el-icon>
                <span>智慧农业GIS监控系统</span>
            </div>
            <div class="gis-selectors">
                <div class="selector-group">
                    <label>地级市:</label>
                    <el-select v-model="selectedCity" placeholder="请选择地级市" @change="handleCityChange" size="small">
                        <el-option v-for="city in cities" :key="city.code" :label="city.name" :value="city.code">
                        </el-option>
                    </el-select>
                </div>
                <div class="selector-group">
                    <label>农场:</label>
                    <el-select v-model="selectedFarm" placeholder="请选择农场" @change="handleFarmChange" size="small"
                        :disabled="!selectedCity">
                        <el-option v-for="farm in currentFarms" :key="farm.id" :label="farm.name" :value="farm.id">
                        </el-option>
                    </el-select>
                </div>
            </div>
        </div>

        <div class="gis-content">
            <div class="gis-sidebar">

                <div class="gis-legend card-shadow">
                    <div class="legend-title">
                        种植区域信息
                        <br>
                        <div v-if="selectedCity && selectedFarm">
                            <b style="color:#909399;font-size: 10px">上次更新时间:</b>
                            <b style="color:#606266;font-size: 15px">{{ getCurrentDate() }}</b>
                        </div>
                    </div>
                </div>

                <div class="gis-info card-shadow">
                    <div class="info-title">区域信息</div>
                    <div class="info-content">
                        <div class="info-item" v-for="area in areas" :key="'area-' + area.id">
                            <div class="info-row">
                                <div class="info-label">{{ area.info.split(' - ')[0] }}</div>
                                <div class="pest-indicator" v-if="hasPestIssue(area.id)" title="发现虫害"
                                    @click="showPestInfo(area.id)">
                                    <el-icon class="pest-icon">
                                        <warning />
                                    </el-icon>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 种植区域列表 -->
                <div class="area-list-container card-shadow">
                    <div class="area-list">
                        <div v-for="area in areas" :key="area.id" class="area-item"
                            :class="{ 'area-item-selected': selectedAreaId === area.id }"
                            @click="toggleAreaSelection(area.id)">
                            <div class="area-header">
                                <div class="area-indicator"></div>
                                <div class="area-name">{{ area.info.split(' - ')[0] }}</div>
                                <div class="area-toggle-icon">
                                    <el-icon :class="{ 'rotated': selectedAreaId === area.id }">
                                        <ArrowRight />
                                    </el-icon>
                                </div>
                            </div>

                            <!-- 传感器数据展开区域 -->
                            <div v-if="selectedAreaId === area.id" class="sensor-data-container">
                                <div class="sensor-content">
                                    <!-- 水分传感器 -->
                                    <div v-if="getWaterSensors().length > 0" class="sensor-section">
                                        <div class="sensor-type-header">
                                            <div class="legend-color"
                                                style="background-color: rgba(33, 150, 243, 1); border: 2px solid white; border-radius: 50%;">
                                            </div>
                                            <div class="legend-label">水分传感器</div>
                                        </div>
                                        <div class="sensor-list">
                                            <div class="sensor-item" v-for="sensor in getWaterSensors()"
                                                :key="sensor.id">
                                                <div class="sensor-name">{{ sensor.name }}</div>
                                                <div class="sensor-value">{{ sensor.value }}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 温度传感器 -->
                                    <div v-if="getTemperatureSensors().length > 0" class="sensor-section">
                                        <div class="sensor-type-header">
                                            <div class="legend-color"
                                                style="background-color: rgba(244, 67, 54, 1); border: 2px solid white; border-radius: 50%;">
                                            </div>
                                            <div class="legend-label">温度传感器</div>
                                        </div>
                                        <div class="sensor-list">
                                            <div class="sensor-item" v-for="sensor in getTemperatureSensors()"
                                                :key="sensor.id">
                                                <div class="sensor-name">{{ sensor.name }}</div>
                                                <div class="sensor-value">{{ sensor.value }}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 气体传感器 -->
                                    <div v-if="getGasSensors().length > 0" class="sensor-section">
                                        <div class="sensor-type-header">
                                            <div class="legend-color"
                                                style="background-color: rgba(76, 175, 80, 1); border: 2px solid white; border-radius: 50%;">
                                            </div>
                                            <div class="legend-label">气体传感器</div>
                                        </div>
                                        <div class="sensor-list">
                                            <div class="sensor-item" v-for="sensor in getGasSensors()" :key="sensor.id">
                                                <div class="sensor-name">{{ sensor.name }}</div>
                                                <div class="sensor-value">{{ sensor.value }}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 光照传感器 -->
                                    <div v-if="getLightSensors().length > 0" class="sensor-section">
                                        <div class="sensor-type-header">
                                            <div class="legend-color"
                                                style="background-color: rgba(255, 235, 59, 1); border: 2px solid white; border-radius: 50%;">
                                            </div>
                                            <div class="legend-label">光照传感器</div>
                                        </div>
                                        <div class="sensor-list">
                                            <div class="sensor-item" v-for="sensor in getLightSensors()"
                                                :key="sensor.id">
                                                <div class="sensor-name">{{ sensor.name }}</div>
                                                <div class="sensor-value">{{ sensor.value }}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 化学传感器 -->
                                    <div v-if="getChemicalSensors().length > 0" class="sensor-section">
                                        <div class="sensor-type-header">
                                            <div class="legend-color"
                                                style="background-color: rgba(0, 188, 212, 1); border: 2px solid white; border-radius: 50%;">
                                            </div>
                                            <div class="legend-label">化学传感器</div>
                                        </div>
                                        <div class="sensor-list">
                                            <div class="sensor-item" v-for="sensor in getChemicalSensors()"
                                                :key="sensor.id">
                                                <div class="sensor-name">{{ sensor.name }}</div>
                                                <div class="sensor-value">{{ sensor.value }}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 环境传感器 -->
                                    <div v-if="getEnvironmentSensors().length > 0" class="sensor-section">
                                        <div class="sensor-type-header">
                                            <div class="legend-color"
                                                style="background-color: rgba(255, 152, 0, 1); border: 2px solid white; border-radius: 50%;">
                                            </div>
                                            <div class="legend-label">环境传感器</div>
                                        </div>
                                        <div class="sensor-list">
                                            <div class="sensor-item" v-for="sensor in getEnvironmentSensors()"
                                                :key="sensor.id">
                                                <div class="sensor-name">{{ sensor.name }}</div>
                                                <div class="sensor-value">{{ sensor.value }}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
            <div class="gis-map card-shadow">
                <div v-if="!selectedCity || !selectedFarm" class="map-placeholder">
                    <div class="placeholder-content">
                        <el-icon class="placeholder-icon">
                            <location />
                        </el-icon>
                        <h3>请选择地级市和农场</h3>
                        <p>选择地级市和农场后，将显示对应的GIS地图信息</p>
                    </div>
                </div>
                <div v-else class="image-container">
                    <img :src="imageUrl" @click="handleImageClick" ref="imageRef" />
                    <div v-for="(area, index) in areas" :key="index" :style="getAreaStyle(area)"
                        @click.stop="showAreaInfo(area)" @mouseover="hoveredItem = { type: 'area', id: area.id }"
                        @mouseleave="hoveredItem = null" class="area-marker" v-show="showAreaLayer">
                        <div v-if="isHovered('area', area.id)" class="tooltip">{{ area.info.split(' - ')[0] }}
                        </div>
                    </div>
                    <div v-for="(point, index) in points" :key="index" :style="getPointStyle(point)"
                        @click.stop="showSensorInfo(point)" @mouseover="hoveredItem = { type: 'point', id: point.id }"
                        @mouseleave="hoveredItem = null" class="point-marker" v-show="showSensorLayer">
                        <div v-if="isHovered('point', point.id)" class="tooltip">{{ point.info.split(' - ')[0]
                            }}</div>
                    </div>
                </div>

                <div class="map-controls">
                    <div class="layer-control card-shadow">
                        <div class="layer-title">图层</div>
                        <div class="layer-item">
                            <input type="checkbox" id="area-layer" v-model="showAreaLayer" @change="toggleAreaLayer">
                            <label for="area-layer">种植区域</label>
                        </div>
                        <div class="layer-item">
                            <input type="checkbox" id="sensor-layer" v-model="showSensorLayer"
                                @change="toggleSensorLayer">
                            <label for="sensor-layer">传感器</label>
                        </div>
                    </div>
                </div>
            </div>


            <el-dialog v-model="dialogVisible" :title="dialogTitle">
                <p>{{ dialogContent }}</p>
            </el-dialog>

            <!-- 虫害信息弹窗 -->
            <el-dialog v-model="pestDialogVisible" title="虫害检测信息" width="600px">
                <div class="pest-dialog-content">
                    <div class="pest-image-container">
                        <img :src="pestImageUrl" alt="虫害图片" class="pest-image" />
                    </div>
                    <div class="pest-info">
                        <h3>细菌性叶斑病 (Bacterial Leaf Spot)</h3>
                        <div class="pest-description">
                            <p><strong>病害特征：</strong></p>
                            <ul>
                                <li>叶片上出现水浸状小斑点，逐渐扩大成褐色或黑褐色病斑</li>
                                <li>病斑周围常有黄色晕圈，严重时叶片枯萎脱落</li>
                                <li>高温高湿环境下发病严重，传播迅速</li>
                            </ul>
                            <p><strong>防治建议：</strong></p>
                            <ul>
                                <li>及时清除病叶，减少病原菌传播</li>
                                <li>控制田间湿度，改善通风条件</li>
                                <li>喷施铜制剂或抗生素类杀菌剂</li>
                                <li>加强田间管理，避免机械损伤</li>
                            </ul>
                            <p><strong>检测时间：</strong>{{ getCurrentDate() }}</p>
                        </div>
                    </div>
                </div>
            </el-dialog>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive, computed, watch } from 'vue';
import { ElDialog, ElButton, ElButtonGroup, ElIcon, ElSelect, ElOption } from 'element-plus';
import { Location, ZoomIn, ZoomOut, RefreshRight, Warning, ArrowRight } from '@element-plus/icons-vue';
import { fetchMultiAreaSensorData, fetchSensorData, AREA_IDS } from '@/services/sensor';
import type { SensorData, MultiAreaSensorData } from '@/services/sensor';

// 类型定义
interface Area {
    id: number;
    xPercent: number;
    yPercent: number;
    widthPercent: number;
    heightPercent: number;
    info: string;
    color: string;
}

interface Point {
    id: number;
    xPercent: number;
    yPercent: number;
    info: string;
    color: string;
}

interface Farm {
    id: number;
    name: string;
}

interface FarmData {
    imageUrl: string;
    areas: Area[];
    points: Point[];
}

interface CityData {
    farms: Farm[];
    data: Record<number, FarmData>;
}

interface FarmConfigs {
    [key: string]: CityData;
}

// 地级市和农场选择
const selectedCity = ref('');
const selectedFarm = ref<number>();

// 地级市数据
const cities = ref([{ code: 'puning', name: '普宁市' }, { code: 'xinfeng', name: '新丰县' }, { code: 'hengli', name: '横沥镇' }]);

// 农场区域ID配置
const farmAreaConfigs: Record<string, Record<number, number[]>> = {
    puning: {
        1: [103, 105, 106, 107], // 普宁农场1的四个区域ID
        2: [36, 37],        // 普宁农场2的两个区域ID
        3: [38]             // 普宁农场3的一个区域ID
    },
    hengli: {
        1: [30],           // 横沥农场1的一个区域ID
        2: [31]             // 横沥农场2的一个区域ID
    },
    xinfeng: {
        1: [39, 40]        // 新丰农场1的两个区域ID
    }
};

// 农场配置数据
const farmConfigs = ref<FarmConfigs>({
    puning: {
        farms: [
            { id: 1, name: '农场1' },
            { id: 2, name: '农场2' },
            { id: 3, name: '农场3' }
        ],
        data: {
            1: {
                imageUrl: new URL('@/assets/pn1.jpg', import.meta.url).href,
                areas: [
                    { id: 1, xPercent: 15, yPercent: 15, widthPercent: 20, heightPercent: 20, info: '东北区 - 面积: 2.5公顷 - 种植品种: 粉果青梅 - 种植日期: 2024-03-15', color: 'rgba(76, 175, 80, 0.3)' },
                    { id: 2, xPercent: 45, yPercent: 15, widthPercent: 20, heightPercent: 20, info: '东南区 - 面积: 3.2公顷 - 种植品种: 黄果青梅 - 种植日期: 2024-04-02', color: 'rgba(76, 175, 80, 0.3)' },
                    { id: 3, xPercent: 15, yPercent: 45, widthPercent: 20, heightPercent: 20, info: '西北区 - 面积: 2.8公顷 - 种植品种: 红心青梅 - 种植日期: 2024-03-20', color: 'rgba(76, 175, 80, 0.3)' },
                    { id: 4, xPercent: 45, yPercent: 45, widthPercent: 20, heightPercent: 20, info: '西南区 - 面积: 3.0公顷 - 种植品种: 大果青梅 - 种植日期: 2024-04-10', color: 'rgba(76, 175, 80, 0.3)' },
                ],
                points: [
                    { id: 1, xPercent: 25, yPercent: 25, info: 'N合1传感器 #NS001 - 当前值: 多参数 - 电池: 90% - 上次维护: 2024-06-01', color: 'rgba(33, 150, 243, 1)' },
                    { id: 2, xPercent: 55, yPercent: 25, info: 'N合1传感器 #NS002 - 当前值: 多参数 - 电池: 85% - 上次维护: 2024-06-02', color: 'rgba(33, 150, 243, 1)' },
                    { id: 3, xPercent: 25, yPercent: 55, info: 'N合1传感器 #NS003 - 当前值: 多参数 - 电池: 92% - 上次维护: 2024-06-03', color: 'rgba(33, 150, 243, 1)' },
                    { id: 4, xPercent: 55, yPercent: 55, info: 'N合1传感器 #NS004 - 当前值: 多参数 - 电池: 88% - 上次维护: 2024-06-04', color: 'rgba(33, 150, 243, 1)' },
                ]
            },
            2: {
                imageUrl: new URL('@/assets/pn1.jpg', import.meta.url).href, // 暂时使用同一张图片
                areas: [
                    { id: 1, xPercent: 15, yPercent: 20, widthPercent: 25, heightPercent: 20, info: '普宁农场2-A区 - 面积: 3.8公顷 - 种植品种: 樱桃青梅 - 种植日期: 2024-02-20', color: 'rgba(76, 175, 80, 0.3)' },
                    { id: 2, xPercent: 45, yPercent: 35, widthPercent: 22, heightPercent: 25, info: '普宁农场2-B区 - 面积: 4.1公顷 - 种植品种: 大果青梅 - 种植日期: 2024-03-10', color: 'rgba(76, 175, 80, 0.3)' },
                ],
                points: [
                    { id: 1, xPercent: 20, yPercent: 25, info: '土壤湿度传感器 #S101 - 当前值: 38% - 电池: 88%', color: 'rgba(33, 150, 243, 1)' },
                    { id: 2, xPercent: 30, yPercent: 30, info: '温度传感器 #T101 - 当前值: 26.2°C - 电池: 92%', color: 'rgba(244, 67, 54, 1)' },
                    { id: 3, xPercent: 50, yPercent: 40, info: '光照传感器 #L101 - 当前值: 72000lux - 电池: 85%', color: 'rgba(255, 235, 59, 1)' },
                    { id: 4, xPercent: 55, yPercent: 50, info: 'CO2浓度传感器 #C101 - 当前值: 420ppm - 电池: 90%', color: 'rgba(76, 175, 80, 1)' },
                ]
            },
            3: {
                imageUrl: new URL('@/assets/pn1.jpg', import.meta.url).href, // 暂时使用同一张图片
                areas: [
                    { id: 1, xPercent: 25, yPercent: 15, widthPercent: 30, heightPercent: 25, info: '普宁农场3-甲区 - 面积: 5.2公顷 - 种植品种: 有机青梅 - 种植日期: 2024-01-15', color: 'rgba(76, 175, 80, 0.3)' },
                ],
                points: [
                    { id: 1, xPercent: 35, yPercent: 25, info: '土壤湿度传感器 #S201 - 当前值: 45% - 电池: 95%', color: 'rgba(33, 150, 243, 1)' },
                    { id: 2, xPercent: 40, yPercent: 30, info: '温度传感器 #T201 - 当前值: 23.8°C - 电池: 87%', color: 'rgba(244, 67, 54, 1)' },
                ]
            }
        }
    },
    hengli: {
        farms: [
            { id: 1, name: '农场1' },
            { id: 2, name: '农场2' },
            { id: 3, name: '农场3' },
            { id: 4, name: '农场4' },
            { id: 5, name: '农场5' },
            { id: 6, name: '农场6' },
        ],
        data: {
            1: {
                imageUrl: new URL('@/assets/hengli/hengli1.png', import.meta.url).href,
                areas: [
                    { id: 1, xPercent: 15, yPercent: 20, widthPercent: 25, heightPercent: 20, info: '横沥农场1-A区 - 面积: 3.0公顷 - 种植品种: 红色青梅 - 种植日期: 2024-03-01', color: 'rgba(76, 175, 80, 0.3)' },
                ],
                points: [
                    { id: 1, xPercent: 20, yPercent: 25, info: '土壤湿度传感器 #S401 - 当前值: 50% - 电池: 90%', color: 'rgba(33, 150, 243, 1)' },
                ]
            },
            2: {
                imageUrl: new URL('@/assets/hengli/hengli2.png', import.meta.url).href,
                areas: [
                    { id: 1, xPercent: 30, yPercent: 40, widthPercent: 30, heightPercent: 25, info: '横沥农场2-B区 - 面积: 4.5公顷 - 种植品种: 甜椒 - 种植日期: 2024-04-15', color: 'rgba(76, 175, 80, 0.3)' },
                ],
                points: [
                    { id: 1, xPercent: 35, yPercent: 45, info: '温度传感器 #T401 - 当前值: 28.0°C - 电池: 85%', color: 'rgba(244, 67, 54, 1)' },
                ]
            }
        }
    }
});

// 计算当前可选农场
const currentFarms = computed(() => {
    if (!selectedCity.value) return [];
    return farmConfigs.value[selectedCity.value]?.farms || [];
});

// 当前显示的数据
const imageUrl = ref('');
const areas = ref<Area[]>([]);
const points = ref<Point[]>([]);

// 处理地级市选择变化
const handleCityChange = () => {
    selectedFarm.value = undefined; // 重置农场选择
    areas.value = [];
    points.value = [];
    imageUrl.value = '';
};

// 处理农场选择变化
const handleFarmChange = () => {
    if (selectedCity.value && selectedFarm.value) {
        const farmData = farmConfigs.value[selectedCity.value]?.data[selectedFarm.value];
        if (farmData) {
            imageUrl.value = farmData.imageUrl;
            areas.value = farmData.areas;
            points.value = farmData.points;

            // 选择农场时立即加载传感器数据
            loadRealTimeSensorData();
        }
    }
};

// 图片尺寸
const imageSize = reactive({
    width: 0,
    height: 0
});



// 对话框相关
const dialogVisible = ref(false);
const dialogTitle = ref('');
const dialogContent = ref('');

// 图层显示控制
const showAreaLayer = ref(true);
const showSensorLayer = ref(true);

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
        // console.log(`图片显示尺寸：${imageSize.width} x ${imageSize.height}`);
        // console.log(`图片原始尺寸：${imageRef.value.naturalWidth} x ${imageRef.value.naturalHeight}`);
    }
};

// 切换图层显示状态
const toggleAreaLayer = (event: Event) => {
    showAreaLayer.value = (event.target as HTMLInputElement).checked;
};

const toggleSensorLayer = (event: Event) => {
    showSensorLayer.value = (event.target as HTMLInputElement).checked;
};

// 获取区域样式
const getAreaStyle = (area: Area) => {
    const isHovering = isHovered('area', area.id);
    return {
        position: 'absolute' as const,
        left: `${area.xPercent}%`,
        top: `${area.yPercent}%`,
        width: `${area.widthPercent}%`,
        height: `${area.heightPercent}%`,
        backgroundColor: area.color || 'rgba(255, 0, 0, 0.3)',
        border: '2px solid rgba(255, 0, 0, 0.8)',
        borderRadius: '4px',
        pointerEvents: 'auto' as const,
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: isHovering ? 'scale(1.02)' : 'scale(1)',
        boxShadow: isHovering ? '0 4px 8px rgba(0, 0, 0, 0.2)' : 'none',
        zIndex: isHovering ? 10 : 1,
    };
};

// 获取标记点样式
const getPointStyle = (point: Point) => {
    const isHovering = isHovered('point', point.id);
    return {
        position: 'absolute' as const,
        left: `calc(${point.xPercent}% - 6px)`,
        top: `calc(${point.yPercent}% - 6px)`,
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        backgroundColor: point.color || 'rgba(0, 120, 255, 1)',
        border: '2px solid white',
        pointerEvents: 'auto' as const,
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: isHovering ? 'scale(1.3)' : 'scale(1)',
        boxShadow: isHovering ? '0 0 8px rgba(0, 120, 255, 0.8)' : '0 0 4px rgba(0, 0, 0, 0.3)',
        zIndex: 20,
    };
};

// 显示区域信息
const showAreaInfo = (area: Area) => {
    dialogTitle.value = `区域 ${area.id} 信息`;
    dialogContent.value = area.info;
    dialogVisible.value = true;
};

// 显示传感器信息
const showSensorInfo = (point: Point) => {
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

    // 加载实时传感器数据
    loadRealTimeSensorData();
});

// 组件卸载时移除事件监听
onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
});

// 监听选中城市变化，重新加载传感器数据
watch(selectedCity, () => {
    if (selectedCity.value) {
        loadRealTimeSensorData();
    }
});

// 监听选中农场变化，重新加载传感器数据
watch(selectedFarm, () => {
    if (selectedCity.value && selectedFarm.value) {
        loadRealTimeSensorData();
    }
});

// 新增：选中的种植区域ID
const selectedAreaId = ref<number | null>(null);

// 监听选中区域变化，重新加载传感器数据
watch(selectedAreaId, () => {
    if (selectedAreaId.value) {
        loadRealTimeSensorData();
    }
});

// 虫害数据（模拟数据）
const pestIssues = ref(new Set([1])); // 区域1有虫害问题

// 检查区域是否有虫害
const hasPestIssue = (areaId: number) => {
    return pestIssues.value.has(areaId);
};

// 虫害弹窗相关
const pestDialogVisible = ref(false);
const pestImageUrl = ref(new URL('@/assets/bad.png', import.meta.url).href);

// 显示虫害信息
const showPestInfo = (areaId: number) => {
    if (hasPestIssue(areaId)) {
        pestDialogVisible.value = true;
    }
};

// 获取当前日期（当天）
const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// 实时传感器数据状态
const realTimeSensorData = ref<Record<string, SensorData[]>>({});
// 多区域传感器数据
const multiAreaSensorData = ref<MultiAreaSensorData>({});
const sensorDataLoading = ref(false);
const sensorDataError = ref(false);

// 获取实时传感器数据
const loadRealTimeSensorData = async () => {
    if (!selectedCity.value || !selectedFarm.value) return;

    sensorDataLoading.value = true;
    sensorDataError.value = false;

    try {
        // 获取当前选中农场的区域ID数组
        const areaIds = farmAreaConfigs[selectedCity.value]?.[selectedFarm.value] || [];

        if (areaIds.length === 0) {
            console.warn('当前农场没有配置区域ID');
            // 使用旧的方式获取数据（兼容旧代码）
            let areaId = 1;
            // 根据选中的城市确定areaId
            switch (selectedCity.value) {
                case 'puning':
                    areaId = AREA_IDS.PUNING;
                    break;
                case 'xinfeng':
                    areaId = AREA_IDS.XINFENG;
                    break;
                case 'hengli':
                    areaId = AREA_IDS.HENGLI;
                    break;
                default:
                    throw new Error('未知的城市');
            }
            const data = await fetchSensorData(areaId);
            realTimeSensorData.value = processRawSensorData(data);
            multiAreaSensorData.value = { [areaId]: data };
        } else {
            // 使用新的方式获取多区域数据
            console.log(`获取农场 ${selectedCity.value}-${selectedFarm.value} 的多区域数据，区域IDs:`, areaIds);
            const multiData = await fetchMultiAreaSensorData(areaIds);
            multiAreaSensorData.value = multiData;

            // 为了兼容旧代码，将第一个区域的数据设置为realTimeSensorData
            if (areaIds.length > 0) {
                const firstAreaId = areaIds[0];
                realTimeSensorData.value = processRawSensorData(multiData[firstAreaId] || {});
            }

            console.log('获取多区域传感器数据成功:', multiAreaSensorData.value);
        }
    } catch (error) {
        console.error('获取传感器数据失败:', error);
        sensorDataError.value = true;
        realTimeSensorData.value = {};
        multiAreaSensorData.value = {};
    } finally {
        sensorDataLoading.value = false;
    }
};

// 处理原始传感器数据（去除前缀等）
const processRawSensorData = (data: Record<string, SensorData[]>): Record<string, SensorData[]> => {
    return Object.fromEntries(
        Object.entries(data).map(([key, value]) => [
            key.startsWith('研电赛') ? key.replace('研电赛', '') : key,
            value.map(sensor => ({
                ...sensor,
                sensorName: sensor.sensorName.startsWith('研电赛') ? sensor.sensorName.replace('研电赛', '') : sensor.sensorName
            }))
        ])
    );
};

// 新增：切换种植区域选择
const toggleAreaSelection = (areaId: number) => {
    selectedAreaId.value = selectedAreaId.value === areaId ? null : areaId;
};

// 新增：获取选中区域的传感器数据
const getSelectedAreaSensors = () => {
    if (!selectedAreaId.value) return [];

    // 根据选中的区域ID获取该区域内的传感器点
    // 这里简化处理，假设传感器点的ID与区域ID有某种关联
    // 实际项目中可能需要更复杂的逻辑来确定哪些传感器属于哪个区域
    const selectedArea = areas.value.find(area => area.id === selectedAreaId.value);
    if (!selectedArea) return [];

    // 获取该区域范围内的传感器点
    return points.value.filter(point => {
        // 简化判断：如果传感器点在区域范围内
        return point.xPercent >= selectedArea.xPercent &&
            point.xPercent <= selectedArea.xPercent + selectedArea.widthPercent &&
            point.yPercent >= selectedArea.yPercent &&
            point.yPercent <= selectedArea.yPercent + selectedArea.heightPercent;
    });
};

// 获取选中区域的传感器数据
const getAreaSensorData = (areaId: number | null): Record<string, SensorData[]> => {
    if (!areaId || !selectedCity.value || !selectedFarm.value) return {};

    // 获取当前农场的区域ID配置
    const farmAreaIds = farmAreaConfigs[selectedCity.value]?.[selectedFarm.value] || [];
    
    // 如果没有配置区域ID，返回空对象
    if (farmAreaIds.length === 0) return {};
    
    // 重要：UI上的区域ID与farmAreaIds数组中的索引需要正确匹配
    // 由于UI上的区域ID是从1开始的，而数组索引是从0开始的
    // 所以需要将UI区域ID减1来获取正确的数组索引
    const areaIndex = areaId - 1;
    
    // 确保索引在有效范围内
    if (areaIndex < 0 || areaIndex >= farmAreaIds.length) {
        console.warn(`区域ID ${areaId} 超出范围，有效范围: 1-${farmAreaIds.length}`);
        return {};
    }
    
    // 获取对应的真实区域ID
    const realAreaId = farmAreaIds[areaIndex];
    console.log(`UI区域ID: ${areaId}, 数组索引: ${areaIndex}, 真实区域ID: ${realAreaId}`);
    
    // 从多区域数据中获取该区域的数据
    const areaData = multiAreaSensorData.value[realAreaId] || {};
    return processRawSensorData(areaData);
};

// 修改传感器获取方法，使用真实API数据
const getWaterSensors = () => {
    if (!selectedAreaId.value) {
        // 如果没有选中区域，回退到静态数据
        const selectedSensors = getSelectedAreaSensors();
        return selectedSensors.filter(point => point.info.includes('湿度')).map(point => ({
            id: point.id,
            name: point.info.split(' - ')[0],
            value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
        }));
    }

    // 获取选中区域的传感器数据
    const areaSensorData = getAreaSensorData(selectedAreaId.value);

    if (Object.keys(areaSensorData).length === 0) {
        // 如果没有该区域的数据，回退到旧方法
        if (Object.keys(realTimeSensorData.value).length === 0) {
            // 如果没有实时数据，回退到静态数据
            const selectedSensors = getSelectedAreaSensors();
            return selectedSensors.filter(point => point.info.includes('湿度')).map(point => ({
                id: point.id,
                name: point.info.split(' - ')[0],
                value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
            }));
        }

        // 使用全局实时数据
        const result: Array<{ id: number, name: string, value: string }> = [];
        Object.entries(realTimeSensorData.value).forEach(([sensorName, sensorDataArray]) => {
            sensorDataArray.forEach(data => {
                if (data.paramName.includes('湿度') || data.paramName.includes('水分')) {
                    result.push({
                        id: data.sensorId || Math.random(),
                        name: data.sensorName,
                        value: `${data.value}${data.paramSign}`
                    });
                }
            });
        });
        return result;
    }

    // 使用区域特定的实时数据
    const result: Array<{ id: number, name: string, value: string }> = [];
    Object.entries(areaSensorData).forEach(([sensorName, sensorDataArray]) => {
        sensorDataArray.forEach(data => {
            if (data.paramName.includes('湿度') || data.paramName.includes('水分')) {
                result.push({
                    id: data.sensorId || Math.random(),
                    name: data.sensorName,
                    value: `${data.value}${data.paramSign}`
                });
            }
        });
    });
    return result;
};

const getTemperatureSensors = () => {
    if (!selectedAreaId.value) {
        // 如果没有选中区域，回退到静态数据
        const selectedSensors = getSelectedAreaSensors();
        return selectedSensors.filter(point => point.info.includes('温度')).map(point => ({
            id: point.id,
            name: point.info.split(' - ')[0],
            value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
        }));
    }

    // 获取选中区域的传感器数据
    const areaSensorData = getAreaSensorData(selectedAreaId.value);

    if (Object.keys(areaSensorData).length === 0) {
        // 如果没有该区域的数据，回退到旧方法
        if (Object.keys(realTimeSensorData.value).length === 0) {
            // 如果没有实时数据，回退到静态数据
            const selectedSensors = getSelectedAreaSensors();
            return selectedSensors.filter(point => point.info.includes('温度')).map(point => ({
                id: point.id,
                name: point.info.split(' - ')[0],
                value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
            }));
        }

        // 使用全局实时数据
        const result: Array<{ id: number, name: string, value: string }> = [];
        Object.entries(realTimeSensorData.value).forEach(([sensorName, sensorDataArray]) => {
            sensorDataArray.forEach(data => {
                if (data.paramName.includes('温度')) {
                    result.push({
                        id: data.sensorId || Math.random(),
                        name: data.sensorName,
                        value: `${data.value}${data.paramSign}`
                    });
                }
            });
        });
        return result;
    }

    // 使用区域特定的实时数据
    const result: Array<{ id: number, name: string, value: string }> = [];
    Object.entries(areaSensorData).forEach(([sensorName, sensorDataArray]) => {
        sensorDataArray.forEach(data => {
            if (data.paramName.includes('温度')) {
                result.push({
                    id: data.sensorId || Math.random(),
                    name: data.sensorName,
                    value: `${data.value}${data.paramSign}`
                });
            }
        });
    });
    return result;
};

const getGasSensors = () => {
    if (!selectedAreaId.value) {
        // 如果没有选中区域，回退到静态数据
        const selectedSensors = getSelectedAreaSensors();
        return selectedSensors.filter(point => point.info.includes('CO2')).map(point => ({
            id: point.id,
            name: point.info.split(' - ')[0],
            value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
        }));
    }

    // 获取选中区域的传感器数据
    const areaSensorData = getAreaSensorData(selectedAreaId.value);

    if (Object.keys(areaSensorData).length === 0) {
        // 如果没有该区域的数据，回退到旧方法
        if (Object.keys(realTimeSensorData.value).length === 0) {
            // 如果没有实时数据，回退到静态数据
            const selectedSensors = getSelectedAreaSensors();
            return selectedSensors.filter(point => point.info.includes('CO2')).map(point => ({
                id: point.id,
                name: point.info.split(' - ')[0],
                value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
            }));
        }

        // 使用全局实时数据
        const result: Array<{ id: number, name: string, value: string }> = [];
        Object.entries(realTimeSensorData.value).forEach(([sensorName, sensorDataArray]) => {
            sensorDataArray.forEach(data => {
                if (data.paramName.includes('CO2') || data.paramName.includes('二氧化碳')) {
                    result.push({
                        id: data.sensorId || Math.random(),
                        name: data.sensorName,
                        value: `${data.value}${data.paramSign}`
                    });
                }
            });
        });
        return result;
    }

    // 使用区域特定的实时数据
    const result: Array<{ id: number, name: string, value: string }> = [];
    Object.entries(areaSensorData).forEach(([sensorName, sensorDataArray]) => {
        sensorDataArray.forEach(data => {
            if (data.paramName.includes('CO2') || data.paramName.includes('二氧化碳')) {
                result.push({
                    id: data.sensorId || Math.random(),
                    name: data.sensorName,
                    value: `${data.value}${data.paramSign}`
                });
            }
        });
    });
    return result;
};

const getLightSensors = () => {
    if (!selectedAreaId.value) {
        // 如果没有选中区域，回退到静态数据
        const selectedSensors = getSelectedAreaSensors();
        return selectedSensors.filter(point => point.info.includes('光照')).map(point => ({
            id: point.id,
            name: point.info.split(' - ')[0],
            value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
        }));
    }

    // 获取选中区域的传感器数据
    const areaSensorData = getAreaSensorData(selectedAreaId.value);

    if (Object.keys(areaSensorData).length === 0) {
        // 如果没有该区域的数据，回退到旧方法
        if (Object.keys(realTimeSensorData.value).length === 0) {
            // 如果没有实时数据，回退到静态数据
            const selectedSensors = getSelectedAreaSensors();
            return selectedSensors.filter(point => point.info.includes('光照')).map(point => ({
                id: point.id,
                name: point.info.split(' - ')[0],
                value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
            }));
        }

        // 使用全局实时数据
        const result: Array<{ id: number, name: string, value: string }> = [];
        Object.entries(realTimeSensorData.value).forEach(([sensorName, sensorDataArray]) => {
            sensorDataArray.forEach(data => {
                if (data.paramName.includes('光照') || data.paramName.includes('光强')) {
                    result.push({
                        id: data.sensorId || Math.random(),
                        name: data.sensorName,
                        value: `${data.value}${data.paramSign}`
                    });
                }
            });
        });
        return result;
    }

    // 使用区域特定的实时数据
    const result: Array<{ id: number, name: string, value: string }> = [];
    Object.entries(areaSensorData).forEach(([sensorName, sensorDataArray]) => {
        sensorDataArray.forEach(data => {
            if (data.paramName.includes('光照') || data.paramName.includes('光强')) {
                result.push({
                    id: data.sensorId || Math.random(),
                    name: data.sensorName,
                    value: `${data.value}${data.paramSign}`
                });
            }
        });
    });
    return result;
};

const getChemicalSensors = () => {
    if (!selectedAreaId.value || Object.keys(realTimeSensorData.value).length === 0) {
        const selectedSensors = getSelectedAreaSensors();
        return selectedSensors.filter(point => point.info.includes('pH') || point.info.includes('氮') || point.info.includes('磷') || point.info.includes('钾')).map(point => ({
            id: point.id,
            name: point.info.split(' - ')[0],
            value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
        }));
    }

    const result: Array<{ id: number, name: string, value: string }> = [];
    Object.entries(realTimeSensorData.value).forEach(([sensorName, sensorDataArray]) => {
        sensorDataArray.forEach(data => {
            if (data.paramName.includes('pH') || data.paramName.includes('氮') || data.paramName.includes('磷') || data.paramName.includes('钾')) {
                result.push({
                    id: data.sensorId || Math.random(),
                    name: data.sensorName,
                    value: `${data.value}${data.paramSign}`
                });
            }
        });
    });
    return result;
};

const getEnvironmentSensors = () => {
    if (!selectedAreaId.value || Object.keys(realTimeSensorData.value).length === 0) {
        const selectedSensors = getSelectedAreaSensors();
        return selectedSensors.filter(point => point.info.includes('风速') || point.info.includes('空气湿度')).map(point => ({
            id: point.id,
            name: point.info.split(' - ')[0],
            value: point.info.split('当前值: ')[1]?.split(' -')[0] || 'N/A'
        }));
    }

    const result: Array<{ id: number, name: string, value: string }> = [];
    Object.entries(realTimeSensorData.value).forEach(([sensorName, sensorDataArray]) => {
        sensorDataArray.forEach(data => {
            if (data.paramName.includes('风速') || data.paramName.includes('空气湿度')) {
                result.push({
                    id: data.sensorId || Math.random(),
                    name: data.sensorName,
                    value: `${data.value}${data.paramSign}`
                });
            }
        });
    });
    return result;
};
</script>

<style scoped>
/* 全局GIS页面样式 */
.gis-page {
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - 120px);
    padding: 15px;
    background-color: #f5f7fa;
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

/* 选择器样式 */
.gis-selectors {
    display: flex;
    gap: 20px;
    align-items: center;
}

.selector-group {
    display: flex;
    align-items: center;
    gap: 8px;
}

.selector-group label {
    font-size: 14px;
    color: #606266;
    white-space: nowrap;
}

.selector-group .el-select {
    width: 120px;
}

/* 内容区域样式 */
.gis-content {
    display: flex;
    flex: 1;
    gap: 15px;
    min-height: 500px;
}

/* 侧边栏样式 */
.gis-sidebar {
    width: 220px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-height: 90vh;
    overflow: hidden;
}

.gis-legend,
.gis-info {
    padding: 15px 15px 5px 15px;
    overflow: hidden;
    position: relative;
}

.legend-title,
.info-title {
    font-size: 16px;
    font-weight: bold;
    /* margin-bottom: 15px; */
    padding-bottom: 8px;
    border-bottom: 1px solid #ebeef5;
    color: #303133;
}

/* 传感器区域样式 */
.sensor-content {
    padding: 15px;
    background: white;
    border-radius: 8px;
}

.sensor-section {
    margin-bottom: 15px;
}

.sensor-type-header {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
    padding-bottom: 5px;
    border-bottom: 1px solid #f0f0f0;
}

.legend-color {
    width: 16px;
    height: 16px;
    margin-right: 8px;
    flex-shrink: 0;
}

.legend-label {
    font-size: 13px;
    color: #303133;
    font-weight: 500;
}

.sensor-list {
    max-height: 120px;
    overflow-y: auto;
}

.sensor-item {
    padding: 4px 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #f8f9fa;
}

.sensor-item:last-child {
    border-bottom: none;
}

.sensor-name {
    font-size: 11px;
    color: #606266;
    flex: 1;
    margin-right: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.sensor-value {
    font-size: 11px;
    color: #409EFF;
    font-weight: bold;
    flex-shrink: 0;
}

.info-content {
    max-height: 180px;
    overflow-y: auto;
}

.info-item {
    padding: 8px 0;
    border-bottom: 1px dashed #ebeef5;
}

.info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.info-label {
    font-size: 14px;
    color: #606266;
    flex: 1;
}

/* 虫害标记样式 */
.pest-indicator {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    background-color: #ff4444;
    border-radius: 50%;
    margin-left: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.pest-indicator:hover {
    background-color: #ff6666;
    transform: scale(1.1);
}

.pest-icon {
    color: white;
    font-size: 12px;
}

/* 虫害弹窗样式 */
.pest-dialog-content {
    display: flex;
    gap: 20px;
    align-items: flex-start;
}

.pest-image-container {
    flex: 0 0 250px;
}

.pest-image {
    width: 100%;
    height: auto;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.pest-info {
    flex: 1;
}

.pest-info h3 {
    color: #333;
    margin-bottom: 15px;
    font-size: 18px;
}

.pest-description {
    line-height: 1.6;
}

.pest-description p {
    margin-bottom: 10px;
    color: #666;
}

.pest-description ul {
    margin: 8px 0 15px 20px;
    color: #555;
}

.pest-description li {
    margin-bottom: 5px;
}

.pest-description strong {
    color: #333;
    font-weight: 600;
}

@media (max-width: 768px) {
    .pest-dialog-content {
        flex-direction: column;
    }

    .pest-image-container {
        flex: none;
        width: 100%;
    }
}

@keyframes pulse {
    0% {
        opacity: 1;
    }

    50% {
        opacity: 0.5;
    }

    100% {
        opacity: 1;
    }
}

/* 更新时间样式 */
.update-time {
    margin-top: 15px;
    padding-top: 10px;
    border-top: 1px solid #ebeef5;
    font-size: 12px;
}

.update-label {
    color: #909399;
    margin-bottom: 4px;
}

.update-value {
    color: #606266;
    font-weight: bold;
}

/* 地图区域样式 */
.gis-map {
    flex: 1;
    position: relative;
    padding: 15px;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 500px;
}

/* 地图占位符样式 */
.map-placeholder {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    min-height: 400px;
}

.placeholder-content {
    text-align: center;
    color: #909399;
}

.placeholder-icon {
    font-size: 64px;
    color: #C0C4CC;
    margin-bottom: 16px;
}

.placeholder-content h3 {
    margin: 0 0 8px 0;
    font-size: 18px;
    color: #606266;
}

.placeholder-content p {
    margin: 0;
    font-size: 14px;
    color: #909399;
}

.image-container {
    position: relative;
    display: inline-block;
    width: 100%;
    height: 100%;
    overflow: hidden;
}

.image-container img {
    width: 100%;
    height: 100%;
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

.coordinates {
    padding: 8px 12px;
    font-size: 12px;
    display: flex;
    flex-direction: column;
}

.coord-label {
    font-weight: bold;
    color: #409EFF;
    margin-bottom: 2px;
}

.coord-value {
    color: #606266;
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

.layer-control {
    padding: 8px 12px;
    min-width: 120px;
}

.layer-title {
    font-size: 14px;
    font-weight: bold;
    color: #409EFF;
    margin-bottom: 8px;
    padding-bottom: 4px;
    border-bottom: 1px solid #ebeef5;
}

.layer-item {
    display: flex;
    align-items: center;
    margin-bottom: 6px;
}

.layer-item input[type="checkbox"] {
    margin-right: 8px;
}

.layer-item label {
    font-size: 12px;
    color: #606266;
    cursor: pointer;
}

/* 种植区域列表样式 */
.area-list-container {
    margin-top: 15px;
    padding: 0;
    max-height: calc(100vh - 300px);
    overflow-y: auto;
}

.area-list {
    padding: 0;
}

.area-item {
    border-bottom: 1px solid #f0f0f0;
    transition: all 0.3s ease;
    cursor: pointer;
}

.area-item:last-child {
    border-bottom: none;
}

.area-item:hover {
    background-color: #f8f9fa;
}

.area-item-selected {
    background-color: #e3f2fd;
    border-left: 4px solid #2196f3;
}

.area-header {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    gap: 12px;
}

.area-indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #4caf50;
    flex-shrink: 0;
}

.area-name {
    flex: 1;
    font-size: 14px;
    font-weight: 500;
    color: #333;
    line-height: 1.4;
}

.area-toggle-icon {
    transition: transform 0.3s ease;
    color: #666;
}

.area-toggle-icon .rotated {
    transform: rotate(90deg);
}

.sensor-data-container {
    border-top: 1px solid #e0e0e0;
    background-color: #fafafa;
    animation: slideDown 0.3s ease;
}

@keyframes slideDown {
    from {
        max-height: 0;
        opacity: 0;
    }

    to {
        max-height: 400px;
        opacity: 1;
    }
}

/* 调整传感器容器在新布局中的样式 */
.sensor-data-container .sensor-content {
    padding: 8px;
    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    border-radius: 6px;
    margin: 8px;
    max-height: 400px;
    overflow-y: auto;
}

.sensor-data-container .sensor-section {
    margin-bottom: 12px;
    background: rgba(255, 255, 255, 0.9);
    border-radius: 6px;
    padding: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.sensor-data-container .sensor-type-header {
    display: flex;
    align-items: center;
    margin-bottom: 6px;
    gap: 8px;
}

.sensor-data-container .legend-color {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
}

.sensor-data-container .legend-label {
    font-size: 12px;
    font-weight: 600;
    color: #333;
}

.sensor-data-container .sensor-list {
    max-height: 80px;
    overflow-y: auto;
}

.sensor-data-container .sensor-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 8px;
    margin-bottom: 2px;
    background: rgba(255, 255, 255, 0.7);
    border-radius: 4px;
    font-size: 11px;
}

.sensor-data-container .sensor-name {
    flex: 1;
    color: #555;
    font-weight: 500;
}

.sensor-data-container .sensor-value {
    color: #2196f3;
    font-weight: 600;
    white-space: nowrap;
}
</style>