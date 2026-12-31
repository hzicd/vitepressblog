<!-- Ask AI 对话框：流式输出 + Markdown 渲染 + 当前页面上下文 -->
<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import MarkdownIt from 'markdown-it'
import { askaiOpen } from '../askai-store'

// 云函数代理转发（Key 保存在服务端，不会暴露到前端产物）
const CHAT_API_URL = 'https://1362099089-ik17n0nnx2.ap-shanghai.tencentscf.com/chat'
const PAGE_CONTEXT_LIMIT = 6000

const md = new MarkdownIt({ html: false, breaks: true, linkify: true })

const messages = ref([
  {
    role: 'assistant',
    content: '你好！我是华子的 AI 助手 ✨\n\n你可以直接提问，也可以结合当前浏览的页面内容向我提问。',
    greeting: true
  }
])
const input = ref('')
const loading = ref(false)
const error = ref('')

let controller = null
let scrollLocked = false
const scrollEl = ref(null)

// 空的 assistant 消息不渲染：思考中由打字动画占位，避免出现空气泡
const rendered = computed(() =>
  messages.value
    .filter(m => m.role === 'user' || m.content)
    .map(m => ({ ...m, html: md.render(m.content || '') }))
)

// 思考中：请求已发出但还没收到任何正文分片
const thinking = computed(
  () => loading.value && !messages.value[messages.value.length - 1]?.content
)

function close() {
  if (loading.value && controller) controller.abort()
  askaiOpen.value = false
}

function buildSystemPrompt() {
  let ctx = ''
  if (typeof document !== 'undefined') {
    const main = document.querySelector('.VPContent main') || document.querySelector('main')
    if (main) {
      ctx = main.innerText
        .replace(/\n{3,}/g, '\n\n')
        .trim()
        .slice(0, PAGE_CONTEXT_LIMIT)
    }
  }
  let prompt =
    '你是「华子的博客」网站内置的 AI 问答助手，由 DeepSeek 提供支持。' +
    '请用与用户提问一致的语言（通常为中文）简洁、准确地回答问题。'
  if (ctx) {
    prompt +=
      `\n\n用户当前正在浏览页面「${document.title}」，页面内容如下，若问题与博客内容相关请结合它回答：\n` +
      `<page>\n${ctx}\n</page>\n` +
      '若页面内容与问题无关则忽略它。不要向用户提及你读取了页面内容。'
  }
  return prompt
}

async function send() {
  const text = input.value.trim()
  if (!text || loading.value) return

  messages.value.push({ role: 'user', content: text })
  input.value = ''
  error.value = ''
  loading.value = true
  controller = new AbortController()

  // 注意：必须通过 messages.value 的 reactive 代理更新内容，
  // 直接持有原始对象修改不会触发视图更新
  messages.value.push({ role: 'assistant', content: '' })
  const assistantMsg = messages.value[messages.value.length - 1]

  const history = messages.value
    .filter(m => !m.greeting)
    .slice(0, -1) // 刚推入的空 assistant 消息不发送
    .map(m => ({ role: m.role, content: m.content }))

  try {
    const res = await fetch(CHAT_API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'system', content: buildSystemPrompt() }, ...history],
        stream: true,
        max_tokens: 2048,
        temperature: 0.7
      })
    })

    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      throw new Error(`接口请求失败 (${res.status}) ${detail.slice(0, 200)}`)
    }

    // ReadableStream 逐块读取 SSE 流式响应
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })

      const lines = buf.split('\n')
      buf = lines.pop() // 末行可能不完整，留待下个 chunk

      for (const line of lines) {
        const data = line.startsWith('data:') ? line.slice(5).trim() : ''
        if (!data || data === '[DONE]') continue
        try {
          const delta = JSON.parse(data).choices?.[0]?.delta
          // reasoning_content 是模型思考块，不渲染，只取正文 content
          if (delta?.content) assistantMsg.content += delta.content
        } catch { /* 忽略无法解析的分片 */ }
      }
    }
  } catch (e) {
    if (e.name !== 'AbortError') {
      error.value = e.message || '请求出错，请稍后重试'
    }
    // 中止或出错时，未产生正文的空回复直接移除，不留空消息
    if (!assistantMsg.content) messages.value.splice(messages.value.indexOf(assistantMsg), 1)
  } finally {
    loading.value = false
    controller = null
  }
}

function stop() {
  if (controller) controller.abort()
}

function lockScroll() {
  if (scrollLocked || typeof document === 'undefined') return
  // html 上已有 overflow-x: hidden（style.css），body 的 overflow 不会传播给视口，
  // 真正的滚动容器是 html，必须两个都锁住
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
  scrollLocked = true
}

function unlockScroll() {
  if (!scrollLocked || typeof document === 'undefined') return
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  scrollLocked = false
}

function onKeydown(e) {
  // 官网同款快捷键：Ctrl/Cmd + I 打开 Ask AI
  if ((e.ctrlKey || e.metaKey) && (e.key === 'i' || e.key === 'I')) {
    e.preventDefault()
    askaiOpen.value = true
    return
  }
  if (e.key === 'Escape' && askaiOpen.value) close()
}

function scrollToBottom() {
  if (scrollEl.value) scrollEl.value.scrollTop = scrollEl.value.scrollHeight
}

// 流式输出时持续滚动到底部
watch(
  () => messages.value.map(m => m.content).join(),
  () => nextTick(scrollToBottom)
)

watch(askaiOpen, open => {
  if (typeof document === 'undefined') return
  if (open) {
    lockScroll()
    nextTick(() => {
      scrollToBottom()
      const ta = scrollEl.value?.parentElement?.querySelector('textarea')
      if (ta) ta.focus()
    })
  } else {
    unlockScroll()
  }
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  if (controller) controller.abort()
  unlockScroll()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="askai">
      <div v-if="askaiOpen" class="askai-overlay" @click.self="close">
        <div class="askai-dialog" role="dialog" aria-modal="true" aria-label="Ask AI">
          <header class="askai-header">
            <div class="askai-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2l1.9 5.7L19.6 9.6l-5.7 1.9L12 17.2l-1.9-5.7L4.4 9.6l5.7-1.9L12 2zm7 12l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6z"/>
              </svg>
              <span>Ask AI</span>
            </div>
            <span class="askai-powered"></span>
            <button class="askai-close" type="button" aria-label="关闭" @click="close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          <div ref="scrollEl" class="askai-messages">
            <div
              v-for="(m, i) in rendered"
              :key="i"
              class="askai-msg"
              :class="m.role"
            >
              <div v-if="m.role === 'assistant'" class="askai-avatar">AI</div>
              <div class="askai-bubble askai-md" v-html="m.html"></div>
            </div>
            <div v-if="thinking" class="askai-typing">
              <div class="askai-avatar">AI</div>
              <div class="askai-typing-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>

          <div v-if="error" class="askai-error">{{ error }}</div>

          <footer class="askai-footer">
            <textarea
              v-model="input"
              rows="1"
              placeholder="向 AI 提问"
              @keydown.enter.exact.prevent="send"
            ></textarea>
            <button v-if="loading" class="askai-stop" type="button" @click="stop">停止</button>
            <button
              v-else
              class="askai-send"
              type="button"
              :disabled="!input.trim()"
              @click="send"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.askai-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: var(--vp-backdrop-bg, rgba(0, 0, 0, 0.6));
  backdrop-filter: blur(4px);
}

.askai-dialog {
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  height: min(600px, 85vh);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  box-shadow: var(--vp-shadow-4, 0 24px 48px rgba(0, 0, 0, 0.2));
  overflow: hidden;
}

/* 进出场动画 */
.askai-enter-active,
.askai-leave-active {
  transition: opacity 0.2s ease;
}
.askai-enter-active .askai-dialog {
  transition: transform 0.2s ease;
}
.askai-enter-from,
.askai-leave-to {
  opacity: 0;
}
.askai-enter-from .askai-dialog {
  transform: translateY(12px) scale(0.98);
}

.askai-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
  flex-shrink: 0;
}

.askai-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.askai-title svg {
  color: var(--vp-c-brand-1);
}

.askai-powered {
  font-size: 12px;
  color: var(--vp-c-text-3);
  margin-right: auto;
}

.askai-close {
  display: flex;
  padding: 6px;
  color: var(--vp-c-text-2);
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: color 0.2s, background-color 0.2s;
}

.askai-close:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.askai-messages {
  flex: 1;
  overflow-y: auto;
  /* 滚动到边界时不再传导给背后的页面 */
  overscroll-behavior: contain;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.askai-msg {
  display: flex;
  gap: 10px;
  max-width: 92%;
  /* 允许内容收缩，防止长代码/表格把气泡撑出对话框 */
  min-width: 0;
}

.askai-msg.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.askai-avatar {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: var(--vp-c-white, #fff);
  background: linear-gradient(135deg, var(--vp-c-brand-1), var(--vp-c-indigo-3, #8b5cf6));
  border-radius: 50%;
  margin-top: 2px;
}

.askai-bubble {
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
  /* 长链接/无空格长串强制换行，避免撑破布局 */
  overflow-wrap: anywhere;
  min-width: 0;
  max-width: 100%;
}

.askai-msg.assistant .askai-bubble {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border-top-left-radius: 4px;
}

.askai-msg.user .askai-bubble {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white, #fff);
  border-top-right-radius: 4px;
}

/* 打字中动画 */
.askai-typing {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  align-self: flex-start;
}

.askai-typing-dots {
  display: flex;
  gap: 4px;
  padding: 12px 14px;
  background: var(--vp-c-bg-soft);
  border-radius: 12px;
  border-top-left-radius: 4px;
}

.askai-typing-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--vp-c-text-3);
  animation: askai-blink 1.2s infinite ease-in-out;
}

.askai-typing-dots span:nth-child(2) { animation-delay: 0.2s; }
.askai-typing-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes askai-blink {
  0%, 80%, 100% { opacity: 0.3; transform: translateY(0); }
  40% { opacity: 1; transform: translateY(-3px); }
}

.askai-error {
  margin: 0 16px 8px;
  padding: 8px 12px;
  font-size: 13px;
  color: var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft, rgba(244, 63, 94, 0.1));
  border-radius: 8px;
  flex-shrink: 0;
}

.askai-footer {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--vp-c-divider);
  flex-shrink: 0;
}

.askai-footer textarea {
  flex: 1;
  max-height: 120px;
  padding: 8px 12px;
  font-size: 14px;
  font-family: inherit;
  line-height: 1.6;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  resize: none;
  outline: none;
  transition: border-color 0.2s;
}

.askai-footer textarea:focus {
  border-color: var(--vp-c-brand-1);
}

.askai-footer textarea::placeholder {
  color: var(--vp-c-text-3);
}

.askai-send,
.askai-stop {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s, background-color 0.2s;
}

.askai-send {
  color: #fff;
  background: var(--vp-c-brand-1);
}

.askai-send:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.askai-send:not(:disabled):hover {
  background: var(--vp-c-brand-2);
}

.askai-stop {
  width: auto;
  padding: 0 14px;
  font-size: 13px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}

.askai-stop:hover {
  color: var(--vp-c-danger-1);
  border-color: var(--vp-c-danger-1);
}

/* Markdown 渲染样式 */
.askai-md :deep(p) {
  margin: 0 0 8px;
}

.askai-md :deep(p:last-child) {
  margin-bottom: 0;
}

.askai-md :deep(ul),
.askai-md :deep(ol) {
  margin: 0 0 8px;
  padding-left: 20px;
}

.askai-md :deep(li) {
  margin: 4px 0;
}

.askai-md :deep(h1),
.askai-md :deep(h2),
.askai-md :deep(h3),
.askai-md :deep(h4) {
  margin: 12px 0 8px;
  font-size: 15px;
  font-weight: 600;
  border: none;
  padding: 0;
}

.askai-md :deep(a) {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}

.askai-md :deep(img) {
  max-width: 100%;
}

.askai-md :deep(code) {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  background: var(--vp-c-bg-alt);
  padding: 2px 6px;
  border-radius: 4px;
}

.askai-md :deep(pre) {
  margin: 8px 0;
  padding: 12px;
  background: var(--vp-c-bg-alt);
  border-radius: 8px;
  overflow-x: auto;
  /* 限制在气泡宽度内，超出横向滚动 */
  max-width: 100%;
}

.askai-md :deep(pre code) {
  padding: 0;
  background: none;
  font-size: 13px;
  line-height: 1.6;
}

.askai-md :deep(blockquote) {
  margin: 8px 0;
  padding: 4px 12px;
  color: var(--vp-c-text-2);
  border-left: 3px solid var(--vp-c-divider);
}

.askai-md :deep(table) {
  margin: 8px 0;
  border-collapse: collapse;
  font-size: 13px;
  /* 宽表格改为块级 + 横向滚动，不再撑破气泡 */
  display: block;
  max-width: 100%;
  overflow-x: auto;
}

.askai-md :deep(th),
.askai-md :deep(td) {
  border: 1px solid var(--vp-c-divider);
  padding: 6px 10px;
}

/* 移动端适配 */
@media (max-width: 640px) {
  .askai-overlay {
    padding: 0;
  }

  .askai-dialog {
    width: 100%;
    height: 100%;
    border-radius: 0;
    border: none;
  }
}
</style>
