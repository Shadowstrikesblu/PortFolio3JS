import { createScene } from '../scene/createScene.js'
import { createCamera } from '../scene/createCamera.js'
import { createRenderer } from '../scene/createRenderer.js'
import { createEnvironment } from '../scene/createEnvironment.js'
import { createPortfolioHud } from '../ui/createPortfolioHud.js'
import { createPortfolioHotspots } from '../scene/createPortfolioHotspots.js'
import { createPortfolioSections } from '../ui/createPortfolioSections.js'
import { createPlanetSelector } from '../ui/createPlanetSelector.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as THREE from 'three'

export function createPortfolioApp(container) {
  const scene = createScene()
  const camera = createCamera()
  const renderer = createRenderer(container)
  const hud = createPortfolioHud(container)
  const sections = createPortfolioSections(container)
  const environment = createEnvironment(scene)
  const hotspots = createPortfolioHotspots(scene)

  // Store camera globally for planet selector animation
  window.currentCamera = camera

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

        camera.add(cockpit)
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

  const planetSelector = createPlanetSelector(container, hotspots, sections)
  // Wire HUD contact buttons to open the contact section
  hud.navbar.querySelector('[data-action="open-contact"]')?.addEventListener('click', () => {
    sections.contact.open()
  })
  hud.navbar.querySelector('[data-action="open-dashboard"]')?.addEventListener('click', () => {
    sections.dashboard.open()
  })
  hud.hero.querySelectorAll('[data-action="open-contact"]')?.forEach((btn) => btn.addEventListener('click', () => sections.contact.open()))

  // Handle Escape to close sections
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      Object.values(sections).forEach((s) => s.close())
    }
  })

  let lastFrameTime = performance.now()

  const animate = () => {
    const now = performance.now()
    const delta = Math.min((now - lastFrameTime) / 1000, 0.05)
    lastFrameTime = now

    environment.update(now)
    hotspots.update(camera.position)

    renderer.render(scene, camera)
    window.requestAnimationFrame(animate)
  }

  animate()
}