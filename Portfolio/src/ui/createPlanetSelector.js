import * as THREE from 'three'

export function createPlanetSelector(container, hotspots, sections) {
  let currentIndex = 0
  const planetIds = ['home', 'about', 'portfolio', 'contact']
  let isAnimating = false
  let lastInteractionTime = 0

  // Create UI container
  const selector = document.createElement('div')
  selector.className = 'planet-selector'
  selector.innerHTML = `
    <button type="button" class="planet-arrow planet-arrow-left" aria-label="Previous planet">
      <span>←</span>
    </button>
    <div class="planet-info">
      <p class="planet-index"><span class="current">1</span> / <span class="total">4</span></p>
      <p class="planet-name">Accueil</p>
      <button type="button" class="planet-open-btn" aria-label="Open current planet info">Press E</button>
    </div>
    <button type="button" class="planet-arrow planet-arrow-right" aria-label="Next planet">
      <span>→</span>
    </button>
  `
  container.appendChild(selector)

  const leftBtn = selector.querySelector('.planet-arrow-left')
  const rightBtn = selector.querySelector('.planet-arrow-right')
  const openBtn = selector.querySelector('.planet-open-btn')
  const planetNameEl = selector.querySelector('.planet-name')
  const currentIndexEl = selector.querySelector('.current')

  // Get initial camera position for smooth animation
  const getCameraPosition = () => {
    const hotspot = hotspots.hotspots[planetIds[currentIndex]]
    if (!hotspot) return null
    
    // Position camera to look at planet from the side
    const targetPos = hotspot.position.clone()
    const cameraDistance = 15
    targetPos.z += cameraDistance
    return targetPos
  }

  // Animate camera to planet
  const animateToPlanet = (targetPosition, duration = 2.5) => {
    if (!targetPosition) return
    isAnimating = true

    const camera = window.currentCamera
    if (!camera) {
      isAnimating = false
      return
    }

    const startPos = camera.position.clone()
    const startTime = performance.now()

    const animateFrame = (currentTime) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / (duration * 1000), 1)

      // Easing function (ease-in-out cubic for smoother feel)
      let easeProgress = progress < 0.5 
        ? 4 * progress * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 3) / 2

      camera.position.lerpVectors(startPos, targetPosition, easeProgress)

      // Look at planet
      const hotspot = hotspots.hotspots[planetIds[currentIndex]]
      if (hotspot && hotspot.mesh) {
        camera.lookAt(hotspot.mesh.position)
      }

      if (progress < 1) {
        requestAnimationFrame(animateFrame)
      } else {
        isAnimating = false
      }
    }

    requestAnimationFrame(animateFrame)
  }

  // Navigate to planet
  const navigateToPlanet = (index) => {
    if (isAnimating) return

    // Wrap around navigation (circular)
    index = (index % planetIds.length + planetIds.length) % planetIds.length

    const now = performance.now()
    if (now - lastInteractionTime < 300) return // Debounce
    lastInteractionTime = now

    currentIndex = index
    const planetId = planetIds[currentIndex]
    let hotspot = hotspots.hotspots[planetId]

    // Retry if hotspot is still loading (max 3 attempts with 100ms delay)
    if (!hotspot) {
      let retries = 0
      const retryLoad = () => {
        retries++
        hotspot = hotspots.hotspots[planetId]
        if (!hotspot && retries < 3) {
          setTimeout(retryLoad, 100)
        } else if (hotspot) {
          proceedNavigation()
        } else {
          console.warn(`Hotspot not found for planet: ${planetId}`)
        }
      }
      retryLoad()
      return
    }

    proceedNavigation()

    function proceedNavigation() {
      if (hotspot) {
        // Update UI
        planetNameEl.textContent = hotspot.label
        currentIndexEl.textContent = currentIndex + 1

        // Update distance for proximity detection
        hotspot.distance = 0

        // Animate camera
        const targetPos = getCameraPosition()
        if (targetPos) {
          animateToPlanet(targetPos)
        }

        // Close any open section before showing new one
        Object.values(sections).forEach((s) => s.close())
      }
    }
  }

  // Arrow button handlers
  leftBtn.addEventListener('click', () => {
    navigateToPlanet(currentIndex - 1)
  })

  rightBtn.addEventListener('click', () => {
    navigateToPlanet(currentIndex + 1)
  })

  // Open info button handler
  openBtn.addEventListener('click', () => {
    const planetId = planetIds[currentIndex]
    if (!sections || typeof sections !== 'object') {
      console.error('Sections not available', sections)
      return
    }

    // Retry if section is still loading
    let retries = 0
    const tryOpen = () => {
      retries++
      if (sections[planetId] && typeof sections[planetId].open === 'function') {
        sections[planetId].open()
      } else if (retries < 3) {
        setTimeout(tryOpen, 100)
      } else {
        console.error(`Cannot open section: ${planetId} not found or invalid`, { planetId, available: Object.keys(sections) })
      }
    }
    tryOpen()
  })

  // Keyboard navigation (arrow keys)
  const handleKeyDown = (event) => {
    if (event.repeat) return
    
    switch (event.key) {
      case 'ArrowLeft':
        navigateToPlanet(currentIndex - 1)
        event.preventDefault()
        break
      case 'ArrowRight':
        navigateToPlanet(currentIndex + 1)
        event.preventDefault()
        break
      case 'e':
      case 'E':
        // Interact with current planet
        if (sections[planetIds[currentIndex]]) {
          sections[planetIds[currentIndex]].open()
        }
        event.preventDefault()
        break
    }
  }

  document.addEventListener('keydown', handleKeyDown)

  // Initialize to first planet
  navigateToPlanet(0)

  return {
    navigateToPlanet,
    getCurrentPlanetId: () => planetIds[currentIndex],
    dispose: () => {
      document.removeEventListener('keydown', handleKeyDown)
    },
  }
}
