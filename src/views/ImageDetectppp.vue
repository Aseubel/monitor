<template>
  <div>
    <el-tabs type="border-card" class="image-detect-tabs">
      <el-tab-pane label="图片上传">
        <div class="image-detect-container">
          <el-card class="upload-card" :body-style="{ padding: '0px' }">
            <template #header>
              <span>图片检测</span>
            </template>
            <div class="layout-container">
              <!-- 左侧上传区域 -->
              <div class="upload-area">
                <el-upload class="upload-demo" drag :show-file-list="false" :before-upload="beforeUpload"
                  :http-request="customUpload" accept="image/*" :disabled="uploading || !isFormValid || subscribing">
                  <el-icon class="el-icon--upload"><upload-filled /></el-icon>
                  <div class="el-upload__text" v-if="isFormValid && !subscribing">将图片拖到此处，或<em>点击上传</em></div>
                  <div class="el-upload__text" v-else-if="!isFormValid">请先选择<em>虫害情况</em>、<em>农场</em>和<em>区域</em></div>
                  <div class="el-upload__text" v-else>MQTT订阅中，无法手动上传</div>
                </el-upload>
                <div v-if="uploading" class="loading-overlay">
                  <el-icon class="is-loading">
                    <loading />
                  </el-icon>
                  <span>正在上传和检测图片...</span>
                </div>

                <!-- MQTT订阅按钮 -->
                <div class="mqtt-subscribe">
                  <el-button type="success" :disabled="!isFormValid || uploading" @click="toggleMqttSubscription">
                    {{ subscribing ? '停止订阅' : '开始订阅' }}
                  </el-button>
                  <div class="mqtt-status" v-if="subscribing">正在订阅MQTT消息...</div>
                </div>
              </div>

              <!-- 右侧内容区域 -->
              <div class="content-area">
                <!-- 右侧上方图片展示区域 -->
                <div v-if="originUrl && resultUrl" class="image-preview-group">
                  <div class="image-preview">
                    <div>原图</div>
                    <img :src="originUrl" alt="原图" />
                  </div>
                  <div class="image-preview">
                    <div>结果图</div>
                    <img :src="resultUrl" alt="结果图" />
                  </div>
                </div>

                <!-- 右侧下方表单区域 -->
                <el-form :model="form" label-width="80px" class="result-form">
                  <el-form-item label="虫害情况">
                    <el-radio-group v-model="form.type">
                      <el-radio :value="0">检测失败</el-radio>
                      <el-radio :value="1">无虫害</el-radio>
                      <el-radio :value="2">有虫害</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="所属农场">
                    <el-select v-model="form.farm" placeholder="请选择农场">
                      <el-option v-for="farm in farmOptions" :key="farm" :label="farm" :value="farm" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="区域">
                    <el-select v-model="form.area" placeholder="请选择区域">
                      <el-option v-for="area in areaOptions" :key="area" :label="area" :value="area" />
                    </el-select>
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" :loading="saving" @click="handleSave"
                      v-if="originImageId && resultImageId">手动保存</el-button>
                    <span v-if="lastSaveTime" class="last-save-time">最近保存：{{ lastSaveTime }}</span>
                  </el-form-item>
                </el-form>
              </div>
            </div>
          </el-card>
        </div>
      </el-tab-pane>


    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadAndDetectImage, saveDetectResult, fetchImages } from '../services/image'
import { UploadFilled, Loading } from '@element-plus/icons-vue'
import mqtt, { type IClientOptions } from 'mqtt'

const originUrl = ref('')
const resultUrl = ref('')
const originImageId = ref('')
const resultImageId = ref('')
const saving = ref(false)
const uploading = ref(false)
const lastSaveTime = ref('')

// MQTT相关状态
const mqttClient = ref<any>(null)
const subscribing = ref(false)
const mqttTopic = ref('image/autogo')
const mqttUrl = 'wss://t5155e0f.ala.cn-hangzhou.emqxsl.cn:8084/mqtt'

// 表单验证 - 检查是否所有必填项都已填写
const isFormValid = computed(() => {
  return form.value.type !== undefined && !!form.value.farm && !!form.value.area
})



const beforeUpload = (file: File) => {
  // 验证表单是否已填写完整
  if (!isFormValid.value) {
    ElMessage.warning('请先选择虫害情况、农场和区域')
    return false
  }

  if (!file.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  return true
}

const customUpload = async (option: any) => {
  // 再次验证表单是否已填写完整
  if (!isFormValid.value) {
    ElMessage.warning('请先选择虫害情况、农场和区域')
    return
  }

  uploading.value = true
  try {
    const res = await uploadAndDetectImage(option.file)
    console.log(res)
    // const prefix = "/image/picture?filePath="
    originUrl.value = res.data.originUrl
    resultUrl.value = res.data.resultUrl
    originImageId.value = res.data.originImageId
    resultImageId.value = res.data.resultImageId
    ElMessage.success('图片上传并检测成功！')

    // 自动执行保存逻辑
    await autoSave()
  } catch (e) {
    console.error(e)
    ElMessage.error('图片上传或检测失败')
  } finally {
    uploading.value = false
  }
}

// 自动保存函数
const autoSave = async () => {
  if (!originImageId.value || !resultImageId.value) {
    return
  }

  saving.value = true
  try {
    await saveDetectResult({
      originImageId: originImageId.value,
      resultImageId: resultImageId.value,
      type: form.value.type,
      farm: form.value.farm,
      area: form.value.area
    })
    ElMessage.success('检测结果已自动保存！')
    lastSaveTime.value = new Date().toLocaleString()
  } catch (e) {
    console.error(e)
    ElMessage.error('自动保存失败')
  } finally {
    saving.value = false
  }
}

// 手动保存函数
const handleSave = async () => {
  if (!form.value.farm || !form.value.area) {
    ElMessage.warning('请填写农场和区域信息')
    return
  }
  saving.value = true
  try {
    await saveDetectResult({
      originImageId: originImageId.value,
      resultImageId: resultImageId.value,
      type: form.value.type,
      farm: form.value.farm,
      area: form.value.area
    })
    ElMessage.success('保存成功！')
    lastSaveTime.value = new Date().toLocaleString()
  } catch (e) {
    console.error(e)
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const fetchCertificate = async () => {
  try {
    const response = await fetch('/emqxsl-ca.crt');
    const cert = await response.text();
    return cert;
  } catch (error) {
    console.error('获取证书失败:', error);
    return null;
  }
};

// 处理MQTT订阅切换
const toggleMqttSubscription = () => {
  if (subscribing.value) {
    unsubscribeMqtt()
  } else {
    subscribeMqtt()
  }
}

// 订阅MQTT
const subscribeMqtt = async () => {
  if (!isFormValid.value) {
    ElMessage.warning('请先选择虫害情况、农场和区域')
    return
  }

  // 设置状态为正在尝试订阅
  subscribing.value = true
  try {
    // 定义连接选项
    const cert = await fetchCertificate();
    if (!cert) {
      throw new Error('获取证书失败');
    }
    const options: IClientOptions = {
      clientId: `vue_image_detector_${Math.random().toString(16).substring(2, 8)}`, // 添加随机客户端ID
      protocolVersion: 4, // 指定 MQTT v3.1.1
      connectTimeout: 5000, // 设置连接超时时间 (毫秒)，替代手动 setTimeout
      clean: true,
      rejectUnauthorized: true,
      ca: cert,
      username: 'detector',
      password: 'detector',
    };

    console.log(`正在连接到 MQTT Broker 使用选项:`, options);
    console.log(mqtt.Client.VERSION)
    // 连接MQTT broker，传入选项
    mqttClient.value = mqtt.connect(mqttUrl, options)


    // 连接成功回调
    mqttClient.value.on('connect', () => {
      console.log('MQTT 连接成功')

      mqttClient.value.subscribe(mqttTopic.value, (err: any) => {
        if (err) {
          ElMessage.error('MQTT订阅失败')
          console.error('MQTT订阅错误:', err)
          subscribing.value = false
          if (mqttClient.value) {
            mqttClient.value.end()
            mqttClient.value = null
          }
          return
        }

        // 订阅成功
        ElMessage.success('MQTT订阅成功')
      })
    })

    // 接收消息回调
    mqttClient.value.on('message', async (topic: string, message: Buffer) => {
      console.log(`收到来自主题 '${topic}' 的消息`); // 添加日志
      if (topic === mqttTopic.value) {
        try {
          // 将Buffer转换为Base64字符串
          const base64Image = message.toString('base64');
          console.log(`接收到 Base64 数据 (前50个字符): ${base64Image.substring(0, 50)}...`); // 添加日志
          // 处理Base64图片数据
          await processBase64Image(base64Image)
        } catch (error) {
          console.error('处理MQTT消息错误:', error)
        }
      }
    })

    // 错误处理 (包括连接错误)
    mqttClient.value.on('error', (err: any) => {
      console.error('MQTT连接或操作错误:', err)
      ElMessage.error(`MQTT错误: ${err.message}`) // 显示更具体的错误信息
      subscribing.value = false
      // 确保在出错时也尝试关闭客户端
      if (mqttClient.value && !mqttClient.value.reconnecting) { // 避免在重连时手动结束
        mqttClient.value.end();
        mqttClient.value = null;
      }
    })

    // 添加 'close' 事件处理，当连接关闭时触发
    mqttClient.value.on('close', () => {
      console.log('MQTT 连接已关闭');
      // 只有在用户没有主动取消订阅的情况下，才重置 subscribing 状态
      // 如果是用户点击“停止订阅”导致的关闭，unsubscribeMqtt 函数会处理状态
      // if (subscribing.value) {
      //   subscribing.value = false;
      //   ElMessage.info('MQTT 连接已断开');
      // }
      // 注意：mqtt.js 可能会自动重连，这里的处理需要根据实际需求调整
    });

  } catch (error) {
    console.error('MQTT连接尝试失败:', error)
    ElMessage.error('MQTT连接尝试失败')
    subscribing.value = false
    // 确保异常时清理 client
    if (mqttClient.value) {
      mqttClient.value.end();
      mqttClient.value = null;
    }
  }
}

// 取消MQTT订阅
const unsubscribeMqtt = () => {
  if (mqttClient.value) {
    // 先取消订阅，再关闭连接
    mqttClient.value.unsubscribe(mqttTopic.value, (err: any) => {
      if (err) {
        console.error('取消订阅失败:', err);
        // 即使取消订阅失败，也尝试关闭连接
      } else {
        console.log(`已取消订阅主题: ${mqttTopic.value}`);
      }
      // 关闭连接
      mqttClient.value.end(true, () => { // true 表示强制关闭，不等待排队消息发送完成
        console.log('MQTT 客户端已关闭');
        mqttClient.value = null;
        subscribing.value = false; // 确保在连接完全关闭后更新状态
        ElMessage.success('已停止MQTT订阅');
      });
    });
  } else {
    // 如果 mqttClient 已经是 null，直接更新状态
    subscribing.value = false;
  }
}

// 处理Base64图片数据
const processBase64Image = async (base64String: string) => {
  try {
    // 将Base64字符串转换为Blob对象
    const byteString = atob(base64String);
    const mimeString = 'image/jpeg'; // 假设是JPEG格式，如果需要可以调整
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeString });

    // 创建File对象
    const file = new File([blob], 'mqtt-image.jpg', { type: mimeString })

    // 使用与手动上传相同的处理逻辑
    uploading.value = true
    try {
      const res = await uploadAndDetectImage(file)
      originUrl.value = res.data.originUrl
      resultUrl.value = res.data.resultUrl
      originImageId.value = res.data.originImageId
      resultImageId.value = res.data.resultImageId
      ElMessage.success('MQTT图片检测成功！')

      // 自动保存
      await autoSave()
    } catch (e) {
      console.error(e)
      ElMessage.error('MQTT图片检测失败')
    } finally {
      uploading.value = false
    }
  } catch (error) {
    console.error('处理Base64图片错误:', error)
    ElMessage.error('处理Base64图片失败')
  }
}

onMounted(() => {
  // 初始化时设置默认区域选项
  if (form.value.farm) {
    updateAreaOptions(form.value.farm)
  }
})

onUnmounted(() => {
  // 组件卸载时确保关闭MQTT连接
  if (mqttClient.value) {
    mqttClient.value.end()
  }
})
</script>

<style scoped>
.image-detect-tabs {
  margin: 20px;
}

.image-detect-container {
  /* max-width: 1200px; */
  /* Removed max-width for better tab integration */
  /* margin: 20px auto; */
  /* Removed margin for better tab integration */
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.upload-card {
  width: 100%;
  /* padding: 20px; */
  /* Padding handled by el-card body-style */
  border: none;
  /* Remove border as it's inside tabs */
  box-shadow: none;
  /* Remove shadow as it's inside tabs */
}

/* 三栏布局容器 */
.layout-container {
  display: flex;
  gap: 20px;
  min-height: 500px;
}

/* 左侧上传区域 */
.upload-area {
  width: 25%;
  min-width: 200px;
  border-right: 1px solid #eee;
  padding-right: 20px;
  position: relative;
}

/* 右侧内容区域 */
.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 图片预览组 */
.image-preview-group {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  justify-content: flex-start;
}

.image-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.image-preview img {
  max-width: 350px;
  max-height: 350px;
  border: 1px solid #eee;
  margin-top: 8px;
}

/* 表单区域 */
.result-form {
  width: 100%;
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.el-form-item {
  margin-bottom: 12px;
}

/* 查询卡片样式 */
.query-card {
  width: 100%;
  /* padding: 20px; */
  /* Padding handled by el-card body-style */
  /* margin-bottom: 20px; */
  /* Removed margin for better tab integration */
  border: none;
  /* Remove border as it's inside tabs */
  box-shadow: none;
  /* Remove shadow as it's inside tabs */
}

.query-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.query-form {
  margin-bottom: 20px;
}

.query-result {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.image-group {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  padding: 15px;
  border: 1px solid #eee;
  border-radius: 4px;
}

.image-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.image-item img {
  width: 200px;
  height: 200px;
  object-fit: cover;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.image-info {
  margin-top: 5px;
  font-size: 12px;
  color: #666;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.last-save-time {
  margin-left: 10px;
  color: #666;
  font-size: 14px;
}

/* MQTT订阅相关样式 */
.mqtt-subscribe {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-top: 15px;
  border-top: 1px dashed #eee;
}

.mqtt-status {
  font-size: 14px;
  color: #67c23a;
  margin-top: 5px;
}
</style>