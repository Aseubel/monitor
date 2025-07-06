<template>
  <div class="video-container">
    <div class="video-header">
      <h2>实时监控视频</h2>
      <div class="video-controls">
        <el-button type="primary" @click="startStream" :disabled="isStreaming" :loading="isConnecting">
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
      </div>
    </div>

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

      <video ref="videoElement" v-show="isStreaming && !error" class="video-player" controls autoplay muted playsinline>
        您的浏览器不支持视频播放
      </video>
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
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { VideoPlay, VideoPause, FullScreen, VideoCamera, Warning, Loading } from '@element-plus/icons-vue'
import flvjs from 'flv.js'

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
  }

  function createPlayer(config: PlayerConfig): Player
  function isSupported(): boolean

  const Events: {
    ERROR: string
  }
}

const streamUrl = 'ws://8.138.222.173:10000/proxy/sms/local/live/34020000001320000001_34020000001320000001.flv?expired=20250706145419'

const videoElement = ref<HTMLVideoElement>()
const videoContainer = ref<HTMLDivElement>()
const isStreaming = ref(false)
const isConnecting = ref(false)
const error = ref('')
const playDuration = ref(0)
const flvPlayer = ref<flvjs.Player | null>(null)
const durationTimer = ref<number | null>(null)

const startStream = async () => {
  if (!flvjs.isSupported()) {
    error.value = '当前浏览器不支持FLV播放，请使用Chrome、Firefox等现代浏览器'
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
      url: streamUrl,
      isLive: true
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
        handleStreamError(`播放器错误: ${errorDetail}`)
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

onMounted(() => {
  // 组件挂载时可以自动开始播放
  // startStream()
})

onUnmounted(() => {
  stopStream()
})
</script>

<style scoped>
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
}
</style>