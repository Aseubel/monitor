<template>
    <div class="users-container">
        <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
                <el-icon>
                    <Plus />
                </el-icon>新增用户
            </el-button>
        </div>

        <el-table :data="userList" border stripe class="user-table">
            <!-- <el-table-column prop="userId" label="用户ID" width="120" /> -->
            <el-table-column prop="username" label="用户名" width="150" />
            <el-table-column label="管理员权限" width="120">
                <template #default="{ row }">
                    <el-tag :type="row.admin === 2 ? 'danger' : row.admin === 1 ? 'warning' : 'info'">
                        {{ getAdminLabel(row.admin) }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column label="所属区域" width="120">
                <template #default="{ row }">
                    <el-tag type="success">区域{{ row.areaId }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
                <template #default="{ row }">
                    <el-switch v-model="row.isEnabled" @change="handleStatusChange(row)"
                        :disabled="row.admin > (userStore.userInfo?.admin ?? 0)" />
                </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" width="200">
                <template #default="{ row }">
                    <el-button-group>
                        <el-button type="primary" :icon="Edit" @click="handleEdit(row)"
                            :disabled="row.admin > (userStore.userInfo?.admin ?? 0)">编辑</el-button>
                        <el-button type="danger" :icon="Delete" @click="handleDelete(row)"
                            :disabled="row.admin > (userStore.userInfo?.admin ?? 0)">删除</el-button>
                    </el-button-group>
                </template>
            </el-table-column>
        </el-table>

        <el-dialog :title="dialogTitle" v-model="dialogVisible" width="500px" @close="resetForm">
            <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
                <!-- <el-form-item label="用户ID" prop="userId">
                    <el-input v-model="form.userId" :disabled="!!form.id" />
                </el-form-item> -->
                <el-form-item label="用户名" prop="username">
                    <el-input v-model="form.username" />
                </el-form-item>
                <el-form-item label="密码" prop="password" v-if="!form.id">
                    <el-input v-model="form.password" type="password" show-password />
                </el-form-item>
                <el-form-item label="管理员权限" prop="admin" v-if="areas.length > 0">
                    <el-select v-model="form.admin">
                        <el-option :value="0" label="普通用户" />
                        <el-option :value="1" label="普通管理员" />
                        <el-option :value="2" label="超级管理员" :disabled="userStore.userInfo?.admin !== 2" />
                    </el-select>
                </el-form-item>
                <el-form-item label="所属区域" prop="areaId">
                    <el-select v-model="form.areaId">
                        <el-option v-for="area in areas" :key="area.id" :label="area.name" :value="area.id" />
                    </el-select>
                </el-form-item>
                <!-- <el-form-item label="状态" prop="isEnabled">
                    <el-switch v-model="form.isEnabled" />
                </el-form-item> -->
            </el-form>
            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSubmit" :loading="submitting">
                    确定
                </el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { useUserStore } from '../stores/user'
import request from '../utils/request'
import { fetchAreas } from '../services/area'

interface UserForm {
    id?: number
    userId: string
    username: string
    password: string
    admin: number
    areaId: number
    isEnabled: boolean
}

const userStore = useUserStore()
const userList = ref<UserForm[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const submitting = ref(false)
const formRef = ref<FormInstance>()

const form = reactive<UserForm>({
    userId: '',
    username: '',
    password: '',
    admin: 0,
    areaId: 1,
    isEnabled: true
})

const rules = {
    userId: [{ required: true, message: '请输入用户ID', trigger: 'blur' }],
    username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
    admin: [{ required: true, message: '请选择管理员权限', trigger: 'change' }],
    areaId: [{ required: true, message: '请选择所属区域', trigger: 'change' }]
}

interface Area {
    id: number;
    name: string;
}

const areas = ref<Area[]>([])
const initAreas = async () => {
    try {
        const res = await fetchAreas();
        const allAreas = res.data;
        
        if (userStore.userInfo?.admin === 2) {
            // 超级管理员可以看到所有区域
            areas.value = allAreas;
        } else if (userStore.userInfo?.admin === 1) {
            // 普通管理员只能看到自己的区域
            const userArea = allAreas.find((area: Area) => area.id === userStore.userInfo?.areaId);
            areas.value = userArea ? [userArea] : [];
        } else {
            // 普通用户只能看到自己的区域
            const userArea = allAreas.find((area: Area) => area.id === userStore.userInfo?.areaId);
            areas.value = userArea ? [userArea] : [];
        }
    } catch (error) {
        console.error('Failed to fetch areas:', error);
        areas.value = [];
    }
}

const fetchUserList = async () => {
    try {
        const result = await request.get(`/user/list/${userStore.userInfo?.areaId}`)
        userList.value = result.data
    } catch (error) {
        // 错误已在request.ts中统一处理
    }
}

watch(
    () => userStore.userInfo?.areaId,
    (newAreaId) => {
        if (newAreaId) {
            fetchUserList()
        }
    }
)

watch(
    () => userStore.userInfo,
    () => {
        initAreas()
    },
    { deep: true }
)

const getAdminLabel = (admin: number) => {
    const labels = {
        0: '普通用户',
        1: '普通管理员',
        2: '超级管理员'
    }
    return labels[admin as keyof typeof labels] || '未知'
}

const handleAdd = () => {
    dialogTitle.value = '新增用户'
    dialogVisible.value = true
}

const handleEdit = (row: UserForm) => {
    dialogTitle.value = '编辑用户'
    Object.assign(form, row)
    dialogVisible.value = true
}

const handleDelete = async (row: UserForm) => {
    try {
        await ElMessageBox.confirm('确定要删除该用户吗？', '提示', {
            type: 'warning'
        })

        await request.delete(`/user/delete/${row.userId}`)
        ElMessage.success('删除成功')
        fetchUserList()
    } catch (error) {
        if (error !== 'cancel') {
            // 错误已在request.ts中统一处理
        }
    }
}

const handleStatusChange = async (row: UserForm) => {
    try {
        await request.put('/user/update', row)
        ElMessage.success('状态更新成功')
    } catch (error) {
        row.isEnabled = !row.isEnabled
        // 错误已在request.ts中统一处理
    }
}

const handleSubmit = async () => {
    if (!formRef.value) return

    await formRef.value.validate(async (valid) => {
        if (valid) {
            submitting.value = true
            try {
                const url = form.id ? '/user/update' : '/user/create'
                const method = form.id ? 'put' : 'post'

                await request[method](url, form)
                ElMessage.success(form.id ? '更新成功' : '创建成功')
                dialogVisible.value = false
                fetchUserList()
            } catch (error) {
                // 错误已在request.ts中统一处理
            } finally {
                submitting.value = false
            }
        }
    })
}

const resetForm = () => {
    if (formRef.value) {
        formRef.value.resetFields()
    }
    Object.assign(form, {
        id: undefined,
        userId: '',
        username: '',
        password: '',
        admin: 0,
        areaId: 1,
        isEnabled: true
    })
}

onMounted(() => {
    initAreas()
    fetchUserList()
})
</script>

<style scoped>
.users-container {
    padding: 16px;
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.header-actions {
    margin-bottom: 16px;
}

.user-table {
    margin-top: 16px;
}

:deep(.el-tag) {
    border-radius: 4px;
}

:deep(.el-button-group) {
    display: flex;
    gap: 8px;
}

:deep(.el-dialog__body) {
    padding-top: 20px;
}
</style>