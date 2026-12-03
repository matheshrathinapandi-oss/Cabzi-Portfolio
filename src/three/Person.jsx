import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

/**
 * Stylised low-poly person. Faces +z. Optional waveRef ({ current: 0..1 })
 * raises the right arm and waves; walkRef ({ current: 0..1 }) swings legs/arms.
 */
export default function Person({
  shirt = '#ffffff', pants = '#1f2937', skin = '#8d5524', hair = '#1b1410',
  cap = null, waveRef, walkRef, phone = false, ...props
}) {
  const mats = useMemo(() => ({
    shirt: new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.7 }),
    pants: new THREE.MeshStandardMaterial({ color: pants, roughness: 0.8 }),
    skin: new THREE.MeshStandardMaterial({ color: skin, roughness: 0.6 }),
    hair: new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 }),
    shoe: new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.6 }),
    cap: new THREE.MeshStandardMaterial({ color: cap || '#B45700', roughness: 0.5 }),
    phone: new THREE.MeshStandardMaterial({ color: '#0b0b0d', roughness: 0.3, metalness: 0.5 }),
  }), [shirt, pants, skin, hair, cap])

  const root = useRef()
  const rArm = useRef()
  const rFore = useRef()
  const lArm = useRef()
  const lLeg = useRef()
  const rLeg = useRef()
  const head = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const wave = waveRef ? waveRef.current : 0
    const walk = walkRef ? walkRef.current : 0
    // breathing / idle sway
    if (root.current) root.current.position.y = Math.sin(t * 2) * 0.006 + Math.abs(Math.sin(t * 9)) * 0.03 * walk
    if (head.current) head.current.rotation.y = Math.sin(t * 0.7) * 0.12 * (1 - wave)
    const swing = Math.sin(t * 9) * 0.5 * walk
    if (lLeg.current) lLeg.current.rotation.x = swing
    if (rLeg.current) rLeg.current.rotation.x = -swing
    if (lArm.current) {
      lArm.current.rotation.x = -swing * 0.8
      lArm.current.rotation.z = phone ? 0 : -0.08
    }
    if (rArm.current) {
      rArm.current.rotation.z = THREE.MathUtils.lerp(0.08, 2.55 + Math.sin(t * 9) * 0.28, wave)
      rArm.current.rotation.x = swing * 0.8 * (1 - wave)
    }
    if (rFore.current) rFore.current.rotation.z = Math.sin(t * 9 + 0.6) * 0.35 * wave
  })

  return (
    <group {...props}>
      <group ref={root}>
        {/* legs */}
        {[[-0.09, lLeg], [0.09, rLeg]].map(([x, ref]) => (
          <group key={x} ref={ref} position={[x, 0.82, 0]}>
            <mesh material={mats.pants} position={[0, -0.38, 0]}>
              <capsuleGeometry args={[0.075, 0.6, 6, 12]} />
            </mesh>
            <mesh material={mats.shoe} position={[0, -0.78, 0.05]}>
              <boxGeometry args={[0.12, 0.08, 0.24]} />
            </mesh>
          </group>
        ))}
        {/* torso */}
        <mesh material={mats.shirt} position={[0, 1.12, 0]}>
          <capsuleGeometry args={[0.19, 0.38, 6, 16]} />
        </mesh>
        {/* neck + head */}
        <mesh material={mats.skin} position={[0, 1.47, 0]}>
          <cylinderGeometry args={[0.055, 0.06, 0.1, 12]} />
        </mesh>
        <group ref={head} position={[0, 1.62, 0]}>
          <mesh material={mats.skin}>
            <sphereGeometry args={[0.135, 24, 24]} />
          </mesh>
          <mesh material={mats.hair} position={[0, 0.03, -0.015]} scale={[1.04, 0.9, 1.04]}>
            <sphereGeometry args={[0.135, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2.1]} />
          </mesh>
          {/* eyes + smile */}
          {[-0.045, 0.045].map((x) => (
            <mesh key={x} material={mats.hair} position={[x, 0.01, 0.125]}>
              <sphereGeometry args={[0.014, 8, 8]} />
            </mesh>
          ))}
          <mesh material={mats.hair} position={[0, -0.05, 0.12]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.035, 0.008, 6, 16, Math.PI]} />
          </mesh>
          {cap && (
            <group position={[0, 0.07, 0]}>
              <mesh material={mats.cap}>
                <sphereGeometry args={[0.142, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
              <mesh material={mats.cap} position={[0, 0, 0.14]} rotation={[0.12, 0, 0]}>
                <boxGeometry args={[0.22, 0.015, 0.12]} />
              </mesh>
            </group>
          )}
        </group>
        {/* arms: pivot at the shoulders */}
        <group ref={lArm} position={[-0.25, 1.36, 0]}>
          <mesh material={mats.shirt} position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.06, 0.2, 4, 10]} />
          </mesh>
          <group position={[0, -0.3, 0]} rotation={phone ? [-1.3, 0, 0.35] : [0, 0, 0]}>
            <mesh material={mats.skin} position={[0, -0.13, 0]}>
              <capsuleGeometry args={[0.05, 0.2, 4, 10]} />
            </mesh>
            {phone && (
              <mesh material={mats.phone} position={[0.02, -0.28, 0.02]} rotation={[0, 0, 0]}>
                <boxGeometry args={[0.07, 0.13, 0.012]} />
              </mesh>
            )}
          </group>
        </group>
        <group ref={rArm} position={[0.25, 1.36, 0]}>
          <mesh material={mats.shirt} position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.06, 0.2, 4, 10]} />
          </mesh>
          <group ref={rFore} position={[0, -0.3, 0]}>
            <mesh material={mats.skin} position={[0, -0.13, 0]}>
              <capsuleGeometry args={[0.05, 0.2, 4, 10]} />
            </mesh>
            <mesh material={mats.skin} position={[0, -0.3, 0]}>
              <sphereGeometry args={[0.06, 12, 12]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}
