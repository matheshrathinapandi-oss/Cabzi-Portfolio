import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import Car from './Car.jsx'
import Person from './Person.jsx'
import Studio from './Studio.jsx'
import useInView from '../hooks/useInView.js'
import { DPR, isMobile } from '../perf.js'

/*
 * Scroll-scrubbed ride: p (0..1) comes from the pinned ScrollTrigger.
 *   0.00-0.30  rider searches & picks a car (camera on the rider)
 *   0.30-0.50  cab drives in and brakes at the pickup
 *   0.52-0.73  driver steps out, waves hello, rider shares OTP
 *   0.73-0.92  both get in, cab drives to the drop
 *   0.92-1.00  arrived - rider steps out and waves thanks
 */
const LANE_Z = 1.3
const DROP_X = 42
const SKY = '#d9e8f2'

const sstep = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b)
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function carXAt(p) {
  if (p < 0.3) return -34
  if (p < 0.5) return -34 + 34 * easeOut((p - 0.3) / 0.2)
  if (p < 0.74) return 0
  if (p < 0.92) return DROP_X * easeInOut((p - 0.74) / 0.18)
  return DROP_X
}

function seeded(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

function Street() {
  const ref = useRef()
  const dashes = useRef()
  const blocks = useMemo(() => {
    const r = seeded(11)
    const out = []
    const palette = ['#e8d9c4', '#d4c2a8', '#c9b79c', '#e3cfb6', '#bfcad3', '#d6dde3', '#f0e6d6']
    for (let x = -80; x < 100; x += 3.4 + r() * 1.5) {
      const h = 2.5 + r() * 6
      out.push({ x, z: -7.5 - r() * 1.5, h, w: 2.8 + r() * 1.2, d: 3 + r() * 2, c: palette[Math.floor(r() * palette.length)] })
    }
    return out
  }, [])
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    blocks.forEach((b, i) => {
      o.position.set(b.x, b.h / 2, b.z)
      o.scale.set(b.w, b.h, b.d)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
      ref.current.setColorAt(i, c.set(b.c))
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
    let i = 0
    for (let x = -80; x < 100; x += 3) {
      o.position.set(x, 0.012, 0)
      o.scale.set(1.4, 1, 0.12)
      o.rotation.set(0, 0, 0)
      o.updateMatrix()
      dashes.current.setMatrixAt(i++, o.matrix)
    }
    dashes.current.instanceMatrix.needsUpdate = true
  }, [blocks])

  const trees = useMemo(() => {
    const out = []
    for (let x = -60; x < 90; x += 9) {
      const tx = x + 3.3
      if (Math.abs(tx) > 7 && Math.abs(tx - DROP_X) > 7) out.push(tx)
    }
    return out
  }, [])

  return (
    <>
      {/* ground, road, kerbs */}
      <mesh rotation-x={-Math.PI / 2} position={[10, -0.01, 0]}>
        <planeGeometry args={[260, 80]} />
        <meshStandardMaterial color="#c7cdb8" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[10, 0, 0]}>
        <planeGeometry args={[260, 6]} />
        <meshStandardMaterial color="#3a3f47" roughness={0.9} />
      </mesh>
      <instancedMesh ref={dashes} args={[null, null, 60]}>
        <boxGeometry args={[1, 0.01, 1]} />
        <meshStandardMaterial color="#f5f5f0" />
      </instancedMesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[10, 0.07, s * 4.2]}>
          <boxGeometry args={[260, 0.14, 2.4]} />
          <meshStandardMaterial color="#d8d4cc" />
        </mesh>
      ))}
      <instancedMesh ref={ref} args={[null, null, blocks.length]}>
        <boxGeometry />
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>
      {trees.map((x) => (
        <group key={x} position={[x, 0.14, 5]}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 1.2, 8]} />
            <meshStandardMaterial color="#6b4f35" />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <icosahedronGeometry args={[0.75, 1]} />
            <meshStandardMaterial color="#5f8f4e" flatShading />
          </mesh>
        </group>
      ))}
    </>
  )
}

function Pin({ position, color, pulseRef }) {
  const g = useRef()
  const ring = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime
    const vis = pulseRef ? pulseRef.current : 1
    g.current.visible = vis > 0.01
    g.current.scale.setScalar(vis)
    g.current.children[0].position.y = 2.6 + Math.sin(t * 3) * 0.12
    const k = (t * 0.9) % 1
    ring.current.scale.setScalar(1 + k * 2)
    ring.current.material.opacity = 0.7 * (1 - k)
  })
  return (
    <group ref={g} position={position}>
      <group>
        <mesh rotation-x={Math.PI}>
          <coneGeometry args={[0.22, 0.5, 20]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.28, 24, 24]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0, 0.3, 0.2]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.16, 0]}>
        <ringGeometry args={[0.35, 0.45, 40]} />
        <meshBasicMaterial color={color} transparent />
      </mesh>
    </group>
  )
}

function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64)
  grd.addColorStop(0, 'rgba(0,0,0,0.55)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

function Story({ progress }) {
  const car = useRef()
  const speed = useRef(0)
  const lastX = useRef(carXAt(0))
  const driver = useRef()
  const rider = useRef()
  const riderEnd = useRef()
  const driverWave = useRef(0)
  const riderWave = useRef(0)
  const riderEndWave = useRef(0)
  const walkD = useRef(0)
  const walkR = useRef(0)
  const pickupPin = useRef(1)
  const dropPin = useRef(0)
  const bubbleD = useRef()
  const bubbleR = useRef()
  const bubbleEnd = useRef()
  const focus = useRef(new THREE.Vector3(0, 1, 2))
  const camPos = useRef(new THREE.Vector3(-3, 4, 14))
  const shadowTex = useMemo(shadowTexture, [])

  useFrame(({ camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05) || 0.016
    const p = progress.current
    const k = 1 - Math.pow(0.004, dt)

    // cab
    const x = carXAt(p)
    const v = (x - lastX.current) / dt
    lastX.current = x
    speed.current += (v - speed.current) * Math.min(1, dt * 12)
    car.current.position.x = x

    // driver: steps out of the cab, greets, gets back in
    const out = sstep(0.52, 0.57, p) * (1 - sstep(0.69, 0.73, p))
    driver.current.visible = out > 0.02
    driver.current.position.set(0.9 + out * 0.4, 0, LANE_Z + 0.3 + out * 1.6)
    driver.current.scale.setScalar(0.85 + out * 0.15)
    walkD.current = out > 0.02 && out < 0.98 ? 1 : 0
    driverWave.current = sstep(0.565, 0.59, p) * (1 - sstep(0.655, 0.68, p))

    // rider: waits with phone, waves back, walks to the cab
    const board = sstep(0.69, 0.735, p)
    rider.current.visible = board < 0.98
    rider.current.position.set(0.1 + board * 0.2, 0.14 * (1 - board), 3.5 - board * 1.6)
    walkR.current = board > 0.02 && board < 0.98 ? 1 : 0
    riderWave.current = sstep(0.62, 0.64, p) * (1 - sstep(0.67, 0.69, p))

    // arrival
    const arrive = sstep(0.93, 0.96, p)
    riderEnd.current.visible = arrive > 0.02
    riderEnd.current.position.set(DROP_X + 0.2, 0.14 * arrive, LANE_Z + 0.6 + arrive * 1.7)
    riderEndWave.current = sstep(0.955, 0.975, p)

    pickupPin.current = 1 - sstep(0.47, 0.52, p)
    dropPin.current = sstep(0.72, 0.78, p)

    bubbleD.current?.classList.toggle('is-on', driverWave.current > 0.5)
    bubbleR.current?.classList.toggle('is-on', riderWave.current > 0.5)
    bubbleEnd.current?.classList.toggle('is-on', riderEndWave.current > 0.5)

    // camera direction
    let fx = 0
    if (p > 0.3 && p < 0.5) fx = x * 0.3
    if (p >= 0.74) fx = x
    const greet = sstep(0.5, 0.56, p) * (1 - sstep(0.7, 0.76, p)) + sstep(0.92, 0.96, p)
    const dist = THREE.MathUtils.lerp(12.5, 6.2, greet)
    const h = THREE.MathUtils.lerp(4.2, 2.1, greet)
    focus.current.lerp(new THREE.Vector3(fx + 0.4, 1.1, 2.2), k)
    camPos.current.lerp(new THREE.Vector3(fx - dist * 0.32, h, 2.2 + dist), k)
    camera.position.copy(camPos.current)
    camera.lookAt(focus.current)
  })

  return (
    <>
      <Street />
      <group ref={car} position={[-34, 0, LANE_Z]}>
        <Car type="sedan" color="#B45700" speedRef={speed} />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.015, 0]}>
          <planeGeometry args={[5.4, 2.8]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
      </group>

      <group ref={driver} rotation-y={-0.7}>
        <Person shirt="#F3F4F6" pants="#1F2937" cap="#B45700" waveRef={driverWave} walkRef={walkD} />
        <Html position={[0, 2.25, 0]} center zIndexRange={[5, 0]}>
          <div ref={bubbleD} className="speech"><strong>Hello!</strong> I'm your Cabzi driver.</div>
        </Html>
      </group>

      <group ref={rider} rotation-y={0.8}>
        <Person shirt="#15803D" pants="#334155" skin="#a0673f" hair="#2b1a10" waveRef={riderWave} walkRef={walkR} phone />
        <Html position={[0, 2.25, 0]} center zIndexRange={[5, 0]}>
          <div ref={bubbleR} className="speech speech-green">Hi! My code is <strong>4821</strong></div>
        </Html>
      </group>

      <group ref={riderEnd} rotation-y={-0.4}>
        <Person shirt="#15803D" pants="#334155" skin="#a0673f" hair="#2b1a10" waveRef={riderEndWave} />
        <Html position={[0, 2.25, 0]} center zIndexRange={[5, 0]}>
          <div ref={bubbleEnd} className="speech speech-green"><strong>Thanks!</strong> Right on time.</div>
        </Html>
      </group>

      <Pin position={[0.1, 0.14, 3.5]} color="#111827" pulseRef={pickupPin} />
      <Pin position={[DROP_X + 0.2, 0.14, 3.6]} color="#15803D" pulseRef={dropPin} />
    </>
  )
}

export default function StoryScene({ progress }) {
  const wrap = useRef()
  const inView = useInView(wrap)
  return (
    <div ref={wrap} className="canvas-fill">
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={DPR}
        camera={{ position: [-3, 4, 14], fov: 34, near: 0.1, far: 200 }}
        gl={{ powerPreference: 'high-performance', antialias: !isMobile, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={[SKY]} />
        <fog attach="fog" args={[SKY, 30, 80]} />
        <Suspense fallback={null}>
          <Studio intensity={0.7} />
          <hemisphereLight args={['#ffffff', '#b9a98f', 0.9]} />
          <directionalLight position={[8, 14, 10]} intensity={1.6} color="#fff3e0" />
          <Story progress={progress} />
        </Suspense>
      </Canvas>
    </div>
  )
}
