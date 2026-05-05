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
  let isPointerLocked = false

  rig.rotation.y = yaw

  const setMovementState = (event, isPressed) => {
    const key = event.key?.toLowerCase()

    switch (key) {
      case 'z':
        keyState.forward = isPressed
        break
      case 's':
        keyState.backward = isPressed
        break
      case 'q':
        keyState.left = isPressed
        break
      case 'd':
        keyState.right = isPressed
        break
      default:
        switch (event.code) {
          case 'ArrowUp':
            keyState.forward = isPressed
            break
          case 'ArrowDown':
            keyState.backward = isPressed
            break
          case 'ArrowLeft':
            keyState.left = isPressed
            break
          case 'ArrowRight':
            keyState.right = isPressed
            break
        }
    }
  }

  const handleKeyDown = (event) => {
    setMovementState(event, true)
  }

  const handleKeyUp = (event) => {
    setMovementState(event, false)
  }

  const handlePointerMove = (event) => {
    if (!sceneActive || !isPointerLocked) {
      return
    }

    const deltaX = event.movementX ?? 0
    const deltaY = event.movementY ?? 0

    yaw -= deltaX * lookSpeed
    pitch = THREE.MathUtils.clamp(pitch - deltaY * lookSpeed, -maxPitch, maxPitch)

    rig.rotation.y = yaw
    camera.rotation.x = pitch
  }

  const requestPointerLock = () => {
    if (document.pointerLockElement !== domElement) {
      domElement.requestPointerLock?.()
    }
  }

  const handlePointerLockChange = () => {
    isPointerLocked = document.pointerLockElement === domElement
    domElement.style.cursor = isPointerLocked ? 'none' : ''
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
    requestPointerLock,
    handlePointerLockChange,
    update,
    rig,
    attachToCamera(object3d) {
      camera.add(object3d)
    },
  }
}
