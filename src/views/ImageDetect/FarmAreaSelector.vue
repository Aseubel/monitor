<template>
    <div class="farm-area-selector">
        <el-form :inline="true" label-width="auto">
            <el-form-item label="选择农场">
                <el-select v-model="selectedFarmValue" placeholder="请选择农场" @change="handleFarmChange" clearable
                    style="width: 200px;">
                    <el-option v-for="item in farmOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </el-form-item>
            <el-form-item label="选择区域">
                <el-select v-model="selectedAreaValue" placeholder="请选择区域" :disabled="!selectedFarmValue"
                    @change="handleAreaChange" clearable style="width: 200px;">
                    <el-option v-for="item in areaOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, defineProps, defineEmits } from 'vue';
import { ElForm, ElFormItem, ElSelect, ElOption } from 'element-plus';
import { fetchAreas } from '@/services/area';
import { onMounted } from 'vue';

// onMounted(async () => {
//     try {
//         const res = await fetchAreas();
//         farmData.value = res.data;
//     } catch (error) {
//         console.error('Failed to fetch areas:', error);
//     }
// });

const areas: { value: string; label: string }[] = [
    { value: '区域一', label: '区域一' },
    { value: '区域二', label: '区域二' },
    { value: '区域三', label: '区域三' },
    { value: '区域四', label: '区域四' },
    { value: '区域五', label: '区域五' },
]

// 在实际应用中，这些数据可能来自 API
const farmData: Record<string, { label: string; areas: { value: string; label: string }[] }> = {
    // '华师': {
    //     label: '华师',
    //     areas: areas,
    // },
    // '韶光有线': {
    //     label: '韶光有线',
    //     areas: areas,
    // },
    // '实验室': {
    //     label: '实验室',
    //     areas: [], // 假设这个农场没有区域
    // },
    '普宁': {
        label: '普宁',
        areas: areas,
    },
    '新丰': {
        label: '新丰',
        areas: areas,
    },
    // '东莞': {
    //     label: '东莞',
    //     areas: areas,
    // }
};

const props = defineProps<{
    farm: string; // v-model:farm
    area: string; // v-model:area
}>();

const emit = defineEmits(['update:farm', 'update:area']);

// 将农场数据转换为 el-select 需要的格式
const farmOptions = computed(() => {
    return Object.keys(farmData).map(key => ({
        value: key,
        label: farmData[key].label,
    }));
});

// 内部状态，用于 el-select 的 v-model
const selectedFarmValue = ref(props.farm);
const selectedAreaValue = ref(props.area);

// 根据选中的农场动态计算区域选项
const areaOptions = computed(() => {
    if (selectedFarmValue.value && farmData[selectedFarmValue.value]) {
        return farmData[selectedFarmValue.value].areas;
    }
    return [];
});

// 监听外部传入的 props 变化，同步内部状态
watch(() => props.farm, (newVal) => {
    if (newVal !== selectedFarmValue.value) {
        selectedFarmValue.value = newVal;
        // 如果外部清空了农场，也清空区域
        if (!newVal) {
            selectedAreaValue.value = '';
            emit('update:area', ''); // 通知父组件
        }
    }
});
watch(() => props.area, (newVal) => {
    // 只有当农场也被选中时，才同步区域
    if (props.farm && newVal !== selectedAreaValue.value) {
        selectedAreaValue.value = newVal;
    } else if (!props.farm) {
        // 如果农场被清空，确保内部区域也清空
        selectedAreaValue.value = '';
    }
});


// 当农场选择变化时
const handleFarmChange = (value: string) => {
    emit('update:farm', value);
    // 切换农场时，清空已选区域并通知父组件
    selectedAreaValue.value = '';
    emit('update:area', '');
};

// 当区域选择变化时
const handleAreaChange = (value: string) => {
    emit('update:area', value);
};

</script>

<style scoped>
.farm-area-selector {
    margin-bottom: 20px;
    padding: 15px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    background-color: #f9f9f9;
}

/* 让表单项在一行内显示更好看 */
.el-form--inline .el-form-item {
    margin-right: 15px;
    margin-bottom: 0;
    /* 移除内联表单项的下边距 */
}
</style>