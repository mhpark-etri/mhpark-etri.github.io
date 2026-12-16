<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue'

  defineProps<{ revision: number }>()
  const source = `${import.meta.env.BASE_URL}llmtd/llmtd_board.html`
  const frame = ref<HTMLIFrameElement | null>(null)
  const height = ref(1100)
  let detach: (() => void) | undefined
  let pendingFrame: number | undefined

  function resizeFrame() {
    detach?.()
    if (pendingFrame !== undefined) cancelAnimationFrame(pendingFrame)
    const document = frame.value?.contentDocument
    const body = document?.body
    if (!document || !body) return
    const resize = () => {
      const style = frame.value?.contentWindow?.getComputedStyle(body)
      height.value = Math.max(
        400,
        Math.ceil(
          body.getBoundingClientRect().height +
            (parseFloat(style?.marginTop ?? '0') || 0) +
            (parseFloat(style?.marginBottom ?? '0') || 0),
        ),
      )
    }
    resize()
    const scheduleResize = () => {
      if (pendingFrame !== undefined) cancelAnimationFrame(pendingFrame)
      pendingFrame = requestAnimationFrame(() => {
        pendingFrame = undefined
        resize()
      })
    }
    // The supplied static page changes layout through CSS radio tabs and viewport size.
    document.addEventListener('change', scheduleResize)
    window.addEventListener('resize', scheduleResize)
    detach = () => {
      document.removeEventListener('change', scheduleResize)
      window.removeEventListener('resize', scheduleResize)
    }
  }

  onBeforeUnmount(() => {
    detach?.()
    if (pendingFrame !== undefined) cancelAnimationFrame(pendingFrame)
  })
</script>

<template>
  <section
    id="allocation-panel"
    class="allocation-board"
    role="tabpanel"
    aria-label="작업 분할 순위표"
  >
    <iframe
      ref="frame"
      :src="`${source}?v=${revision}`"
      title="작업 분할 트랙 O·D 순위표"
      sandbox="allow-same-origin"
      :style="{ height: `${height}px` }"
      @load="resizeFrame"
    />
  </section>
</template>

<style scoped>
  .allocation-board {
    min-width: 0;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 14px;
  }
  iframe {
    display: block;
    width: 100%;
    border: 0;
  }
</style>
