<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'

const props = defineProps({
  // 外部 API 模式
  server: { type: String, default: '' },   // tencent / netease / kugou
  id: { type: String, default: '' },        // 歌单ID
  type: { type: String, default: 'playlist' }, // playlist / album / song
  // 本地模式
  songs: { type: Array, default: () => [] },
})

const API_BASE = 'https://music.zhheo.com/meting-api/'

// 网易云直接音频 URL（绕过损坏的 meting 音频代理）
function buildAudioUrl(server, songId) {
  if (server === 'netease') {
    return `https://music.163.com/song/media/outer/url?id=${songId}.mp3`
  }
  return null
}

// 从 meting proxy URL 中提取歌曲 ID
function extractSongId(url) {
  const match = url?.match(/[?&]id=(\d+)/)
  return match ? match[1] : null
}

// ========== 数据状态 ==========
const remoteSongs = ref([])       // 从 API 获取的歌曲
const loading = ref(false)        // 加载状态
const lrcCache = ref({})          // 歌词缓存

const songList = computed(() => {
  if (props.server && props.id) return remoteSongs.value
  return props.songs
})

// ========== 播放状态 ==========
const currentIndex = ref(0)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const audioRef = ref(null)
const lrcContainer = ref(null)
const activeLrcIndex = ref(0)

// 进度条拖拽状态
const isDragging = ref(false)
const draggingTime = ref(0)
const barWrapRef = ref(null)

const currentSong = computed(() => songList.value[currentIndex.value] || { name: '', artist: '', cover: '', lrc: [] })

// 歌词数据
const lyrics = computed(() => {
  const song = currentSong.value
  if (!song) return []
  if (Array.isArray(song.lrc)) return song.lrc
  return []
})

const volume = ref(0.8)
const playMode = ref('sequential') // sequential | single | random
const showVolumeSlider = ref(false)
const listVisible = ref(false)  // 移动端歌单开关

const hasAudio = computed(() => !!currentSong.value.audio)

function togglePlayMode() {
  if (playMode.value === 'sequential') playMode.value = 'single'
  else if (playMode.value === 'single') playMode.value = 'random'
  else playMode.value = 'sequential'
}

const playModeTitle = computed(() => {
  if (playMode.value === 'sequential') return '顺序播放'
  if (playMode.value === 'single') return '单曲循环'
  return '随机播放'
})

function setVolume(e) {
  const rect = e.target.closest('.aplayer-volume-bar-wrap').getBoundingClientRect()
  const h = rect.height
  const y = e.clientY - rect.top
  volume.value = Math.min(1, Math.max(0, 1 - y / h))
  if (audioRef.value) {
    audioRef.value.volume = volume.value
  }
}

// 滚轮调音量：上滚 +5%，下滚 -5%
const VOLUME_STEP = 0.05
function onVolumeWheel(e) {
  const delta = e.deltaY < 0 ? VOLUME_STEP : -VOLUME_STEP
  volume.value = Math.min(1, Math.max(0, volume.value + delta))
}

watch(volume, (v) => {
  if (audioRef.value) audioRef.value.volume = v
})

const progress = computed(() => {
  if (!duration.value) return 0
  const t = isDragging.value ? draggingTime.value : currentTime.value
  return (t / duration.value) * 100
})

// ========== LRC 解析 ==========
function parseLrc(lrcText) {
  const lines = []
  const regex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\](.*)/
  const textLines = lrcText.split('\n')
  for (const line of textLines) {
    const match = line.match(regex)
    if (match) {
      const min = parseInt(match[1])
      const sec = parseInt(match[2])
      const ms = match[3] ? parseInt(match[3].padEnd(3, '0')) / 1000 : 0
      const text = match[4].trim()
      if (text) lines.push([min * 60 + sec + ms, text])
    }
  }
  return lines
}

// ========== API 请求 ==========
async function fetchPlaylist() {
  if (!props.server || !props.id) return
  loading.value = true
  try {
    const url = `${API_BASE}?server=${props.server}&type=${props.type}&id=${props.id}&r=${Math.random()}`
    const res = await fetch(url)
    const data = await res.json()
    if (!Array.isArray(data) || data.length === 0) {
      console.warn('API 返回空数据，使用本地歌单')
      loading.value = false
      return
    }

    // 转换为组件格式
    remoteSongs.value = data.map(s => {
      const songId = extractSongId(s.url)
      return {
        name: s.name || s.title || '未知歌曲',
        artist: s.artist || s.author || '未知歌手',
        cover: s.pic || s.cover || '',
        audio: buildAudioUrl(props.server, songId) || s.url || '',
        lrc: []
      }
    })

    // 预加载所有歌词
    const lrcResults = await Promise.allSettled(data.map(async (s, i) => {
      const lrcUrl = s.lrc || s.lyric || ''
      if (!lrcUrl) return [[0, `${s.name} - ${s.artist}`]]
      const cacheKey = lrcUrl
      if (lrcCache.value[cacheKey]) return lrcCache.value[cacheKey]
      const lrcRes = await fetch(lrcUrl)
      const lrcText = await lrcRes.text()
      const parsed = parseLrc(lrcText)
      lrcCache.value[cacheKey] = parsed
      return parsed
    }))
    lrcResults.forEach((r, i) => {
      remoteSongs.value[i].lrc = r.status === 'fulfilled' ? r.value : [[0, `${data[i].name} - ${data[i].artist}`]]
    })
  } catch (e) {
    console.warn('API 请求失败:', e.message)
  } finally {
    loading.value = false
  }
}

// ========== 工具函数 ==========
function formatTime(s) {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

// ========== 播放控制 ==========
function playIndex(index) {
  currentIndex.value = index
  isPlaying.value = true
  nextTick(() => {
    if (audioRef.value && hasAudio.value) {
      audioRef.value.play().catch(() => {})
    }
  })
}

function togglePlay() {
  if (!audioRef.value || !hasAudio.value) {
    isPlaying.value = !isPlaying.value
    return
  }
  if (isPlaying.value) {
    audioRef.value.pause()
  } else {
    audioRef.value.play().catch(() => {})
  }
}

function getNextIndex() {
  const len = songList.value.length
  if (len === 0) return 0
  if (playMode.value === 'single') return currentIndex.value
  if (playMode.value === 'random') return Math.floor(Math.random() * len)
  return currentIndex.value === len - 1 ? 0 : currentIndex.value + 1
}

function getPrevIndex() {
  const len = songList.value.length
  if (len === 0) return 0
  if (playMode.value === 'single') return currentIndex.value
  if (playMode.value === 'random') return Math.floor(Math.random() * len)
  return currentIndex.value === 0 ? len - 1 : currentIndex.value - 1
}

function skipBack() {
  playIndex(getPrevIndex())
}

function skipForward() {
  playIndex(getNextIndex())
}

// ========== 进度条拖拽（Pointer Events 统一鼠标/触摸） ==========
function computeSeekTime(clientX) {
  const el = barWrapRef.value
  if (!el) return 0
  const rect = el.getBoundingClientRect()
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  return ratio * (duration.value || 0)
}

function onBarPointerDown(e) {
  if (!duration.value || !isFinite(duration.value)) return  // metadata 未就绪
  e.preventDefault()
  isDragging.value = true
  draggingTime.value = computeSeekTime(e.clientX)
  // 捕获指针：即使拖出控件也不中断
  barWrapRef.value?.setPointerCapture?.(e.pointerId)
}

function onBarPointerMove(e) {
  if (!isDragging.value) return
  draggingTime.value = computeSeekTime(e.clientX)
}

function onBarPointerUp(e) {
  if (!isDragging.value) return
  isDragging.value = false
  barWrapRef.value?.releasePointerCapture?.(e.pointerId)
  const t = computeSeekTime(e.clientX)
  if (audioRef.value && hasAudio.value) {
    audioRef.value.currentTime = t
  }
  currentTime.value = t
}

function onTimeUpdate() {
  if (!audioRef.value) return
  if (isDragging.value) return  // 拖拽中不覆盖 UI，避免回弹
  currentTime.value = audioRef.value.currentTime
  updateActiveLrc()
}

function onLoadedMeta() {
  if (!audioRef.value) return
  duration.value = audioRef.value.duration
  audioRef.value.volume = volume.value
}

function onEnded() {
  skipForward()
}

function clickLrc(e) {
  const p = e.target.closest('p')
  if (!p) return
  const i = Array.from(p.parentElement.children).indexOf(p)
  if (i >= 0 && lyrics.value[i]) {
    const time = lyrics.value[i][0]
    if (audioRef.value && hasAudio.value) {
      audioRef.value.currentTime = time
    }
    currentTime.value = time
    if (!isPlaying.value) togglePlay()
  }
}

// ========== 歌词滚动 ==========
function updateActiveLrc() {
  const ct = currentTime.value
  const lrc = lyrics.value
  let idx = -1
  for (let i = 0; i < lrc.length; i++) {
    if (lrc[i][0] <= ct) idx = i
  }
  if (idx !== activeLrcIndex.value) {
    activeLrcIndex.value = Math.max(idx, 0)
    scrollLrc()
  }
}

function scrollLrc() {
  nextTick(() => {
    if (!lrcContainer.value) return
    const current = lrcContainer.value.querySelector('.aplayer-lrc-current')
    if (!current) return
    const containerH = lrcContainer.value.clientHeight
    const targetTop = current.offsetTop - containerH * 0.3
    lrcContainer.value.scrollTo({ top: targetTop, behavior: 'smooth' })
  })
}

// ========== 生命周期 ==========
watch(currentIndex, () => {
  activeLrcIndex.value = 0
  currentTime.value = 0
  duration.value = 0
  if (lrcContainer.value) lrcContainer.value.scrollTop = 0
})

// ========== 键盘控制 ==========
function onKeydown(e) {
  // 输入框聚焦时不劫持（例如导航栏搜索框）
  const t = e.target
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
  if (e.repeat) return  // 长按不连续触发

  if (e.code === 'Space') {
    e.preventDefault()  // 阻止页面滚动 + 阻止聚焦按钮的原生重复 click
    togglePlay()
  } else if (e.code === 'ArrowLeft') {
    e.preventDefault()
    skipBack()
  } else if (e.code === 'ArrowRight') {
    e.preventDefault()
    skipForward()
  }
}

onMounted(async () => {
  document.body.classList.add('music-page')
  window.addEventListener('keydown', onKeydown)
  await fetchPlaylist()
})

onUnmounted(() => {
  document.body.classList.remove('music-page')
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="heoMusic-page" id="heoMusic-page">
    <!-- 模糊背景 -->
    <div class="music-bg" :style="{ backgroundImage: `url(${currentSong.cover})` }"></div>

    <!-- 加载中 -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>加载歌单中...</p>
    </div>

    <div v-show="!loading" class="aplayer" :class="{ aplayer_playing: isPlaying }">
      <!-- 移动端歌单遮罩 -->
      <div class="aplayer-list-mask" :class="{ show: listVisible }" @click="listVisible = false"></div>

      <!-- 左侧：封面 + 歌单（桌面） -->
      <div class="aplayer-left">
        <div class="aplayer-pic" :style="{ backgroundImage: `url(${currentSong.cover})` }"></div>

        <div class="aplayer-list" :class="{ 'aplayer-list-hide': !listVisible }">
          <ol>
            <li
              v-for="(song, index) in songList"
              :key="index"
              :class="{ 'aplayer-list-light': index === currentIndex }"
              @click="playIndex(index); listVisible = false"
            >
              <span class="aplayer-list-index">{{ index + 1 }}</span>
              <span class="aplayer-list-title">{{ song.name }}</span>
              <span class="aplayer-list-author">{{ song.artist }}</span>
            </li>
          </ol>
        </div>
      </div>

      <!-- 右侧：歌词 -->
      <div class="aplayer-body">
        <div class="aplayer-info">
          <!-- 歌曲信息：桌面隐藏，移动端显示在底部 -->
          <div class="aplayer-music">
            <span class="aplayer-title">{{ currentSong.name }}</span>
            <span class="aplayer-author">&nbsp;-&nbsp;{{ currentSong.artist }}</span>
          </div>

          <div ref="lrcContainer" class="aplayer-lrc" @click="clickLrc">
            <div class="aplayer-lrc-contents">
              <p
                v-for="(line, index) in lyrics"
                :key="index"
                :class="{ 'aplayer-lrc-current': index === activeLrcIndex }"
              >{{ line[1] }}</p>
            </div>
          </div>

          <!-- 底部控制栏 -->
          <div class="aplayer-controller">
            <div class="aplayer-time aplayer-time-left">
              <button class="aplayer-icon aplayer-icon-back" @click.stop="skipBack" title="上一首">
                <svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
              </button>
              <button class="aplayer-icon aplayer-icon-play" @click.stop="togglePlay" title="播放/暂停">
                <svg v-if="!isPlaying" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                <svg v-else viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              </button>
              <button class="aplayer-icon aplayer-icon-forward" @click.stop="skipForward" title="下一首">
                <svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
              </button>
              <!-- 移动端歌单菜单按钮 -->
              <button class="aplayer-icon aplayer-icon-menu" @click.stop="listVisible = !listVisible" title="歌单">
                <svg viewBox="0 0 24 24"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
              </button>
              <!-- 移动端播放模式 -->
              <button class="aplayer-icon aplayer-icon-mmode" @click.stop="togglePlayMode" :title="playModeTitle">
                <svg v-if="playMode === 'sequential'" viewBox="0 0 24 24"><path d="M2 5.5L5 8l-3 3v-1.5h16v-3H2zM22 18.5L19 16l3-3v1.5H6v3h16z"/></svg>
                <svg v-else-if="playMode === 'single'" viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/></svg>
                <svg v-else viewBox="0 0 24 24"><path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>
              </button>
              <!-- 移动端音量 -->
              <button class="aplayer-icon aplayer-icon-mvolume" @click.stop="volume = volume > 0 ? 0 : 0.8" @wheel.prevent="onVolumeWheel" :title="`音量 ${Math.round(volume * 100)}%`">
                <svg v-if="volume > 0" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                <svg v-else viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
              </button>
            </div>
            <div
              ref="barWrapRef"
              class="aplayer-bar-wrap"
              :class="{ dragging: isDragging }"
              @pointerdown="onBarPointerDown"
              @pointermove="onBarPointerMove"
              @pointerup="onBarPointerUp"
              @pointercancel="onBarPointerUp"
            >
              <div class="aplayer-bar">
                <div class="aplayer-loaded"></div>
                <div class="aplayer-played" :style="{ width: `${progress}%` }">
                  <span class="aplayer-thumb"></span>
                </div>
              </div>
            </div>
            <div class="aplayer-time aplayer-time-right">
              <span class="aplayer-time-inner">
                <span class="aplayer-ptime">{{ formatTime(isDragging ? draggingTime : currentTime) }}</span>
                &nbsp;/&nbsp;
                <span class="aplayer-dtime">{{ formatTime(duration) }}</span>
              </span>
              <button class="aplayer-icon aplayer-icon-mode" @click.stop="togglePlayMode" :title="playModeTitle">
                <svg v-if="playMode === 'sequential'" viewBox="0 0 24 24"><path d="M2 5.5L5 8l-3 3v-1.5h16v-3H2zM22 18.5L19 16l3-3v1.5H6v3h16z"/></svg>
                <svg v-else-if="playMode === 'single'" viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/></svg>
                <svg v-else viewBox="0 0 24 24"><path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>
              </button>
              <div class="aplayer-volume-wrap" @mouseenter="showVolumeSlider = true" @mouseleave="showVolumeSlider = false" @wheel.prevent="onVolumeWheel">
                <button class="aplayer-icon aplayer-icon-volume" :title="`音量 ${Math.round(volume * 100)}%`">
                  <svg v-if="volume > 0" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                  <svg v-else viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
                </button>
                <div v-show="showVolumeSlider" class="aplayer-volume-bar-wrap" @click="setVolume">
                  <div class="aplayer-volume-bar">
                    <div class="aplayer-volume" :style="{ height: `${volume * 100}%` }"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <audio
      v-if="hasAudio"
      ref="audioRef"
      :src="currentSong.audio"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoadedMeta"
      @ended="onEnded"
      @play="isPlaying = true"
      @pause="isPlaying = false"
    ></audio>
  </div>
</template>

<style scoped>
/* ========== 背景 ========== */
.heoMusic-page {
  position: fixed;
  inset: 0;
  z-index: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.music-bg {
  position: fixed;
  z-index: -2;
  width: 200%;
  height: 200%;
  top: -50%;
  left: -50%;
  background-position: center;
  background-size: 40%;
  transition: background-image 0.6s;
}
.music-bg::before {
  content: '';
  position: fixed;
  z-index: -1;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(200px);
  -webkit-backdrop-filter: blur(200px);
}

/* ========== 加载状态 ========== */
.loading-overlay {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #fff;
  font-size: 1rem;
}

.loading-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid rgba(255, 255, 255, 0.2);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ========== 播放器主体 ========== */
.aplayer {
  display: flex;
  flex-direction: row;
  gap: 40px;
  height: calc(100vh - 170px);
  max-width: calc(1200px - 160px);
  width: calc(100vw - 80px);
  align-items: stretch;
}

/* ========== 左侧 ========== */
.aplayer-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  width: 40%;
  height: 100%;
  max-width: 332px;
}

.aplayer-pic {
  width: 300px;
  height: 300px;
  border-radius: 12px;
  background-size: cover;
  background-position: center;
  transform: scale(0.9);
  transition: transform 0.5s cubic-bezier(0.56, 0.17, 0.22, 0.76);
  flex-shrink: 0;
}

.aplayer_playing .aplayer-pic {
  transform: scale(1);
}

/* 歌单 */
.aplayer-list {
  width: 100%;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-radius: 8px;
}

.aplayer-list ol {
  list-style: none;
  margin: 0;
  padding: 0;
  padding-right: 4px;
  overflow-y: auto;
  height: 100%;
}

.aplayer-list ol::-webkit-scrollbar {
  width: 5px;
}
.aplayer-list ol::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background-color: rgba(255, 255, 255, 0.1);
}

.aplayer-list ol li {
  position: relative;
  height: 32px;
  line-height: 32px;
  padding: 0 12px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  overflow: hidden;
  margin: 1px 0;
  border-radius: 6px;
  display: flex;
  align-items: center;
  color: #fff;
  opacity: 0.6;
}

.aplayer-list ol li:hover {
  background: rgba(0, 0, 0, 0.2);
}

.aplayer-list ol li.aplayer-list-light {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 6px;
  height: 60px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  opacity: 1;
  padding: 0 16px;
}

.aplayer-list ol li.aplayer-list-light .aplayer-list-index {
  display: none;
}

.aplayer-list ol li.aplayer-list-light .aplayer-list-title {
  font-size: 20px;
  line-height: 20px;
  margin-top: 0;
  font-weight: bold;
}

.aplayer-list ol li.aplayer-list-light .aplayer-list-author {
  max-width: 100%;
  overflow: visible;
  text-overflow: clip;
}

.aplayer-list-index {
  color: #fff;
  opacity: 0.6;
  margin-right: 8px;
  flex-shrink: 0;
  width: auto;
  min-width: 28px;
  padding: 0 4px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
}

.aplayer-list-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.aplayer-list-author {
  opacity: 0.6;
  max-width: 40%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #fff;
  margin-left: auto;
}

/* ========== 右侧歌词 ========== */
.aplayer-body {
  width: 70%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.aplayer-info {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.aplayer-music {
  text-align: center;
  margin: 15px;
  display: none;
}

.aplayer-lrc {
  flex: 1;
  overflow-y: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  mask-image: linear-gradient(to bottom, #0000, #000 10%, #000 90%, #0000);
  -webkit-mask-image: linear-gradient(to bottom, #0000, #000 10%, #000 90%, #0000);
}

.aplayer-lrc::-webkit-scrollbar {
  display: none;
}

.aplayer-lrc-contents {
  padding: 200px 20px 600px 20px;
  width: 90%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.aplayer-lrc-contents p {
  font-size: 36px;
  line-height: 1.38;
  margin: 0;
  padding: 8px;
  border-radius: 8px;
  color: #fff;
  font-weight: bold;
  text-align: left;
  filter: blur(2px);
  opacity: 0.3;
  transition: all 0.9s cubic-bezier(0.56, 0.17, 0.22, 0.76);
  user-select: none;
  text-shadow: 0px 2px 0px #ffffff00;
  cursor: pointer;
  word-wrap: break-word;
  word-break: break-all;
}

.aplayer-lrc-contents p:hover {
  background: #ffffff47;
}

.aplayer-lrc-contents p.aplayer-lrc-current {
  filter: blur(0px);
  opacity: 1;
  transition: all 0.3s cubic-bezier(0.56, 0.17, 0.22, 0.76),
              text-shadow 8s 4s ease-in,
              height 0.3s ease,
              max-height 0.3s ease,
              opacity 0.3s ease;
  text-shadow: 0px 2px 16px #ffffff94;
}

.aplayer-lrc-contents p.aplayer-lrc-current:hover {
  background: #ffffff1b;
}

@media (hover: hover) {
  .aplayer-lrc:hover p {
    filter: blur(0px);
  }
}

/* ========== 底部控制栏 ========== */
.aplayer-controller {
  position: fixed;
  bottom: 50px;
  left: 0;
  right: 0;
  max-width: calc(1200px - 160px);
  width: calc(100vw - 80px);
  margin: auto;
  display: flex;
  align-items: center;
  gap: 16px;
}

.aplayer-bar-wrap {
  flex: 1;
  cursor: pointer;
  padding: 8px 0;
  margin: 0;
  touch-action: none; /* 拖拽时禁用浏览器默认滚动手势，避免冲突 */
}

.aplayer-bar-wrap.dragging {
  cursor: grabbing;
}

.aplayer-bar {
  position: relative;
  height: 8px;
  width: 100%;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 8px;
}

.aplayer-loaded {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.2);
  height: 8px;
  border-radius: 8px;
}

.aplayer-played {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  height: 8px;
  border-radius: 8px;
  background: #fff;
  transition: width 0.1s linear;
}

.aplayer-thumb {
  position: absolute;
  top: 50%;
  right: 0;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transform: translate(50%, -50%);
  cursor: pointer;
  box-shadow: 0 0 8px rgba(0,0,0,0.3);
}

/* 按钮区 */
.aplayer-time-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.aplayer-time-right {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  color: #fff;
  font-size: 11px;
}

.aplayer-time-inner {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  margin-right: 8px;
}

.aplayer-icon {
  width: 26px;
  height: 26px;
  border: none;
  background: transparent;
  cursor: pointer;
  opacity: 0.8;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.aplayer-icon svg {
  width: 100%;
  height: 100%;
}

.aplayer-icon path {
  fill: #fff;
  opacity: 0.8;
}

.aplayer-icon:hover {
  opacity: 1;
}
.aplayer-icon:hover path {
  opacity: 1;
}

.aplayer-icon-play {
  width: 32px;
  height: 32px;
}

/* 播放模式图标 */
.aplayer-icon-mode {
  width: 22px;
  height: 22px;
  opacity: 0.6;
}
.aplayer-icon-mode:hover {
  opacity: 1;
}

/* 音量控件 */
.aplayer-volume-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.aplayer-icon-volume {
  width: 22px;
  height: 22px;
  opacity: 0.6;
}
.aplayer-icon-volume:hover {
  opacity: 1;
}

.aplayer-volume-bar-wrap {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: 30px;
  height: 120px;
  padding: 8px 0;
  cursor: pointer;
  z-index: 10;
}

.aplayer-volume-bar {
  position: relative;
  width: 6px;
  height: 100%;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  overflow: hidden;
}

.aplayer-volume {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background: #fff;
  border-radius: 3px;
  transition: height 0.1s ease;
}

/* 移动端专用按钮（桌面隐藏） */
.aplayer-icon-menu,
.aplayer-icon-mmode,
.aplayer-icon-mvolume {
  display: none;
}

/* 移动端歌单遮罩 */
.aplayer-list-mask {
  display: none;
}

/* ========== 移动端 ========== */
@media screen and (max-width: 768px) {
  .aplayer {
    flex-direction: column !important;
    height: 100vh !important;
    width: 100vw !important;
    max-width: 100vw !important;
    gap: 0 !important;
  }

  .aplayer-pic { display: none; }

  .aplayer-left {
    position: static;
    width: 0;
    max-width: 0;
    height: 0;
  }

  .aplayer-list {
    position: fixed;
    z-index: 1003;
    width: 100vw;
    top: var(--vp-nav-height, 56px);
    left: 0;
    background: #1a1a1a;
    border-radius: 0 0 16px 16px;
    padding: 15px 0;
    max-width: 100vw;
    height: calc(100vh - var(--vp-nav-height, 56px) - 200px);
    transition: top 0.3s ease;
  }

  .aplayer-list.aplayer-list-hide {
    top: calc(var(--vp-nav-height, 56px) - 100vh);
  }

  .aplayer-list ol { padding: 0 16px; }

  .aplayer-list ol li span { color: #ccc; }

  .aplayer-list ol li.aplayer-list-light {
    background: #33a673;
    padding: 5px 20px;
    border-radius: 10px;
    height: 52px;
    justify-content: center;
  }

  .aplayer-list ol li.aplayer-list-light .aplayer-list-title {
    margin-top: 4px;
    max-width: 100%;
    display: block;
    overflow: visible;
    white-space: nowrap;
  }

  .aplayer-list ol li.aplayer-list-light span { color: #fff; }

  .aplayer-list-title {
    max-width: 55%;
    width: auto;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    overflow: hidden;
    -webkit-box-orient: vertical;
  }

  .aplayer-list-author {
    right: 10px;
    width: auto;
    max-width: 35%;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    overflow: hidden;
    -webkit-box-orient: vertical;
    margin-left: auto;
  }

  .aplayer-list ol li.aplayer-list-light .aplayer-list-author { margin-left: 0; max-width: 100%; overflow: visible; -webkit-line-clamp: unset; display: block; }

  .aplayer-list-mask {
    display: block;
    position: fixed;
    z-index: 1002;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
  }

  .aplayer-list-mask.show {
    opacity: 1;
    pointer-events: auto;
  }

  .aplayer-body {
    width: 100%;
    height: calc(100vh - 180px);
    position: fixed;
    margin: auto;
    left: 0;
    right: 0;
    top: 0;
    overflow: hidden;
  }

  .aplayer-lrc {
    height: calc(100vh - 180px);
    min-height: 100%;
    mask-image: linear-gradient(to bottom, #000, #000, #000, #000, #0000, #0000) !important;
    -webkit-mask-image: linear-gradient(to bottom, #000, #000, #000, #000, #0000, #0000) !important;
  }

  .aplayer-lrc-contents {
    padding: 80px 20px 480px 20px;
    width: calc(100% - 40px);
  }

  .aplayer-lrc-contents p { font-size: 28px; }

  .aplayer-music {
    display: flex !important;
    position: fixed;
    bottom: 140px;
    left: 0;
    margin: 0 !important;
    margin-left: 20px !important;
    height: 21px;
    max-width: calc(100vw - 110px);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0.6;
    align-items: center;
    line-height: 1;
    z-index: 10;
  }

  .aplayer-music .aplayer-title,
  .aplayer-music .aplayer-author {
    font-size: 16px !important;
    font-weight: normal !important;
    margin: 0;
    line-height: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: calc(100vw - 176px);
    color: #fff;
  }

  .aplayer-music .aplayer-author { margin-left: 4px; }

  .aplayer-controller {
    width: calc(100% - 32px);
    max-width: 100vw;
    bottom: 20px;
    left: 16px;
    right: 16px;
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }

  /* 时间在进度条上方居中 */
  .aplayer-time-right {
    display: flex;
    justify-content: center;
    color: #fff;
    font-size: 11px;
    opacity: 0.6;
    padding: 0;
    width: 100%;
  }

  .aplayer-time-inner { margin: 0; }

  .aplayer-bar-wrap {
    width: 100%;
    margin: 0;
    padding: 4px 0;
  }

  .aplayer-bar { height: 4px; }
  .aplayer-played { height: 4px; }
  .aplayer-loaded { height: 4px; }

  /* 按钮行 */
  .aplayer-time-left {
    display: flex;
    align-items: center;
    gap: 32px;
    justify-content: center;
    position: relative;
    width: 100%;
  }

  .aplayer-icon-menu {
    display: flex !important;
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 24px;
    height: 24px;
    opacity: 0.6;
  }

  .aplayer-icon-mmode {
    display: flex !important;
    position: absolute;
    right: 32px;
    top: 50%;
    transform: translateY(-50%);
    width: 22px;
    height: 22px;
    opacity: 0.6;
  }

  .aplayer-icon-mvolume {
    display: flex !important;
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 22px;
    height: 22px;
    opacity: 0.6;
  }

  .aplayer-icon-back,
  .aplayer-icon-forward {
    width: 28px;
    height: 28px;
  }

  .aplayer-icon-play {
    width: 52px;
    height: 52px;
  }

  /* 桌面端的音量和模式在移动端隐藏 */
  .aplayer-time-right .aplayer-volume-wrap,
  .aplayer-time-right .aplayer-icon-mode { display: none; }
}
</style>

<!-- 全局样式 -->
<style>
body.music-page {
  background: rgb(13, 13, 13);
  overflow: hidden;
}

body.music-page #app {
  overflow: hidden;
  height: 100vh;
}

body.music-page .Layout {
  overflow: hidden;
}

body.music-page .VPContent,
body.music-page .VPDoc {
  background: transparent !important;
  padding: 0 !important;
  overflow: hidden !important;
}

body.music-page .VPDoc .container {
  max-width: none !important;
  padding: 0 !important;
  min-height: 0 !important;
}

body.music-page .VPDoc .content {
  padding: 0 !important;
  max-width: none !important;
  min-height: 0 !important;
}

body.music-page .VPNavBar {
  background-color: transparent !important;
  backdrop-filter: none !important;
  border-bottom: none !important;
}

body.music-page .VPNavBar .content-body {
  background-color: transparent !important;
}

body.music-page .VPLocalNav {
  background-color: transparent !important;
}

body.music-page .VPFooter {
  display: none;
}
</style>
