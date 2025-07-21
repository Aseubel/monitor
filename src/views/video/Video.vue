<template>
  <div class="video-container">
    <!-- 农场/区域选择 -->

    <div class="video-header">
      <h2>实时监控视频</h2>
      <FarmAreaSelector v-model:farm="selectedFarm" v-model:area="selectedArea" />
      <div class="video-controls">
        <el-button type="primary" @click="startStream" :disabled="isStreaming || !selectedFarm || !selectedArea"
          :loading="isConnecting">
          <el-icon>
            <VideoPlay />
          </el-icon>
          开始播放
        </el-button>
        <el-button type="danger" @click="stopStream" :disabled="!isStreaming">
          <el-icon>
            <VideoPause />
          </el-icon>
          停止播放
        </el-button>
        <el-button @click="toggleFullscreen">
          <el-icon>
            <FullScreen />
          </el-icon>
          全屏
        </el-button>
        <el-button type="success" @click="detectPest" :disabled="!isStreaming || error || isDetecting"
          :loading="isDetecting">
          虫害检测
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="video-content" ref="videoContainer">
        <div v-if="!isStreaming && !error" class="video-placeholder">
          <el-icon class="placeholder-icon">
            <VideoCamera />
          </el-icon>
          <p>点击开始播放按钮开始观看实时监控</p>
        </div>

        <div v-if="error" class="video-error">
          <el-icon class="error-icon">
            <Warning />
          </el-icon>
          <p>{{ error }}</p>
          <el-button type="primary" @click="retry">重试</el-button>
        </div>

        <div v-if="isConnecting" class="video-loading">
          <el-icon class="loading-icon">
            <Loading />
          </el-icon>
          <p>正在连接视频流...</p>
        </div>

        <video ref="videoElement" v-show="isStreaming && !error" class="video-player" controls autoplay muted
          playsinline>
          您的浏览器不支持视频播放
        </video>

        <!-- 摄像头控制面板 -->
        <div class="camera-control-panel" v-if="isStreaming && !error">
          <div class="control-panel-header">
            <span>摄像头控制</span>
            <el-button type="text" @click="toggleControlPanel">
              <el-icon>
                <Close v-if="showControlPanel" />
                <Setting v-else />
              </el-icon>
            </el-button>
          </div>
          <div class="control-panel-content" v-show="showControlPanel">
            <div class="direction-controls">
              <div class="direction-row">
                <el-button @click="controlCamera('TOP')" circle>
                  <el-icon>
                    <ArrowUp />
                  </el-icon>
                </el-button>
              </div>
              <div class="direction-row">
                <el-button @click="controlCamera('LEFT')" circle>
                  <el-icon>
                    <ArrowLeft />
                  </el-icon>
                </el-button>
                <el-button circle>
                  <el-icon>
                    <Aim />
                  </el-icon>
                </el-button>
                <el-button @click="controlCamera('RIGHT')" circle>
                  <el-icon>
                    <ArrowRight />
                  </el-icon>
                </el-button>
              </div>
              <div class="direction-row">
                <el-button @click="controlCamera('DOWN')" circle>
                  <el-icon>
                    <ArrowDown />
                  </el-icon>
                </el-button>
              </div>
            </div>
            <div class="zoom-controls">
              <el-button @click="controlCamera('ZOOM_IN')">
                <el-icon>
                  <ZoomIn />
                </el-icon>
              </el-button>
              <span>变倍</span>
              <el-button @click="controlCamera('ZOOM_OUT')">
                <el-icon>
                  <ZoomOut />
                </el-icon>
              </el-button>
            </div>
            <div class="focus-controls">
              <el-button @click="controlCamera('FOCUS_IN')">
                <el-icon>
                  <Aim />
                </el-icon>
              </el-button>
              <span>变焦</span>
              <el-button @click="controlCamera('FOCUS_OUT')">
                <el-icon>
                  <Aim />
                </el-icon>
              </el-button>
            </div>
            <div class="iris-controls">
              <el-button @click="controlCamera('IRIS_IN')">
                <el-icon>
                  <Setting />
                </el-icon>
              </el-button>
              <span>光圈</span>
              <el-button @click="controlCamera('IRIS_OUT')">
                <el-icon>
                  <Setting />
                </el-icon>
              </el-button>
            </div>
            <div class="speed-controls">
              <span>速度</span>
              <el-radio-group v-model="controlSpeed" size="small" :default-value="50">
                <el-radio-button :label="10">1</el-radio-button>
                <el-radio-button :label="30">3</el-radio-button>
                <el-radio-button :label="50">5</el-radio-button>
                <el-radio-button :label="80">8</el-radio-button>
              </el-radio-group>
            </div>
          </div>
        </div>
      </div>

      <!-- 检测结果预览区域 -->
      <div class="detection-panel" v-if="detectionResult">
        <div class="detection-title">检测结果</div>
        <div class="detection-status"
          :class="{ 'has-pest': detectionResult.hasVirus, 'no-pest': !detectionResult.hasVirus }">
          <el-icon>
            <Warning v-if="detectionResult.hasVirus" />
            <VideoCamera v-else />
          </el-icon>
          <span>{{ detectionResult.hasVirus ? '警告！可能发现虫害' : '未发现虫害' }}</span>
        </div>
        <div class="detection-images">
          <div class="image-item">
            <div class="image-label">原始图片</div>
            <div class="image-wrapper" @click="viewFullImage(originImage)">
              <img :src="originImage" alt="原始图片" class="detection-image" />
              <div class="image-overlay">
                <span>点击查看大图</span>
              </div>
            </div>
          </div>
          <div class="image-item" v-if="resultImage">
            <div class="image-label">检测结果</div>
            <div class="image-wrapper" @click="viewFullImage(resultImage)">
              <img :src="resultImage" alt="检测结果" class="detection-image" />
              <div class="image-overlay">
                <span>点击查看大图</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="video-info">
      <div class="info-item">
        <span class="label">连接状态:</span>
        <el-tag :type="getStatusType()">{{ getStatusText() }}</el-tag>
      </div>
      <div class="info-item">
        <span class="label">视频源:</span>
        <!-- <span class="value">{{ streamUrl }}</span> -->
      </div>
      <div class="info-item" v-if="isStreaming">
        <span class="label">播放时长:</span>
        <span class="value">{{ formatDuration(playDuration) }}</span>
      </div>
    </div>

    <!-- 隐藏的Canvas用于截图 -->
    <canvas ref="canvasRef" style="display: none;"></canvas>

    <!-- 图片查看对话框 -->
    <el-dialog v-model="showImageDialog" title="图片查看" width="80%" center>
      <div class="image-dialog">
        <div class="image-wrapper">
          <!-- testImage -->
          <img :src="currentViewImage" alt="查看图片" class="full-image" />
        </div>
        <div class="image-description">
          <h3>一共发现 {{ detectResults.length }} 处病虫害</h3>
          <div v-for="(group, index) in finalResults" :key="index">
            <p>{{ group[0].className }} 发现 {{ group.length }} 处：</p>
            <ul>
              <li v-for="(item, i) in group" :key="i">
                <span class="arrow-icon">{{ i + 1 }}</span>
                <span :style="{
                  color: item.confidence > 75 ? 'red' :
                    item.confidence > 45 ? 'orange' : 'green'
                }">
                  {{ item.confidence }}%
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <template #footer>
        <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
          <div style="flex: 1; display: flex; justify-content: center;">
            <el-button @click="downloadImage" type="primary">下载图片</el-button>
            <el-button @click="showImageDialog = false">关闭</el-button>
          </div>
          <span style="font-size: xx-small; color: #606266;">
            置信度，按概率大小排布，0.75高概率，0.45到0.75是中等概率，0.45下低概率
          </span>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import FarmAreaSelector from '@/views/ImageDetect/FarmAreaSelector.vue';
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElDialog } from 'element-plus'
import { VideoPlay, VideoPause, FullScreen, VideoCamera, Warning, Loading, Setting, Close, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Aim, ZoomIn, ZoomOut, ArrowDown as DropdownArrow } from '@element-plus/icons-vue'
import flvjs from 'flv.js'
import { tempDetect, CODE_PEST_NAME_MAP } from '@/services/image'
import axios from 'axios'
import type { DetectResult } from '@/services/image'

const detectResults = ref<DetectResult[]>([
  {
    classCode: 1,
    className: 'pest1',
    confidence: 0.8,
    bbox: [100, 100, 200, 200]
  },
  {
    classCode: 2,
    className: 'pest2',
    confidence: 0.9,
    bbox: [300, 300, 400, 400]
  },
  {
    classCode: 1,
    className: 'pest1',
    confidence: 0.6,
    bbox: [100, 100, 200, 600]
  },
  {
    classCode: 2,
    className: 'pest2',
    confidence: 0.5,
    bbox: [200, 100, 400, 400]
  }, {
    classCode: 2,
    className: 'pest2',
    confidence: 0.2,
    bbox: [200, 100, 400, 400]
  }
])
const finalResults = computed(() => {
  detectResults.value.forEach(item => {
    item.className = CODE_PEST_NAME_MAP[item.classCode]
  })
  const grouped: { [key: string]: DetectResult[] } = detectResults.value.reduce((acc: { [key: string]: DetectResult[] }, item) => {
    if (!acc[item.className]) {
      acc[item.className] = []
    }
    acc[item.className].push({
      ...item,
      confidence: parseFloat((item.confidence * 100).toFixed(2))
    })
    return acc
  }, {})

  return Object.values(grouped).map(group =>
    group.sort((a, b) => b.confidence - a.confidence)
  )
})
const testShowImageDialog = ref(true)
const testImage = new URL('@/assets/puning/pn1.png', import.meta.url).href

// 类型声明
declare module 'flv.js' {
  interface Player {
    attachMediaElement(mediaElement: HTMLVideoElement): void
    load(): void
    play(): Promise<void>
    pause(): void
    destroy(): void
    on(event: string, listener: (...args: any[]) => void): void
  }

  interface PlayerConfig {
    type: string
    url: string
    isLive?: boolean
    hasAudio?: boolean
    hasVideo?: boolean
  }

  interface PlayerOptions {
    enableWorker?: boolean
    enableStashBuffer?: boolean
    stashInitialSize?: number
    autoCleanupSourceBuffer?: boolean
    autoCleanupMaxBackwardDuration?: number
    autoCleanupMinBackwardDuration?: number
    fixAudioTimestampGap?: boolean
  }

  function createPlayer(config: PlayerConfig, options?: PlayerOptions): Player
  function isSupported(): boolean

  const Events: {
    ERROR: string
  }
}

const streamUrls: Record<
  string,
  Record<string, string>
> = {
  '普宁': {
    '船埔镇吉告村': 'http://8.138.222.173:10000/proxy/sms/local/live/34020000001320000001_34020000001320000001.flv?expired=20250706152005'
  }
}

const selectedFarm = ref('');
const selectedArea = ref('');
const videoElement = ref<HTMLVideoElement>()
const videoContainer = ref<HTMLDivElement>()
const canvasRef = ref<HTMLCanvasElement>()
const isStreaming = ref(false)
const isConnecting = ref(false)
const error = ref('')
const playDuration = ref(0)
const flvPlayer = ref<flvjs.Player | null>(null)
const durationTimer = ref<number | null>(null)
const isDetecting = ref(false)
const detectionResult = ref<any>(null)
const originImage = ref('')
const resultImage = ref('')
const showImageDialog = ref(false)
const currentViewImage = ref('')

// 摄像头控制相关状态
const showControlPanel = ref(false)
const zoomLevel = ref(5)
const controlSpeed = ref(3)
const deviceToken = ref('')

const startStream = async () => {
  if (!flvjs.isSupported()) {
    error.value = '当前浏览器不支持FLV播放，请使用Chrome、Firefox等现代浏览器'
    ElMessage.error(error.value)
    return
  }
  if (!selectedFarm.value || !selectedArea.value) {
    error.value = '请先选择农场和区域'
    ElMessage.error(error.value)
    return
  }
  if (!streamUrls[selectedFarm.value][selectedArea.value]) {
    error.value = '所选区域无视频流'
    ElMessage.error(error.value)
    return
  }

  try {
    isConnecting.value = true
    error.value = ''

    if (flvPlayer.value) {
      flvPlayer.value.destroy()
    }

    flvPlayer.value = flvjs.createPlayer({
      type: 'flv',
      url: streamUrls[selectedFarm.value][selectedArea.value],
      isLive: true,
      hasAudio: false,
      hasVideo: true
    }, {
      enableWorker: false,
      enableStashBuffer: false,
      stashInitialSize: 128,
      autoCleanupSourceBuffer: true,
      autoCleanupMaxBackwardDuration: 3,
      autoCleanupMinBackwardDuration: 2,
      fixAudioTimestampGap: false
    })

    if (videoElement.value) {
      flvPlayer.value.attachMediaElement(videoElement.value)
      flvPlayer.value.load()

      // 监听播放事件
      videoElement.value.addEventListener('loadstart', () => {
        console.log('开始加载视频流')
      })

      videoElement.value.addEventListener('canplay', () => {
        isConnecting.value = false
        isStreaming.value = true
        startDurationTimer()
        ElMessage.success('视频流连接成功')
      })

      videoElement.value.addEventListener('error', (e) => {
        console.error('视频播放错误:', e)
        handleStreamError('视频播放出现错误')
      })

      // 监听flv.js错误
      flvPlayer.value.on(flvjs.Events.ERROR, (errorType: string, errorDetail: string) => {
        console.error('FLV播放器错误:', errorType, errorDetail)

        // 如果是音频编解码器错误，尝试重新初始化仅视频播放
        if (errorDetail.includes('Unsupported audio codec')) {
          ElMessage.warning('音频编解码器不支持，将以静音模式播放视频')
        } else {
          handleStreamError(`播放器错误: ${errorDetail}`)
        }
      })

      await flvPlayer.value.play()
    }
  } catch (err) {
    console.error('启动视频流失败:', err)
    handleStreamError('连接视频流失败，请检查网络连接')
  }
}

const stopStream = () => {
  try {
    if (flvPlayer.value) {
      flvPlayer.value.pause()
      flvPlayer.value.destroy()
      flvPlayer.value = null
    }

    isStreaming.value = false
    isConnecting.value = false
    stopDurationTimer()
    playDuration.value = 0

    ElMessage.info('已停止视频播放')
  } catch (err) {
    console.error('停止视频流失败:', err)
  }
}

const handleStreamError = (message: string) => {
  error.value = message
  isStreaming.value = false
  isConnecting.value = false
  stopDurationTimer()
  ElMessage.error(message)
}

const retry = () => {
  error.value = ''
  startStream()
}

const toggleFullscreen = () => {
  if (!videoContainer.value) return

  if (!document.fullscreenElement) {
    videoContainer.value.requestFullscreen().catch(err => {
      ElMessage.error('无法进入全屏模式')
      console.error('全屏失败:', err)
    })
  } else {
    document.exitFullscreen()
  }
}

const startDurationTimer = () => {
  stopDurationTimer()
  durationTimer.value = window.setInterval(() => {
    playDuration.value += 1
  }, 1000)
}

const stopDurationTimer = () => {
  if (durationTimer.value) {
    clearInterval(durationTimer.value)
    durationTimer.value = null
  }
}

const getStatusType = () => {
  if (error.value) return 'danger'
  if (isConnecting.value) return 'warning'
  if (isStreaming.value) return 'success'
  return 'info'
}

const getStatusText = () => {
  if (error.value) return '连接失败'
  if (isConnecting.value) return '连接中'
  if (isStreaming.value) return '已连接'
  return '未连接'
}

const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const detectPest = async () => {
  if (!videoElement.value || !canvasRef.value) {
    ElMessage.error('无法获取视频元素')
    return
  }

  try {
    isDetecting.value = true

    const video = videoElement.value
    const canvas = canvasRef.value
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      ElMessage.error('无法获取Canvas上下文')
      return
    }

    // 设置canvas尺寸与视频相同
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // 绘制当前视频帧到canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // 将canvas转换为Blob
    canvas.toBlob(async (blob) => {
      if (!blob) {
        ElMessage.error('无法生成图片数据')
        isDetecting.value = false
        return
      }

      // 创建FormData
      const formData = new FormData()
      const file = new File([blob], `frame_${new Date().getTime()}.jpg`, { type: 'image/jpeg' })
      formData.append('image', file)
      formData.append('farm', selectedFarm.value)
      formData.append('area', selectedArea.value)

      try {
        // 调用检测接口
        const response = await tempDetect(formData)

        if (response.code === 200 && response.data) {
          detectionResult.value = response.data

          // 获取检测到的虫害结果
          detectResults.value = detectionResult.value.detectResults
          detectResults.value.forEach(item => {
            item.className = CODE_PEST_NAME_MAP[item.classCode]
          })

          // 创建原始图片URL
          originImage.value = response.data.originImage

          // 如果有结果图片，创建结果图片URL
          if (response.data.resultImage) {
            resultImage.value = response.data.resultImage
          }

          ElMessage.success(`检测完成：${response.data.hasVirus ? '警告！可能发现虫害' : '未发现虫害'}`)
        } else {
          ElMessage.error('检测失败，请重试')
        }
      } catch (error) {
        console.error('检测请求失败:', error)
        ElMessage.error('检测请求失败，请检查网络连接')
      } finally {
        isDetecting.value = false
      }
    }, 'image/jpeg', 1.0)

  } catch (err) {
    console.error('虫害检测失败:', err)
    ElMessage.error('虫害检测失败，请重试')
    isDetecting.value = false
  }
}

const viewFullImage = (imageUrl: string) => {
  currentViewImage.value = imageUrl
  showImageDialog.value = true
}

const downloadImage = () => {
  if (!currentViewImage.value) return

  const link = document.createElement('a')
  link.download = `detection_${new Date().getTime()}.jpg`
  link.href = currentViewImage.value
  link.click()

  ElMessage.success('图片已下载')
}

onMounted(() => {
  // 组件挂载时可以自动开始播放
  // startStream()
})

onUnmounted(() => {
  stopStream()
})

// 摄像头控制相关函数
const toggleControlPanel = () => {
  showControlPanel.value = !showControlPanel.value
}

const controlCamera = async (direction: string) => {
  // if (!isStreaming.value) return
  if (!deviceToken.value) {
    const loginParams = {
      username: "test_account",
      password: "c1cccc994a7f647e5f16d9b7e98471c8566240616b25f756e44c9ce8fe2d903b",
      captcha: "",
      captcha_id: 1
    }
    const loginResponse = await axios.post('/easygbc/login', loginParams)
    deviceToken.value = loginResponse.data.token
  }

  try {
    // 构建控制参数
    const params1 = {
      direction,
      speed: controlSpeed.value,
      channel_id: "34020000001320000001_34020000001320000001"
    }
    const params2 = {
      direction,
      speed: 0,
      channel_id: "34020000001320000001_34020000001320000001"
    }

    console.log('控制摄像头:', params1)
    ElMessage.success(`摄像头控制: ${direction}, 速度: ${controlSpeed.value}`)

    // API调用
    const response1 = await axios.post(
      '/easygbc/devices/34020000001320000001/ptz/start',
      params1,
      {
        headers: {
          'Authorization': `Basic dGVzdF9hY2NvdW50OnRlc3RfYWNjb3VudA==`
        }
      }
    )
    // 等待20ms，避免过快导致摄像头没有移动
    await new Promise(resolve => setTimeout(resolve, 20))
    const response2 = await axios.post(
      '/easygbc/devices/34020000001320000001/ptz/stop',
      params2,
      {
        headers: {
          'Authorization': `Bearer ${deviceToken.value}`
        }
      }
    )

    if (response1.status === 200) {
      ElMessage.success(`摄像头控制: ${direction}成功`)
    } else {
      ElMessage.error(response1.data.msg || '控制失败')
    }
  } catch (error) {
    console.error('摄像头控制失败:', error)
    ElMessage.error('摄像头控制失败，请重试')
  }
}

</script>

<style scoped>
.image-dialog {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.image-wrapper {
  flex: 1;
  min-width: 0;
}

.image-description {
  width: 250px;
  padding: 20px;
  /* background: #f5f7fa; */
  border-radius: 8px;
  /* box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1); */

  .arrow-icon::after {
    content: '→';
    margin: 0 5px;
    color: #666;
  }
}

.image-description h3 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 18px;
  font-weight: bold;
  line-height: 1.4;
  margin-bottom: 0;
}

.image-description p {
  margin: 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 5px;
}

.image-description ul {
  list-style: none;
  /* 移除默认列表样式 */
  padding: 0;
  /* 移除内边距 */
}

.image-description li {
  margin-bottom: 3px;
  /* 增加列表项间距 */
  font-size: 14px;
  /* 调整列表项字体大小 */
  color: #505050;
  /* 调整列表项颜色 */
}

.video-container {
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.video-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.video-header h2 {
  margin: 0;
  color: #333;
  font-size: 24px;
}

.video-controls {
  display: flex;
  gap: 10px;
}

.main-content {
  flex: 1;
  display: flex;
  gap: 20px;
}

.video-content {
  flex: 1;
  position: relative;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.detection-panel {
  width: 300px;
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  border: 1px solid #e9ecef;
}

.detection-title {
  font-weight: 600;
  margin-bottom: 15px;
  color: #495057;
  text-align: center;
  font-size: 14px;
}

.detection-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 15px;
  padding: 10px;
  border-radius: 6px;
  font-weight: 500;
}

.detection-status.has-pest {
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

.detection-status.no-pest {
  background: #f0fdf4;
  color: #16a34a;
  border: 1px solid #bbf7d0;
}

.detection-images {
  display: flex;
  gap: 15px;
  flex-direction: column;
}

.image-item {
  width: 100%;
}

.image-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
  font-weight: 500;
}

.image-wrapper {
  position: relative;
  /* cursor: pointer; */
  /* border-radius: 6px; */
  overflow: hidden;
  transition: transform 0.2s;
  /* box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); */
}

.detection-image {
  width: 100%;
  height: auto;
  display: block;
  max-height: 150px;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.2s;
  font-size: 12px;
}

.image-wrapper:hover .image-overlay {
  opacity: 1;
}

.image-dialog {
  text-align: center;
}

.full-image {
  width: 100%;
  height: auto;
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
  border-radius: 8px;
  /* box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); */
}

.video-player {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.video-placeholder,
.video-error,
.video-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666;
  text-align: center;
}

.placeholder-icon,
.error-icon,
.loading-icon {
  font-size: 64px;
  margin-bottom: 16px;
  color: #999;
}

.error-icon {
  color: #f56c6c;
}

.loading-icon {
  color: #409eff;
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.video-info {
  margin-top: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
  display: flex;
  gap: 30px;
  flex-wrap: wrap;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  font-weight: 500;
  color: #666;
}

.value {
  color: #333;
  font-family: monospace;
}

/* 全屏样式 */
.video-container:fullscreen {
  background-color: #000;
  padding: 0;
}

.video-container:fullscreen .video-content {
  border-radius: 0;
}

.video-container:fullscreen .video-header,
.video-container:fullscreen .video-info {
  display: none;
}

/* 摄像头控制面板样式 */
.camera-control-panel {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background-color: rgba(0, 0, 0, 0.7);
  border-radius: 8px;
  padding: 10px;
  width: 250px;
  color: white;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
}

.control-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 5px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.control-panel-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.direction-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.direction-row {
  display: flex;
  gap: 5px;
  justify-content: center;
}

/* 基本样式 */
.zoom-controls,
.focus-controls,
.iris-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #f5f7fa;
  border-radius: 4px;
  padding: 8px 15px;
  margin-bottom: 10px;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  /* 按钮样式 */
  .el-button {
    background-color: #e9f5ff;
    color: #409eff;
    border: none;
    border-radius: 50%;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
  }

  /* 图标样式 */
  .el-icon {
    font-size: 16px;
  }
}

.el-button:hover {
  background-color: #409eff;
  color: white;
  transform: scale(1.05);
}

.zoom-controls:hover,
.focus-controls:hover,
.iris-controls:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 文字样式 */
.zoom-controls span,
.focus-controls span,
.iris-controls span {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin: 0 10px;
}

/* 移动端样式 */
@media (max-width: 600px) {

  .zoom-controls,
  .focus-controls,
  .iris-controls {
    padding: 6px 12px;

    .el-button {
      width: 28px;
      height: 28px;
    }
  }

  .zoom-controls span,
  .focus-controls span,
  .iris-controls span {
    font-size: 13px;
    margin: 0 8px;
  }
}

.speed-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: space-between;
}

.speed-controls span {
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .video-header {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }

  .video-controls {
    justify-content: center;
  }

  .video-info {
    flex-direction: column;
    gap: 10px;
  }

  .main-content {
    flex-direction: column;
  }

  .detection-panel {
    width: 100%;
  }

  .detection-images {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .image-item {
    flex: 1;
    min-width: 120px;
  }

  .camera-control-panel {
    width: 200px;
    bottom: 10px;
    right: 10px;
  }
}
</style>