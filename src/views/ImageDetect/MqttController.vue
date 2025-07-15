<template>
    <div class="mqtt-controller">
        <el-button :type="isConnected ? 'danger' : 'success'" @click="toggleMqttConnection"
            :disabled="!isFarmAreaSelected" :loading="isConnecting">
            {{ isConnected ? '断开 MQTT' : '连接 MQTT' }}
        </el-button>
        <span v-if="!isFarmAreaSelected" class="tip"> (请先选择农场和区域)</span>
        <span v-if="isConnected" class="status-indicator connected">已连接</span>
        <span v-else-if="isConnecting" class="status-indicator connecting">连接中...</span>
        <span v-else class="status-indicator disconnected">未连接</span>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onBeforeUnmount, defineProps, defineEmits } from 'vue';
import mqtt, { MqttClient, type IClientOptions } from 'mqtt';
import { ElMessage } from 'element-plus';
import { uploadImage } from '@/services/image';

const props = defineProps<{
    farm: string;
    area: string;
}>();

const emit = defineEmits(['new-image', 'subscription-change', 'upload-success']);

const mqttBrokerUrl = 'wss://c1c1d65d.ala.cn-hangzhou.emqxsl.cn:8084/mqtt'; // WSS 地址和端口
const mqttTopic = 'autogo'; // 固定订阅的主题

const client = ref<MqttClient | null>(null);
const isConnected = ref(false);
const isConnecting = ref(false);

const isFarmAreaSelected = computed(() => !!props.farm && !!props.area);
// 移除 currentTopic computed 属性

// ... fetchCertificate 函数保持不变 ...
const fetchCertificate = async (): Promise<string | null> => {
    try {
        // 确保证书放在 public 目录下，例如 public/certs/emqxsl-ca.crt
        const response = await fetch('/certs/emqxsl-ca.crt');
        if (!response.ok) {
            throw new Error(`获取证书失败: ${response.statusText}`);
        }
        const cert = await response.text();
        console.log("CA 证书获取成功");
        return cert;
    } catch (error) {
        console.error('获取证书失败:', error);
        ElMessage.error(`获取 CA 证书失败: ${error instanceof Error ? error.message : String(error)}`);
        return null;
    }
};


const connectMqtt = async () => {
    if (!isFarmAreaSelected.value || isConnected.value || isConnecting.value) {
        if (!isFarmAreaSelected.value) {
            ElMessage.warning('请先选择农场和区域再连接 MQTT');
        }
        return;
    }
    isConnecting.value = true;
    // emit('subscription-change', true); // 移动到订阅成功后触发

    try {
        const cert = await fetchCertificate();
        // ... options 保持不变 ...
        const options: IClientOptions = {
            clientId: `vue_mqtt_controller_${Math.random().toString(16).substring(2, 8)}`,
            protocolVersion: 5,
            connectTimeout: 10000, // 增加超时时间
            clean: true,
            reconnectPeriod: 5000, // 自动重连间隔
            // WSS 需要 rejectUnauthorized 和 ca
            rejectUnauthorized: true, // 强制验证服务器证书
            // 只有成功获取证书才添加 ca 选项
            ...(cert ? { ca: cert } : {}),
            // 如果需要用户名密码认证
            username: 'detector',
            password: 'detector',
        };

        console.log(`尝试连接 MQTT: ${mqttBrokerUrl} 使用选项:`, options);
        client.value = mqtt.connect(mqttBrokerUrl, options);

        client.value.on('connect', () => {
            console.log('MQTT 连接成功!');
            isConnected.value = true; // 先标记为已连接
            isConnecting.value = false;
            ElMessage.success('MQTT 连接成功');
            subscribeToTopic(mqttTopic); // 连接成功后订阅固定主题
        });

        client.value.on('error', (err) => {
            console.error('MQTT 连接错误:', err);
            isConnected.value = false;
            isConnecting.value = false;
            ElMessage.error(`MQTT 连接错误: ${err.message}`);
            emit('subscription-change', false); // 连接失败，通知父组件
            client.value?.end(true); // 尝试关闭
            client.value = null;
        });

        client.value.on('close', () => {
            console.log('MQTT 连接关闭');
            // 只有在非手动断开或连接中状态时，才认为是非预期的关闭
            if (isConnected.value && !isConnecting.value) {
                ElMessage.warning('MQTT 连接已断开');
            }
            isConnected.value = false;
            isConnecting.value = false;
            // 避免手动断开时重复触发，在 disconnectMqtt 中触发
            // emit('subscription-change', false);
            client.value = null; // 清理实例
        });

        client.value.on('message', (topic, message) => {
            // 不再检查 topic，因为只订阅了一个
            console.log(`收到消息 主题: ${topic}, 长度: ${message.length}`);
            try {
                // 直接将消息内容作为 base64 字符串处理
                // const base64Image = message.toString();
                // 将消息内容解析为 JSON 对象
                const parsedMessage = JSON.parse(message.toString());
                const base64Image = parsedMessage.image; // 提取 image 字段
                // 可以添加一个简单的校验，比如检查是否为空
                if (base64Image.length < 1000) {
                    console.log('收到的 MQTT 消息长度小于 1000，可能是无效消息: ' + base64Image);
                    return;
                }
                if (base64Image) {
                    // 可以在这里添加 farm 和 area 信息再 emit，如果需要的话
                    console.log(base64Image.substring(0, 50))
                    emit('new-image', base64Image); // 触发事件通知父组件有新图片 (Base64)
                    // 将 base64 转换为 Blob 对象
                    const byteString = atob(base64Image.split(',')[1] || base64Image);
                    const mimeType = 'image/jpeg'; // 假设是 JPEG 格式，可以根据实际情况调整
                    const ab = new ArrayBuffer(byteString.length);
                    const ia = new Uint8Array(ab);
                    for (let i = 0; i < byteString.length; i++) {
                        ia[i] = byteString.charCodeAt(i);
                    }
                    const blob = new Blob([ab], { type: mimeType });

                    // 创建 FormData 对象并添加必要的字段
                    const formData = new FormData();
                    formData.append('image', blob, 'mqtt_image.jpg');
                    formData.append('farm', props.farm);
                    formData.append('area', props.area);

                    // 上传图片到服务器
                    uploadImage(formData)
                        .then(response => {
                            console.log('MQTT 图片上传成功:', response);
                            if (response.code === 200) {
                                ElMessage.success('MQTT 图片上传成功');
                                // 通知父组件上传成功，传递上传结果
                                emit('upload-success', response.data);
                            } else {
                                ElMessage.error(`上传失败: ${response.info}`);
                            }
                        })
                        .catch(error => {
                            console.error('上传 MQTT 图片失败:', error);
                            ElMessage.error('上传 MQTT 图片失败');
                        });

                    ElMessage.info('通过 MQTT 收到新图片数据，正在上传...');
                } else {
                    console.warn('收到的 MQTT 消息为空');
                }
            } catch (e) {
                // toString 一般不会出错，但保留以防万一
                console.error('处理 MQTT 消息失败:', e);
            }
        });

    } catch (error) {
        console.error('MQTT 初始化或证书获取失败:', error);
        ElMessage.error(`MQTT 初始化失败: ${error instanceof Error ? error.message : String(error)}`);
        isConnecting.value = false;
        emit('subscription-change', false); // 初始化失败
    }
};

const subscribeToTopic = (topic: string) => {
    if (client.value && isConnected.value) {
        client.value.subscribe(topic, { qos: 0 }, (err) => {
            if (err) {
                console.error(`订阅主题 ${topic} 失败:`, err);
                ElMessage.error(`订阅主题 ${topic} 失败`);
                emit('subscription-change', false); // 订阅失败
                // 订阅失败可能需要断开连接？
                disconnectMqtt();
            } else {
                console.log(`成功订阅主题: ${topic}`);
                ElMessage.success(`成功订阅主题: ${topic}`);
                emit('subscription-change', true); // 确认订阅成功
            }
        });
    } else if (!isConnected.value) {
        console.warn("尝试订阅时 MQTT 未连接");
        emit('subscription-change', false);
    }
};

const unsubscribeFromTopic = (topic: string) => {
    // 确保 client 存在且有 unsubscribe 方法
    if (client.value?.unsubscribe) {
        client.value.unsubscribe(topic, (err) => {
            if (err) {
                console.error(`取消订阅主题 ${topic} 失败:`, err);
            } else {
                console.log(`成功取消订阅主题: ${topic}`);
            }
        });
    } else {
        console.log("MQTT 客户端不存在或已断开，无法取消订阅");
    }
};

const disconnectMqtt = () => {
    if (client.value) {
        const wasConnected = isConnected.value; // 记录断开前的状态
        try {
            console.log("尝试手动断开 MQTT...");
            // 先取消订阅
            unsubscribeFromTopic(mqttTopic);
            // 强制关闭连接
            client.value.end(true, () => {
                console.log('MQTT 已通过 end 回调确认断开');
                // 回调中更新状态可能更可靠
                isConnected.value = false;
                isConnecting.value = false;
                client.value = null;
                if (wasConnected) { // 只有之前是连接状态的断开才发通知和消息
                    ElMessage.info('MQTT 已断开');
                    emit('subscription-change', false);
                }
            });
            // 为防止 end 回调异常或未执行，也立即更新部分状态
            isConnected.value = false;
            isConnecting.value = false;

        } catch (error) {
            console.error("断开 MQTT 时出错:", error);
            // 强制更新状态
            isConnected.value = false;
            isConnecting.value = false;
            client.value = null;
            if (wasConnected) {
                emit('subscription-change', false);
            }
        }
    } else {
        // 如果 client 不存在，确保状态是断开
        isConnected.value = false;
        isConnecting.value = false;
    }
};

const toggleMqttConnection = () => {
    if (isConnected.value) {
        disconnectMqtt();
    } else {
        connectMqtt();
    }
};

// 监听农场或区域变化，如果已连接，则断开连接
watch([() => props.farm, () => props.area], ([newFarm, newArea], [oldFarm, oldArea]) => {
    // 确保不是初始加载触发 (oldFarm/oldArea 有值)
    // 并且当前是连接状态
    if (isConnected.value && (oldFarm !== undefined && oldArea !== undefined) && (newFarm !== oldFarm || newArea !== oldArea)) {
        console.log(`农场/区域变更 (${oldFarm}/${oldArea} -> ${newFarm}/${newArea})，断开 MQTT 连接`);
        ElMessage.warning('农场或区域已更改，MQTT 连接将断开。');
        disconnectMqtt();
    }
});

// 组件卸载前断开连接
onBeforeUnmount(() => {
    console.log("组件卸载，断开 MQTT 连接");
    disconnectMqtt();
});

</script>

<style scoped>
/* 样式保持不变 */
.mqtt-controller {
    margin-bottom: 20px;
    display: flex;
    align-items: center;
}

.tip {
    margin-left: 10px;
    color: #909399;
    font-size: 12px;
}

.status-indicator {
    margin-left: 15px;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: bold;
}

.connected {
    background-color: #e1f3d8;
    color: #67c23a;
}

.disconnected {
    background-color: #fde2e2;
    color: #f56c6c;
}

.connecting {
    background-color: #e9e9eb;
    color: #909399;
}
</style>