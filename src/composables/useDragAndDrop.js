import { ref } from 'vue'
import api from '@/api'

export function useDragAndDrop() {
  const isDragging = ref(false)
  const dragItem = ref(null)
  const dropPosition = ref(null)

  const startDrag = (item) => {
    isDragging.value = true
    dragItem.value = item
  }

  const endDrag = () => {
    isDragging.value = false
    dragItem.value = null
    dropPosition.value = null
  }

  const onDragOver = (event) => {
    event.preventDefault()
  }

  const onDrop = (event, callback) => {
    event.preventDefault()
    if (dragItem.value && callback) {
      callback(dragItem.value, dropPosition.value)
    }
    endDrag()
  }

  return {
    isDragging,
    dragItem,
    dropPosition,
    startDrag,
    endDrag,
    onDragOver,
    onDrop
  }
}
