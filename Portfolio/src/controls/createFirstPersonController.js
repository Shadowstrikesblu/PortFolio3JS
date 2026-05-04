import * as THREE from 'three'

export function createFirstPersonController(camera, domElement, options = {}) {
  const rig = new THREE.Group()
  rig.add(camera)
  options.scene?.add(rig)

  const spawnPosition = options.spawnPosition ?? { x: 0, y: 2, z: 20 }
  rig.position.set(spawnPosition.x, spawnPosition.y, spawnPosition.z)
  camera.position.set(0, 0, 0)

  const keyState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
  }

  const moveSpeed = 16
  const lookSpeed = 0.003
  const maxPitch = 1.2
  const playerRadius = 0.6
  const acceleration = 18
  const deceleration = 14
  const maxStepDistance = 0.25

  let yaw = options.initialYaw ?? 0
  let pitch = 0
  const sceneActive = true
  const velocity = new THREE.Vector3()
  let lastPointerX = null
  let lastPointerY = null

  rig.rotation.y = yaw

  const handleKeyDown = (event) => {
    switch (event.code) {
      case 'KeyZ':
      case 'ArrowUp':
        keyState.forward = true
        break
      case 'KeyS':
      case 'ArrowDown':
        keyState.backward = true
        break
      case 'KeyQ':
      case 'ArrowLeft':
        keyState.left = true
        break
      case 'KeyD':
      case 'ArrowRight':
        keyState.right = true
        break
    }
  }

  const handleKeyUp = (event) => {
    switch (event.code) {
      case 'KeyZ':
      case 'ArrowUp':
        keyState.forward = false
        break
      case 'KeyS':
      case 'ArrowDown':
        keyState.backward = false
        break
      case 'KeyQ':
      case 'ArrowLeft':
        keyState.left = false
        break
      case 'KeyD':
      case 'ArrowRight':
        keyState.right = false
        break
    }
  }

  const handlePointerMove = (event) => {
    if (!sceneActive) {
      return
    }

    let deltaX = event.movementX ?? 0
    let deltaY = event.movementY ?? 0

    if (deltaX === 0 && deltaY === 0) {
      if (lastPointerX !== null && lastPointerY !== null) {
        deltaX = event.clientX - lastPointerX
        deltaY = event.clientY - lastPointerY
      }
      lastPointerX = event.clientX
      lastPointerY = event.clientY
    } else {
      lastPointerX = event.clientX
      lastPointerY = event.clientY
    }

    yaw -= deltaX * lookSpeed
    pitch = THREE.MathUtils.clamp(pitch - deltaY * lookSpeed, -maxPitch, maxPitch)

    rig.rotation.y = yaw
    camera.rotation.x = pitch
  }

  const update = (delta) => {
    const direction = new THREE.Vector3()
    const forward = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw))
    const right = new THREE.Vector3(Math.cos(yaw), 0, Math.sin(yaw))

    if (keyState.forward) direction.add(forward)
    if (keyState.backward) direction.sub(forward)
    if (keyState.left) direction.sub(right)
    if (keyState.right) direction.add(right)

    const targetVelocity = new THREE.Vector3()
    if (direction.lengthSq() > 0) {
      direction.normalize()
      targetVelocity.copy(direction).multiplyScalar(moveSpeed)
      velocity.x = THREE.MathUtils.damp(velocity.x, targetVelocity.x, acceleration, delta)
      velocity.z = THREE.MathUtils.damp(velocity.z, targetVelocity.z, acceleration, delta)
    } else {
      velocity.x = THREE.MathUtils.damp(velocity.x, 0, deceleration, delta)
      velocity.z = THREE.MathUtils.damp(velocity.z, 0, deceleration, delta)
    }

    const movement = velocity.clone().multiplyScalar(delta)
    if (movement.lengthSq() > 0) {
      const current = rig.position.clone()
      const canMoveTo = options.canMoveTo ?? (() => true)

      // Split large movement into smaller substeps for more stable collision response.
      const stepCount = Math.max(1, Math.ceil(movement.length() / maxStepDistance))
      const stepMovement = movement.clone().multiplyScalar(1 / stepCount)

      for (let i = 0; i < stepCount; i += 1) {
        const candidateX = new THREE.Vector3(rig.position.x + stepMovement.x, current.y, rig.position.z)
        const candidateZ = new THREE.Vector3(rig.position.x, current.y, rig.position.z + stepMovement.z)

        if (canMoveTo(candidateX, playerRadius)) {
          rig.position.x = candidateX.x
        } else {
          velocity.x = 0
        }

        if (canMoveTo(candidateZ, playerRadius)) {
          rig.position.z = candidateZ.z
        } else {
          velocity.z = 0
        }
      }
    }

    camera.position.x = 0
    camera.position.y = 0
  }

  return {
    handleKeyDown,
    handleKeyUp,
    handlePointerMove,
    update,
    attachToCamera(object3d) {
      camera.add(object3d)
    },
  }
}
