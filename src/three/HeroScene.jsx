import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Html, MeshReflectorMaterial, Sparkles } from '@react-three/drei'
import Person from './Person.jsx'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import gsap from 'gsap'
import Car from './Car.jsx'
import Studio from './Studio.jsx'
import useInView from '../hooks/useInView.js'
import { DPR, TEX, isMobile } from '../perf.js'
import { markSceneReady, onReveal } from '../loader.js'

const BG = '#090b10'

/** Camera: GSAP intro dolly, then scroll orbits it round the car, mouse adds parallax */
function Rig({ intro, mouse }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3())
  const scroll = useRef(0)
  useFrame((state, delta) => {
    const mobile = size.width < 900
    // ease toward the scroll position so touch scrolling doesn't make the camera jump
    const target = THREE.MathUtils.clamp(window.scrollY / window.innerHeight, 0, 1)
    scroll.current = THREE.MathUtils.damp(scroll.current, target, 6, delta)
    const p = scroll.current
    const t = intro.current.t
    const e = state.clock.elapsedTime
    const angle = THREE.MathUtils.lerp(-1.25, 0.95, t) + p * 1.1 + mouse.current.x * 0.12 + Math.sin(e * 0.12) * 0.05
    const dist = THREE.MathUtils.lerp(18, mobile ? 13 : 13.5, t) - p * 2.5
    const height = THREE.MathUtils.lerp(0.5, 1.9, t) + mouse.current.y * 0.35 + p * 1.2
    camera.position.set(Math.sin(angle) * dist, height, Math.cos(angle) * dist)
    look.current.set(0, mobile ? 2.4 : 0.7, 0)
    camera.lookAt(look.current)
    // shift the frame so the car sits right of the copy on desktop
    const offset = mobile ? 0 : -5.5
    if (camera.filmOffset !== offset) {
      camera.filmOffset = offset
      camera.updateProjectionMatrix()
    }
  })
  return null
}

function Stage({ mouse }) {
  const intro = useRef({ t: 0, lights: 0 })
  const wave = useRef(0)
  const bubble = useRef()
  useEffect(() => {
    let tl, waveTl
    // the intro (camera dolly + headlight ignition) starts as the preloader slides away
    const offReveal = onReveal(() => {
      tl = gsap.timeline({ delay: 0.15 })
      tl.to(intro.current, { t: 1, duration: 3, ease: 'power3.out' })
      // headlights flicker on like a real ignition
      tl.to(intro.current, {
        keyframes: [
          { lights: 1, duration: 0.05 }, { lights: 0.1, duration: 0.08 },
          { lights: 0.9, duration: 0.05 }, { lights: 0.3, duration: 0.12 }, { lights: 1, duration: 0.3 },
        ],
      }, 1.4)
      // the driver waves hello every few seconds once the car is lit
      waveTl = gsap.timeline({ delay: 2.6, repeat: -1, repeatDelay: 2.4 })
      waveTl.to(wave, { current: 1, duration: 0.45, ease: 'back.out(2)' })
        .to(wave, { current: 0, duration: 0.5, ease: 'power2.inOut' }, '+=2.6')
    })
    return () => { offReveal(); tl?.kill(); waveTl?.kill() }
  }, [wave])

  // tell the preloader once the scene has actually drawn a few frames
  const frames = useRef(0)
  useFrame(() => {
    if (frames.current < 3 && ++frames.current === 3) markSceneReady()
  })

  useFrame(() => {
    if (!bubble.current) return
    const show = wave.current > 0.4
    bubble.current.classList.toggle('is-on', show)
  })

  return (
    <>
      <Rig intro={intro} mouse={mouse} />
      <Studio />
      <ambientLight intensity={0.15} />
      <Car type="sedan" color="#B45700" lightsRef={intro} beams rotation-y={0.35} />
      <Person shirt="#F3F4F6" pants="#1F2937" cap="#B45700" waveRef={wave} position={[-1.7, 0, 2.0]} rotation-y={0.75} />
      <Html position={[-1.7, 2.25, 2.0]} center zIndexRange={[5, 0]}>
        <div ref={bubble} className="speech">
          <strong>Almost here!</strong> See you soon.
        </div>
      </Html>
      <ContactShadows position={[0, 0.005, 0]} opacity={0.85} scale={12} blur={2.4} far={3} resolution={TEX} color="#000000" />
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[80, 80]} />
        <MeshReflectorMaterial
          blur={isMobile ? [200, 60] : [400, 120]} resolution={TEX} mixBlur={1} mixStrength={3} roughness={0.9}
          depthScale={1.1} minDepthThreshold={0.4} maxDepthThreshold={1.4}
          color="#0c0f15" metalness={0.6} mirror={0.6}
        />
      </mesh>
      <Sparkles count={isMobile ? 30 : 70} scale={[16, 4, 16]} position={[0, 2, 0]} size={2.2} speed={0.25} opacity={0.35} color="#ffb36b" />
      <EffectComposer disableNormalPass multisampling={isMobile ? 0 : 4}>
        <Bloom luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.9} mipmapBlur />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
      </EffectComposer>
    </>
  )
}

export default function HeroScene() {
  const wrap = useRef()
  const inView = useInView(wrap, '0px')
  const mouse = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e) => {
      gsap.to(mouse.current, {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
        duration: 1.4, ease: 'power3.out', overwrite: true,
      })
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div ref={wrap} className="canvas-fill">
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={DPR}
        camera={{ position: [8, 2, 9], fov: 32, near: 0.1, far: 100 }}
        gl={{ powerPreference: 'high-performance', antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <color attach="background" args={[BG]} />
        <fog attach="fog" args={[BG, 13, 30]} />
        <Suspense fallback={null}>
          <Stage mouse={mouse} />
        </Suspense>
      </Canvas>
    </div>
  )
}
