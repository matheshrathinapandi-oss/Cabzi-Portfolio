import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, MeshReflectorMaterial, OrbitControls } from '@react-three/drei'
import Car from './Car.jsx'
import Studio from './Studio.jsx'
import useInView from '../hooks/useInView.js'
import { DPR, isMobile } from '../perf.js'

const OFF = 13

/**
 * Each car is spring-driven along x: the chosen one drives in from the left and
 * brakes to a stop, the previous one pulls away to the right. Wheel spin and
 * body pitch come from that real velocity/acceleration.
 */
function DrivingCar({ type, active, color }) {
  const group = useRef()
  const speed = useRef(0)
  const st = useRef({ x: -OFF, v: 0, mode: 'hidden' })

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const s = st.current
    if (active && s.mode !== 'parked') {
      if (s.mode === 'hidden') { s.x = -OFF; s.v = 7 }
      s.mode = 'parked'
    } else if (!active && s.mode === 'parked') {
      s.mode = 'leaving'
    }
    if (s.mode === 'parked') {
      const k = 5.5
      const c = 2 * Math.sqrt(k)
      s.v += (k * (0 - s.x) - c * s.v) * dt
    } else if (s.mode === 'leaving') {
      s.v = Math.min(s.v + 9 * dt, 14)
      if (s.x > OFF) { s.mode = 'hidden'; s.x = -OFF; s.v = 0 }
    } else {
      s.v = 0
    }
    s.x += s.v * dt
    speed.current = s.v
    if (group.current) {
      group.current.position.x = s.x
      group.current.visible = s.mode !== 'hidden'
    }
  })

  return (
    <group ref={group} position={[-OFF, 0, 0]}>
      <Car type={type} color={color} speedRef={speed} />
    </group>
  )
}

/** OrbitControls sets touch-action: none, which traps the page scroll on phones.
 *  Allow vertical swipes to scroll the page; sideways drags still turn the car. */
function AllowPageScroll() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const id = setTimeout(() => { gl.domElement.style.touchAction = 'pan-y' })
    return () => clearTimeout(id)
  }, [gl])
  return null
}

export default function Showroom({ active, color }) {
  const wrap = useRef()
  const inView = useInView(wrap)
  return (
    <div ref={wrap} className="canvas-fill">
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={DPR}
        camera={{ position: [5.6, 2.1, 7.2], fov: 30, near: 0.1, far: 100 }}
        gl={{ powerPreference: 'high-performance', antialias: !isMobile, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={['#0d1016']} />
        <fog attach="fog" args={['#0d1016', 12, 26]} />
        <Suspense fallback={null}>
          <Studio warm="#ffc58f" />
          {['hatchback', 'sedan', 'suv'].map((t) => (
            <DrivingCar key={t} type={t} active={active === t} color={color} />
          ))}
          <ContactShadows position={[0, 0.005, 0]} opacity={0.8} scale={30} blur={2.2} far={3} resolution={isMobile ? 256 : 512} frames={Infinity} />
          <mesh rotation-x={-Math.PI / 2}>
            <planeGeometry args={[80, 80]} />
            <MeshReflectorMaterial blur={isMobile ? [150, 40] : [300, 80]} resolution={isMobile ? 256 : 512} mixBlur={1} mixStrength={2} roughness={0.95}
              depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.4} color="#10141b" metalness={0.5} mirror={0.5} />
          </mesh>
          <OrbitControls
            makeDefault enablePan={false} enableZoom={false} target={[0, 0.75, 0]}
            minPolarAngle={0.95} maxPolarAngle={1.45} autoRotate autoRotateSpeed={0.5} enableDamping
          />
          <AllowPageScroll />
        </Suspense>
      </Canvas>
    </div>
  )
}
