import { createScene } from '../scene/createScene.js'
import { createCamera } from '../scene/createCamera.js'
import { createRenderer } from '../scene/createRenderer.js'
import { createEnvironment } from '../scene/createEnvironment.js'
import { createFirstPersonController } from '../controls/createFirstPersonController.js'
import { createPortfolioHud } from '../ui/createPortfolioHud.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export function createPortfolioApp(container) {
  const scene = createScene()
  const camera = createCamera()
  const renderer = createRenderer(container)
  const hud = createPortfolioHud(container)
  const environment = createEnvironment(scene)
  const controller = createFirstPersonController(camera, renderer.domElement, {
    scene,
    spawnPosition: { x: 0, y: 2, z: 0 },
    initialYaw: 0,
    canMoveTo: (position, radius) => environment.canMoveTo(position, radius),
  })

  const cockpitLoader = new GLTFLoader()
  const loadCockpit = (path, fallbackPath) => {
    cockpitLoader.load(
      path,
      (gltf) => {
        const cockpit = gltf.scene
        cockpit.position.set(0, -3.8, -1.9)
        cockpit.rotation.set(0, Math.PI, 0)
        cockpit.scale.setScalar(1.4)

        cockpit.traverse((child) => {
          if (!child.isMesh) {
            return
          }
          child.castShadow = false
          child.receiveShadow = false
        })

        controller.attachToCamera(cockpit)
      },
      undefined,
      () => {
        if (fallbackPath) {
          loadCockpit(fallbackPath)
        }
      },
    )
  }

  loadCockpit('/assets/spacefighter_cockpit_wasp_interdictor.glb', '/assets/spacefighter_cockpit_wasp_interdictor (1).glb')

  document.addEventListener('keydown', controller.handleKeyDown)
  document.addEventListener('keyup', controller.handleKeyUp)
  document.addEventListener('pointermove', controller.handlePointerMove)
  document.addEventListener('pointerlockchange', controller.handlePointerLockChange)
  renderer.domElement.addEventListener('click', controller.requestPointerLock)

  let lastFrameTime = performance.now()

  const animate = () => {
    const now = performance.now()
    const delta = Math.min((now - lastFrameTime) / 1000, 0.05)
    lastFrameTime = now

    controller.update(delta)
    environment.update(now)

    renderer.render(scene, camera)
    window.requestAnimationFrame(animate)
  }

  animate()
}
