import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import Car from './Car.jsx'
import Studio from './Studio.jsx'
import useInView from '../hooks/useInView.js'
import { DPR, isMobile } from '../perf.js'

const STEP = 3
// route along the road grid, pickup -> drop
const ROUTE = [[-6, 6], [-6, 3], [-3, 3], [0, 3], [0, 0], [0, -3], [3, -3], [6, -3], [6, -6]]

function seeded(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

function City() {
  const blocks = useMemo(() => {
    const r = seeded(7)
    const out = []
    for (let i = -3; i < 3; i++) {
      for (let j = -3; j < 3; j++) {
        const cx = i * STEP + STEP / 2
        const cz = j * STEP + STEP / 2
        for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
          if (r() < 0.2) continue
          out.push({ x: cx + dx, z: cz + dz, h: 0.15 + r() * r() * 1.1, w: 0.9 + r() * 0.25 })
        }
      }
    }
    return out
  }, [])
  const ref = useRef()
  useLayoutEffect(() => {
    const d = new THREE.Object3D()
    blocks.forEach((b, i) => {
      d.position.set(b.x, b.h / 2, b.z)
      d.scale.set(b.w, b.h, b.w)
      d.updateMatrix()
      ref.current.setMatrixAt(i, d.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [blocks])
  return (
    <instancedMesh ref={ref} args={[null, null, blocks.length]}>
      <boxGeometry />
      <meshStandardMaterial color="#2a3446" roughness={0.7} metalness={0.1} />
    </instancedMesh>
  )
}

function Roads() {
  const items = []
  for (let k = -3; k <= 3; k++) {
    items.push(
      <mesh key={`x${k}`} position={[0, 0.01, k * STEP]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[20, 0.55]} />
        <meshStandardMaterial color="#1c2330" />
      </mesh>,
      <mesh key={`z${k}`} position={[k * STEP, 0.011, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.55, 20]} />
        <meshStandardMaterial color="#1c2330" />
      </mesh>,
    )
  }
  return items
}

function Trip() {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(ROUTE.map(([x, z]) => new THREE.Vector3(x, 0.03, z)), false, 'catmullrom', 0.05),
    [],
  )
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 240, 0.07, 8, false), [curve])
  const car = useRef()
  const ring = useRef()
  const speed = useRef(0)
  const u = useRef(0)
  const tan = useMemo(() => new THREE.Vector3(), [])
  const RATE = 0.045
  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05)
    u.current = (u.current + d * RATE) % 1
    const p = curve.getPointAt(u.current)
    curve.getTangentAt(u.current, tan)
    car.current.position.set(p.x, 0, p.z)
    car.current.rotation.y = Math.atan2(-tan.z, tan.x)
    speed.current = (curve.getLength() * RATE) / 0.22 // world speed in car-local units
    const k = (state.clock.elapsedTime * 0.8) % 1
    const s = 1 + k * 2.2
    ring.current.scale.set(s, s, s)
    ring.current.material.opacity = 0.6 * (1 - k)
  })
  const start = ROUTE[0]
  const end = ROUTE[ROUTE.length - 1]
  return (
    <>
      <mesh geometry={tube}>
        <meshStandardMaterial color="#E8892A" emissive="#E8892A" emissiveIntensity={1.1} toneMapped={false} />
      </mesh>
      <group ref={car} scale={0.22}>
        <Car type="sedan" color="#E8892A" speedRef={speed} />
      </group>
      <mesh position={[start[0], 0.12, start[1]]}>
        <cylinderGeometry args={[0.22, 0.22, 0.2, 24]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[end[0], 0.2, end[1]]}>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshStandardMaterial color="#22C55E" emissive="#22C55E" emissiveIntensity={0.8} />
      </mesh>
      <mesh ref={ring} position={[end[0], 0.03, end[1]]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.3, 0.38, 40]} />
        <meshBasicMaterial color="#22C55E" transparent />
      </mesh>
    </>
  )
}

export default function CityScene() {
  const wrap = useRef()
  const inView = useInView(wrap)
  return (
    <div ref={wrap} className="canvas-fill">
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={DPR}
        camera={{ position: [6, 15, 9], fov: 32 }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
        gl={{ powerPreference: 'high-performance', antialias: !isMobile }}
      >
        <color attach="background" args={['#1F2937']} />
        <fog attach="fog" args={['#1F2937', 14, 30]} />
        <Suspense fallback={null}>
          <Studio intensity={0.6} />
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 10, 3]} intensity={1.2} />
          <mesh rotation-x={-Math.PI / 2}>
            <planeGeometry args={[40, 40]} />
            <meshStandardMaterial color="#151b26" />
          </mesh>
          <Roads />
          <City />
          <Trip />
        </Suspense>
      </Canvas>
    </div>
  )
}
