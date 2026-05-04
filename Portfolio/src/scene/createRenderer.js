import * as THREE from 'three'

export function createRenderer(container) {
  const canvas = document.createElement('canvas')
  canvas.id = 'scene'
  container.appendChild(canvas)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(window.innerWidth, window.innerHeight)

  return renderer
}
