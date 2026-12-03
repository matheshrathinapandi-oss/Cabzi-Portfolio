import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/*
 * Procedural cars. Every body is a side profile (x = length, front is +x; y = up)
 * extruded across the width with a deep bevel, then re-welded so normals are
 * smooth and the clear-coat reflections flow like real paint.
 */
export const CAR_SPECS = {
  hatchback: {
    L: 1.92, w: 1.74, r: 0.32, xf: 1.2, xr: -1.2, ar: 0.42, sill: 0.28,
    top: [[1.94, 0.4], [1.97, 0.6], [1.88, 0.78], [1.4, 0.86], [0.85, 0.95], [-0.2, 0.98], [-1.0, 1.0], [-1.72, 1.0], [-1.93, 0.86], [-1.98, 0.6], [-1.86, 0.36]],
    cabin: [[0.86, 0.93], [0.38, 1.22], [-0.05, 1.43], [-0.6, 1.47], [-1.3, 1.46], [-1.72, 1.32], [-1.9, 1.0]],
    cabinBase: 0.9, roof: { x: -0.72, y: 1.45, len: 0.95 }, headY: 0.74, tailY: 0.9, pillar: -0.42,
  },
  sedan: {
    L: 2.25, w: 1.82, r: 0.34, xf: 1.42, xr: -1.32, ar: 0.44, sill: 0.3,
    top: [[2.27, 0.42], [2.29, 0.62], [2.18, 0.8], [1.7, 0.88], [0.95, 0.96], [0.0, 0.99], [-0.9, 1.0], [-1.6, 1.0], [-2.08, 0.97], [-2.27, 0.86], [-2.31, 0.6], [-2.16, 0.38]],
    cabin: [[0.95, 0.93], [0.45, 1.2], [0.05, 1.38], [-0.4, 1.43], [-0.88, 1.41], [-1.28, 1.2], [-1.64, 0.97]],
    cabinBase: 0.9, roof: { x: -0.43, y: 1.41, len: 0.66 }, headY: 0.73, tailY: 0.86, pillar: -0.32,
  },
  suv: {
    L: 2.35, w: 1.92, r: 0.4, xf: 1.5, xr: -1.42, ar: 0.52, sill: 0.38,
    top: [[2.37, 0.55], [2.41, 0.8], [2.32, 1.04], [1.8, 1.12], [1.05, 1.2], [0.0, 1.23], [-1.5, 1.24], [-2.2, 1.24], [-2.39, 1.1], [-2.41, 0.8], [-2.25, 0.48]],
    cabin: [[1.06, 1.17], [0.56, 1.48], [0.2, 1.73], [-0.5, 1.78], [-1.6, 1.78], [-2.1, 1.7], [-2.28, 1.24]],
    cabinBase: 1.12, roof: { x: -0.95, y: 1.76, len: 1.6 }, headY: 0.98, tailY: 1.12, pillar: -0.55, rails: true,
  },
}

const v2 = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y))

function smoothExtrude(shape, depth, bevelThickness, bevelSize) {
  let geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness, bevelSize,
    bevelSegments: 10, curveSegments: 72, steps: 1,
  })
  geo.translate(0, 0, -depth / 2)
  geo.deleteAttribute('uv')
  geo.deleteAttribute('normal')
  geo = mergeVertices(geo, 1e-4)
  geo.computeVertexNormals()
  return geo
}

function bodyGeometry(s) {
  const sh = new THREE.Shape()
  sh.moveTo(-s.L + 0.14, s.sill)
  sh.lineTo(s.xr - s.ar, s.sill)
  sh.absarc(s.xr, s.r, s.ar, Math.PI, 0, true)
  sh.lineTo(s.xf - s.ar, s.sill)
  sh.absarc(s.xf, s.r, s.ar, Math.PI, 0, true)
  sh.lineTo(s.L - 0.12, s.sill)
  sh.splineThru(v2(s.top))
  sh.closePath()
  return smoothExtrude(sh, s.w - 0.24, 0.12, 0.07)
}

function cabinGeometry(s) {
  const sh = new THREE.Shape()
  const [first] = s.cabin
  const last = s.cabin[s.cabin.length - 1]
  sh.moveTo(first[0], s.cabinBase)
  sh.splineThru(v2(s.cabin))
  sh.lineTo(last[0], s.cabinBase)
  sh.closePath()
  return smoothExtrude(sh, s.w * 0.8 - 0.14, 0.07, 0.05)
}

function tireGeometry(r) {
  const ri = r * 0.66
  const hw = r * 0.36
  const pts = [
    [ri, -hw], [r * 0.9, -hw * 1.04], [r * 0.985, -hw * 0.82], [r, -hw * 0.4],
    [r * 1.004, 0], [r, hw * 0.4], [r * 0.985, hw * 0.82], [r * 0.9, hw * 1.04], [ri, hw],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const g = new THREE.LatheGeometry(pts, 64)
  g.rotateX(Math.PI / 2)
  return g
}

function useCarMaterials(color) {
  return useMemo(() => ({
    paint: new THREE.MeshPhysicalMaterial({
      color, metalness: 0.55, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.25,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#07090d', metalness: 0.3, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 2,
    }),
    trim: new THREE.MeshStandardMaterial({ color: '#0c0d10', metalness: 0.3, roughness: 0.45 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#d9dde3', metalness: 1, roughness: 0.12 }),
    tire: new THREE.MeshStandardMaterial({ color: '#141416', metalness: 0, roughness: 0.88 }),
    rim: new THREE.MeshStandardMaterial({ color: '#b9bec6', metalness: 1, roughness: 0.22 }),
    rimDark: new THREE.MeshStandardMaterial({ color: '#2a2d33', metalness: 0.9, roughness: 0.35 }),
    disc: new THREE.MeshStandardMaterial({ color: '#6c7077', metalness: 1, roughness: 0.4 }),
    caliper: new THREE.MeshStandardMaterial({ color: '#E8892A', metalness: 0.3, roughness: 0.35 }),
    well: new THREE.MeshBasicMaterial({ color: '#030304' }),
    head: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff4e0', emissiveIntensity: 3, toneMapped: false }),
    tail: new THREE.MeshStandardMaterial({ color: '#5a0000', emissive: '#ff1a1a', emissiveIntensity: 2.4, toneMapped: false }),
    plate: new THREE.MeshStandardMaterial({ color: '#f4c20d', metalness: 0.1, roughness: 0.4 }),
  // color is applied (and animated) in useFrame, so materials are built once
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [])
}

function Wheel({ s, x, side, mats, spinRef }) {
  const tire = useMemo(() => tireGeometry(s.r), [s.r])
  const ri = s.r * 0.66
  const face = side * s.r * 0.2
  return (
    <group position={[x, s.r, side * (s.w / 2 - s.r * 0.3)]}>
      {/* caliper does not spin */}
      <mesh material={mats.caliper} position={[s.r * 0.32, s.r * 0.22, face * 0.4]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[s.r * 0.2, s.r * 0.42, s.r * 0.16]} />
      </mesh>
      <group ref={spinRef}>
        <mesh geometry={tire} material={mats.tire} />
        {/* barrel + brake disc */}
        <mesh material={mats.rimDark} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[ri * 0.98, ri * 0.98, s.r * 0.6, 40, 1, true]} />
        </mesh>
        <mesh material={mats.disc} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, face * 0.1]}>
          <cylinderGeometry args={[ri * 0.78, ri * 0.78, 0.025, 40]} />
        </mesh>
        {/* rim lip */}
        <mesh material={mats.rim} position={[0, 0, face]}>
          <torusGeometry args={[ri * 0.97, s.r * 0.035, 12, 48]} />
        </mesh>
        {/* 5 twin spokes */}
        {Array.from({ length: 5 }).map((_, i) => (
          <group key={i} rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[0, 0, face * 0.92]}>
            {[-0.12, 0.12].map((a) => (
              <mesh key={a} material={mats.rim} position={[0, ri * 0.52, 0]} rotation={[0, 0, a]}>
                <boxGeometry args={[s.r * 0.07, ri * 0.86, s.r * 0.09]} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh material={mats.rim} position={[0, 0, face * 0.98]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[ri * 0.24, ri * 0.28, s.r * 0.12, 24]} />
        </mesh>
        <mesh material={mats.trim} position={[0, 0, face * 1.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[ri * 0.12, ri * 0.12, 0.02, 20]} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * @param type      'hatchback' | 'sedan' | 'suv'
 * @param color     paint colour (animated towards when it changes)
 * @param speedRef  optional ref with { current: units/sec } -> wheel spin + body pitch
 * @param lightsRef optional ref with { current: { lights: 0..1 } } for headlight intensity
 * @param beams     add real spot lights from the headlights (hero only)
 */
export default function Car({ type = 'sedan', color = '#B45700', speedRef, lightsRef, beams = false, ...props }) {
  const s = CAR_SPECS[type]
  const mats = useCarMaterials(color)
  const body = useMemo(() => bodyGeometry(s), [s])
  const cabin = useMemo(() => cabinGeometry(s), [s])
  const target = useMemo(() => new THREE.Color(color), [color])
  const wheelRefs = [useRef(), useRef(), useRef(), useRef()]
  const bodyRef = useRef()
  const state = useRef({ angle: 0, lastSpeed: 0, pitch: 0 })
  const beamTargets = useMemo(() => [new THREE.Object3D(), new THREE.Object3D()], [])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    mats.paint.color.lerp(target, 1 - Math.pow(0.002, dt))
    const speed = speedRef ? speedRef.current : 0
    const st = state.current
    st.angle -= (speed * dt) / s.r
    for (const w of wheelRefs) if (w.current) w.current.rotation.z = st.angle
    // braking dips the nose, accelerating squats the tail
    const accel = dt > 0 ? (speed - st.lastSpeed) / dt : 0
    st.lastSpeed = speed
    const pitchTarget = THREE.MathUtils.clamp(accel * 0.0035, -0.035, 0.035)
    st.pitch += (pitchTarget - st.pitch) * (1 - Math.pow(0.02, dt))
    if (bodyRef.current) {
      bodyRef.current.rotation.z = st.pitch
      bodyRef.current.position.y = Math.abs(speed) > 0.05 ? Math.sin(performance.now() * 0.02) * 0.002 : 0
    }
    const l = lightsRef ? lightsRef.current.lights : 1
    mats.head.emissiveIntensity = 0.15 + l * 3.2
  })

  const hz = s.w / 2 - 0.32
  const cabinW = s.w * 0.8

  return (
    <group {...props}>
      {/* dark wheel wells visible through the arches */}
      {[s.xf, s.xr].map((x) => (
        <mesh key={x} material={mats.well} position={[x, s.r, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[s.ar - 0.03, s.ar - 0.03, s.w - 0.12, 32]} />
        </mesh>
      ))}

      <group ref={bodyRef}>
        <mesh geometry={body} material={mats.paint} />
        <mesh geometry={cabin} material={mats.glass} />

        {/* painted roof panel over the glasshouse */}
        <RoundedBox args={[s.roof.len, 0.06, cabinW - 0.1]} radius={0.025} smoothness={4}
          position={[s.roof.x, s.roof.y + 0.035, 0]} material={mats.paint} />
        {s.rails && [-1, 1].map((z) => (
          <RoundedBox key={z} args={[s.roof.len * 0.9, 0.04, 0.04]} radius={0.015}
            position={[s.roof.x, s.roof.y + 0.12, z * (cabinW / 2 - 0.12)]} material={mats.chrome} />
        ))}

        {/* B-pillars + door seams */}
        {[-1, 1].map((z) => (
          <group key={z}>
            <mesh material={mats.trim} position={[s.pillar, (s.cabinBase + s.roof.y) / 2 + 0.02, z * (cabinW / 2 + 0.005)]}>
              <boxGeometry args={[0.09, s.roof.y - s.cabinBase, 0.012]} />
            </mesh>
            <mesh material={mats.trim} position={[s.pillar, (s.sill + s.cabinBase) / 2 + 0.04, z * (s.w / 2 + 0.002)]}>
              <boxGeometry args={[0.008, s.cabinBase - s.sill - 0.12, 0.006]} />
            </mesh>
            {/* door handles */}
            {[s.pillar + 0.5, s.pillar - 0.45].map((hx) => (
              <RoundedBox key={hx} args={[0.17, 0.035, 0.03]} radius={0.012}
                position={[hx, s.cabinBase - 0.09, z * (s.w / 2 + 0.004)]} material={mats.chrome} />
            ))}
            {/* side mirror */}
            <group position={[s.cabin[0][0] - 0.2, s.cabinBase + 0.1, z * (s.w / 2 + 0.06)]}>
              <RoundedBox args={[0.16, 0.12, 0.16]} radius={0.04} material={mats.paint} />
              <mesh material={mats.trim} position={[0.03, -0.06, -z * 0.06]}>
                <boxGeometry args={[0.06, 0.03, 0.08]} />
              </mesh>
            </group>
            {/* lower sill trim */}
            <mesh material={mats.trim} position={[(s.xf + s.xr) / 2, s.sill + 0.03, z * (s.w / 2 - 0.01)]}>
              <boxGeometry args={[s.xf - s.xr - s.ar * 2 - 0.05, 0.06, 0.03]} />
            </mesh>
          </group>
        ))}

        {/* headlights */}
        {[-1, 1].map((z) => (
          <group key={z}>
            <RoundedBox args={[0.08, 0.075, 0.42]} radius={0.03} position={[s.L + 0.025, s.headY, z * hz]} material={mats.head} />
            <mesh material={mats.chrome} position={[s.L + 0.005, s.headY - 0.07, z * hz]}>
              <boxGeometry args={[0.04, 0.012, 0.4]} />
            </mesh>
          </group>
        ))}
        {/* grille + front plate (yellow, as on Indian taxis) */}
        <RoundedBox args={[0.06, 0.15, s.w * 0.5]} radius={0.03} position={[s.L + 0.045, s.sill + 0.22, 0]} material={mats.trim} />
        <mesh material={mats.plate} position={[s.L + 0.085, s.sill + 0.2, 0]}>
          <boxGeometry args={[0.015, 0.11, 0.42]} />
        </mesh>
        {/* full-width tail light bar */}
        <RoundedBox args={[0.05, 0.06, s.w - 0.34]} radius={0.02} position={[-s.L - 0.055, s.tailY, 0]} material={mats.tail} />
        <mesh material={mats.plate} position={[-s.L - 0.075, s.sill + 0.28, 0]}>
          <boxGeometry args={[0.015, 0.11, 0.42]} />
        </mesh>
        <RoundedBox args={[0.06, 0.1, s.w * 0.7]} radius={0.03} position={[-s.L - 0.02, s.sill + 0.08, 0]} material={mats.trim} />

        {beams && [-1, 1].map((z, i) => (
          <group key={z}>
            <primitive object={beamTargets[i]} position={[s.L + 6, 0, z * hz * 1.6]} />
            <spotLight position={[s.L + 0.1, s.headY, z * hz]} target={beamTargets[i]}
              angle={0.42} penumbra={0.8} intensity={30} distance={14} decay={1.6} color="#fff1dc" />
          </group>
        ))}
      </group>

      <Wheel s={s} x={s.xf} side={1} mats={mats} spinRef={wheelRefs[0]} />
      <Wheel s={s} x={s.xf} side={-1} mats={mats} spinRef={wheelRefs[1]} />
      <Wheel s={s} x={s.xr} side={1} mats={mats} spinRef={wheelRefs[2]} />
      <Wheel s={s} x={s.xr} side={-1} mats={mats} spinRef={wheelRefs[3]} />
    </group>
  )
}
