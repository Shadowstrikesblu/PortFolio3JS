import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export function createEnvironment(scene) {
  const planets = []
  const starSprites = []
  const containmentRadius = 900
  const loader = new GLTFLoader()

  const ambientLight = new THREE.AmbientLight(0x90b7ff, 0.42)
  scene.add(ambientLight)

  const keyLight = new THREE.DirectionalLight(0xd4e7ff, 1.35)
  keyLight.position.set(120, 180, -100)
  scene.add(keyLight)

  const nebulaLight = new THREE.PointLight(0x6be9ff, 12, 550, 2)
  nebulaLight.position.set(-190, 80, -260)
  scene.add(nebulaLight)

  const loadPlanetAsset = ({ path, fallbackColor, position, scale, spin }) => {
    loader.load(
      path,
      (gltf) => {
        const model = gltf.scene
        model.position.set(position.x, position.y, position.z)
        model.scale.setScalar(scale)
        model.rotation.y = Math.random() * Math.PI * 2

        model.traverse((child) => {
          if (!child.isMesh) {
            return
          }
          child.castShadow = false
          child.receiveShadow = false
        })

        scene.add(model)
        planets.push({ mesh: model, spin })
      },
      undefined,
      () => {
        const fallbackPlanet = new THREE.Mesh(
          new THREE.SphereGeometry(18, 40, 40),
          new THREE.MeshStandardMaterial({
            color: fallbackColor,
            emissive: fallbackColor,
            emissiveIntensity: 0.12,
            roughness: 0.76,
            metalness: 0.08,
          }),
        )

        fallbackPlanet.position.set(position.x, position.y, position.z)
        scene.add(fallbackPlanet)
        planets.push({ mesh: fallbackPlanet, spin })
      },
    )
  }

  loadPlanetAsset({
    path: '/assets/planet_earth.glb',
    fallbackColor: 0x3fa7ff,
    position: { x: -190, y: 38, z: -340 },
    scale: 44,
    spin: 0.00015,
  })

  loadPlanetAsset({
    path: '/assets/stylized_planet.glb',
    fallbackColor: 0xffb454,
    position: { x: 220, y: -20, z: -520 },
    scale: 36,
    spin: -0.00022,
  })

  loadPlanetAsset({
    path: '/assets/planet_of_phoenix.glb',
    fallbackColor: 0xff6f6f,
    position: { x: 70, y: 122, z: -280 },
    scale: 31,
    spin: 0.00031,
  })

  loadPlanetAsset({
    path: '/assets/voxel_planet_of_the_little_prince__magicavoxel.glb',
    fallbackColor: 0xb392ff,
    position: { x: -350, y: -30, z: -680 },
    scale: 28,
    spin: 0.00019,
  })

  const createCrossStar = (position, size, color) => {
    const star = new THREE.Group()

    const barVertical = new THREE.Mesh(
      new THREE.PlaneGeometry(size * 0.14, size),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    )

    const barHorizontal = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size * 0.14),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    )

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(size * 0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }),
    )

    star.add(barVertical, barHorizontal, core)
    star.position.copy(position)
    star.lookAt(0, 0, 0)
    scene.add(star)
    return star
  }

  const starCount = 240
  for (let i = 0; i < starCount; i += 1) {
    const radius = THREE.MathUtils.randFloat(130, 820)
    const theta = THREE.MathUtils.randFloat(0, Math.PI * 2)
    const phi = THREE.MathUtils.randFloat(0.1, Math.PI - 0.1)

    const position = new THREE.Vector3(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi) * 0.65,
      -Math.abs(radius * Math.sin(phi) * Math.sin(theta)),
    )

    const hue = THREE.MathUtils.randFloat(0.5, 0.62)
    const color = new THREE.Color().setHSL(hue, 0.72, THREE.MathUtils.randFloat(0.76, 0.94))
    const size = THREE.MathUtils.randFloat(0.9, 3.4)
    const star = createCrossStar(position, size, color)

    starSprites.push({
      node: star,
      phase: Math.random() * Math.PI * 2,
      baseScale: THREE.MathUtils.randFloat(0.84, 1.34),
    })

    if (Math.random() < 0.06) {
      const starLight = new THREE.PointLight(color, THREE.MathUtils.randFloat(2.6, 5), 130, 2)
      starLight.position.copy(position)
      scene.add(starLight)
    }
  }

  return {
    canMoveTo(position, radius) {
      const withinHorizontalBounds = position.lengthSq() <= (containmentRadius - radius) ** 2
      const withinVerticalBounds = position.y >= -45 && position.y <= 180
      return withinHorizontalBounds && withinVerticalBounds
    },
    update(time) {
      const t = time * 0.001

      nebulaLight.position.x = Math.sin(t * 0.18) * 240
      nebulaLight.position.z = -220 + Math.cos(t * 0.24) * 170

      planets.forEach((item) => {
        item.mesh.rotation.y += item.spin
        if (item.sway) {
          item.mesh.rotation.z += item.spin * 0.35
        }
      })

      starSprites.forEach((star) => {
        const twinkle = 0.84 + Math.sin(t * 2.3 + star.phase) * 0.22
        star.node.scale.setScalar(star.baseScale * twinkle)
      })
    },
  }
}
