import { Environment, Lightformer } from '@react-three/drei'

/** Local studio lighting (no HDR download): soft boxes + warm rim strips */
export default function Studio({ warm = '#ffb36b', intensity = 1 }) {
  return (
    <Environment resolution={512} frames={1}>
      <Lightformer form="rect" intensity={2.2 * intensity} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 4, 1]} />
      <Lightformer form="rect" intensity={1.2 * intensity} position={[0, 6, -4]} rotation-x={Math.PI / 2} scale={[14, 1, 1]} />
      <Lightformer form="rect" intensity={3 * intensity} color={warm} position={[-7, 1.4, 0]} rotation-y={Math.PI / 2} scale={[12, 0.9, 1]} />
      <Lightformer form="rect" intensity={2 * intensity} position={[7, 2.2, 1]} rotation-y={-Math.PI / 2} scale={[12, 1.2, 1]} />
      <Lightformer form="rect" intensity={1.4 * intensity} position={[0, 1.5, 8]} scale={[10, 1.5, 1]} />
      <Lightformer form="ring" intensity={2.5 * intensity} color="#ffffff" position={[2, 4, -8]} scale={3} />
    </Environment>
  )
}
