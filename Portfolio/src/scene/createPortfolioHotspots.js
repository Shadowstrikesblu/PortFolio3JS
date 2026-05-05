import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export function createPortfolioHotspots(scene) {
  const hotspots = {}
  const loader = new GLTFLoader()

  // Define hotspot positions in a straight line along Z-axis
  const hotspotDefinitions = [
    {
      id: 'home',
      position: { x: 0, y: 2, z: 25 },
      label: 'Accueil',
      model: '/assets/planet_earth.glb',
    },
    {
      id: 'about',
      position: { x: 0, y: 2, z: 0 },
      label: 'À Propos',
      model: '/assets/planet_of_phoenix.glb',
    },
    {
      id: 'portfolio',
      position: { x: 0, y: 2, z: -25 },
      label: 'Portfolio',
      model: '/assets/stylized_planet.glb',
    },
    {
      id: 'contact',
      position: { x: 0, y: 2, z: -50 },
      label: 'Contact',
      model: '/assets/voxel_planet_of_the_little_prince__magicavoxel.glb',
    },
  ]

  // Load and create hotspots
  hotspotDefinitions.forEach((def) => {
    loader.load(
      def.model,
      (gltf) => {
        const planetMesh = gltf.scene
        planetMesh.position.set(def.position.x, def.position.y, def.position.z)
        
        // Scale based on planet type (home is much smaller)
        const scale = def.id === 'home' ? 0.7 : 1.8
        planetMesh.scale.set(scale, scale, scale)
        planetMesh.userData.hotspotId = def.id
        planetMesh.userData.label = def.label

        scene.add(planetMesh)

        hotspots[def.id] = {
          mesh: planetMesh,
          position: new THREE.Vector3(def.position.x, def.position.y, def.position.z),
          label: def.label,
          distance: 0,
        }
      },
      undefined,
      (error) => {
        console.warn(`Failed to load planet model for ${def.id}:`, error)
      },
    )
  })

  // Update function to calculate distances
  const update = (playerPosition) => {
    Object.values(hotspots).forEach((hotspot) => {
      // Gentle rotation for visual interest
      if (hotspot.mesh) {
        hotspot.mesh.rotation.y += 0.001
      }

      // Calculate distance to player
      hotspot.distance = playerPosition.distanceTo(hotspot.position)
    })
  }

  // Get nearest hotspot
  const getNearestHotspot = (maxDistance = 5) => {
    let nearest = null
    let minDistance = maxDistance

    Object.values(hotspots).forEach((hotspot) => {
      if (hotspot.distance < minDistance) {
        minDistance = hotspot.distance
        nearest = hotspot
      }
    })

    return nearest
  }

  return {
    hotspots,
    update,
    getNearestHotspot,
  }
}
