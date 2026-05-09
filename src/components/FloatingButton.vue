<template>
  <div
    class="floating-btn"
    :class="{ 'disabled': disabled }"
    :style="{ left: position.x + 'px', top: position.y + 'px' }"
    @mousedown="startDrag"
    @click="!disabled ? handleClick : null"
  >
    <span class="plus">+</span>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['open-editor'])

const position = ref({ x: 50, y: 50 })
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const hasMoved = ref(false)

onMounted(() => {
  const saved = localStorage.getItem('floatingBtnPosition')
  if (saved) {
    position.value = JSON.parse(saved)
  }
})

const startDrag = (e) => {
  isDragging.value = true
  hasMoved.value = false
  // 保存鼠标相对于按钮的偏移量
  dragStart.value = {
    x: e.clientX - position.value.x,
    y: e.clientY - position.value.y
  }
  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
}

const onDrag = (e) => {
  if (!isDragging.value) return
  // 检查鼠标移动距离
  if (Math.abs(e.clientX - (position.value.x + dragStart.value.x)) > 5 || Math.abs(e.clientY - (position.value.y + dragStart.value.y)) > 5) {
    hasMoved.value = true
  }
  // 计算新位置
  position.value = {
    x: e.clientX - dragStart.value.x,
    y: e.clientY - dragStart.value.y
  }
}

const stopDrag = () => {
  if (isDragging.value) {
    localStorage.setItem('floatingBtnPosition', JSON.stringify(position.value))
  }
  isDragging.value = false
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
}

const handleClick = () => {
  if (!hasMoved.value) {
    emit('open-editor')
  }
}

onUnmounted(() => {
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
})
</script>

<style scoped>
.floating-btn {
  position: fixed;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  z-index: 1000;
  user-select: none;
  transition: transform 0.2s, box-shadow 0.2s;
}

.floating-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.floating-btn:active {
  cursor: grabbing;
}

.floating-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.floating-btn.disabled:hover {
  transform: none;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.plus {
  font-size: 28px;
  font-weight: 300;
  line-height: 1;
}
</style>
