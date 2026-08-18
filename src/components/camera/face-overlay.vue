<script setup lang="ts">
import { FaceLandmarker } from '@mediapipe/tasks-vision'
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useDetectionStore } from '@/stores/detection'

defineOptions({ name: 'FaceOverlay' })

const canvasRef = ref<HTMLCanvasElement | null>(null)
const detectionStore = useDetectionStore()
const { landmarks } = storeToRefs(detectionStore)

const connectors = [
  ...FaceLandmarker.FACE_LANDMARKS_FACE_OVAL,
  ...FaceLandmarker.FACE_LANDMARKS_LEFT_EYE,
  ...FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE,
  ...FaceLandmarker.FACE_LANDMARKS_LIPS,
  ...FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS,
  ...FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS,
]

function drawOverlay() {
  const canvas = canvasRef.value
  if (!canvas) {
    return
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return
  }

  const width = canvas.clientWidth
  const height = canvas.clientHeight
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }

  ctx.clearRect(0, 0, width, height)
  const points = landmarks.value
  if (points.length === 0) {
    return
  }

  ctx.strokeStyle = 'rgb(255, 255, 255)'
  ctx.lineWidth = 1

  connectors.forEach((connection) => {
    const from = points[connection.start]
    const to = points[connection.end]
    if (!from || !to) {
      return
    }

    ctx.beginPath()
    ctx.moveTo(from.x * width, from.y * height)
    ctx.lineTo(to.x * width, to.y * height)
    ctx.stroke()
  })
}

watch(landmarks, drawOverlay, { flush: 'post' })
</script>

<template>
  <canvas ref="canvasRef" class="h-full w-full" aria-hidden="true" />
</template>
