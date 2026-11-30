import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Edges, OrbitControls, RoundedBox } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'

type AxisName = 'x' | 'y' | 'z'

function Axis({ axis, color }: { axis: AxisName; color: string }) {
  const rotation: [number, number, number] = axis === 'x'
    ? [0, 0, -Math.PI / 2]
    : axis === 'z'
      ? [Math.PI / 2, 0, 0]
      : [0, 0, 0]

  return (
    <group rotation={rotation}>
      <mesh position={[0, 1.34, 0]}>
        <cylinderGeometry args={[.018, .018, 1.18, 12]} />
        <meshStandardMaterial color={color} metalness={.25} roughness={.35} />
      </mesh>
      <mesh position={[0, 1.98, 0]}>
        <coneGeometry args={[.075, .20, 20]} />
        <meshStandardMaterial color={color} metalness={.2} roughness={.3} />
      </mesh>
      <mesh position={[0, 2.18, 0]}>
        <sphereGeometry args={[.045, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}

function AttitudeCube({ roll, pitch, yaw }: { roll: number; pitch: number; yaw: number }) {
  const cube = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!cube.current) return
    cube.current.rotation.x = THREE.MathUtils.damp(cube.current.rotation.x, THREE.MathUtils.degToRad(pitch), 5, delta)
    cube.current.rotation.y = THREE.MathUtils.damp(cube.current.rotation.y, THREE.MathUtils.degToRad(yaw), 5, delta)
    cube.current.rotation.z = THREE.MathUtils.damp(cube.current.rotation.z, THREE.MathUtils.degToRad(roll), 5, delta)
  })

  return (
    <group ref={cube} rotation={[0, 0, 0]}>
      <RoundedBox args={[1.75, 1.75, 1.75]} radius={.12} smoothness={5} castShadow receiveShadow>
        <meshPhysicalMaterial color="#e8edf3" roughness={.24} metalness={.38} clearcoat={.55} clearcoatRoughness={.24} />
        <Edges threshold={15} color="#7f8b99" />
      </RoundedBox>

      <RoundedBox args={[1.12, .045, .76]} radius={.07} position={[0, .89, 0]}>
        <meshPhysicalMaterial color="#ffffff" roughness={.18} metalness={.2} clearcoat={.6} />
      </RoundedBox>
      <RoundedBox args={[.62, .055, .28]} radius={.05} position={[0, .925, 0]}>
        <meshStandardMaterial color="#0a84ff" roughness={.25} metalness={.3} />
      </RoundedBox>

      <mesh position={[0, 0, .886]}>
        <circleGeometry args={[.28, 40]} />
        <meshPhysicalMaterial color="#15202d" roughness={.18} metalness={.55} clearcoat={.8} />
      </mesh>
      <mesh position={[0, 0, .895]}>
        <circleGeometry args={[.13, 32]} />
        <meshPhysicalMaterial color="#0a84ff" roughness={.12} metalness={.25} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0, .901]}>
        <circleGeometry args={[.055, 24]} />
        <meshBasicMaterial color="#c9eaff" />
      </mesh>

      {Array.from({ length: 4 }, (_, index) => (
        <RoundedBox key={index} args={[.035, .10, .58]} radius={.015} position={[.89, (index - 1.5) * .19, 0]}>
          <meshStandardMaterial color="#7e8b9a" metalness={.45} roughness={.35} />
        </RoundedBox>
      ))}

      <Axis axis="x" color="#ff5f57" />
      <Axis axis="y" color="#28c840" />
      <Axis axis="z" color="#0a84ff" />
    </group>
  )
}

export default function AttitudeCube3D({ roll, pitch, yaw }: { roll: number; pitch: number; yaw: number }) {
  return (
    <div className="attitude-cube" data-testid="attitude-cube-3d">
      <Canvas
        shadows
        dpr={[1, 1.6]}
        camera={{ position: [2.1, 3.4, -5.8], fov: 32, near: .1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        role="img"
        aria-label={`三维姿态立方体，Roll ${roll} 度，Pitch ${pitch} 度，Yaw ${yaw} 度，拖动旋转查看`}
        fallback={<div className="webgl-fallback">当前设备不支持 WebGL。</div>}
      >
        <color attach="background" args={['#f7f9fc']} />
        <ambientLight intensity={.95} />
        <hemisphereLight args={['#edf6ff', '#a8b1bd', 1.15]} />
        <directionalLight
          castShadow
          position={[4, 7, 5]}
          intensity={2.0}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={20}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
        />
        <directionalLight position={[-4, 2, -3]} intensity={.75} color="#bfdcff" />
        <AttitudeCube roll={roll} pitch={pitch} yaw={yaw} />
        <gridHelper args={[10, 20, '#d5dde7', '#e9edf2']} position={[0, -1.28, 0]} />
        <ContactShadows position={[0, -1.26, 0]} opacity={.25} scale={8} blur={2.5} far={4} resolution={256} color="#64748b" />
        <OrbitControls
          makeDefault
          target={[0, .25, 0]}
          enablePan={false}
          enableDamping
          dampingFactor={.08}
          minDistance={5}
          maxDistance={9}
          minPolarAngle={.35}
          maxPolarAngle={1.45}
          rotateSpeed={.7}
          zoomSpeed={.65}
        />
      </Canvas>
      <div className="axis-legend"><span className="x">X</span><span className="y">Y</span><span className="z">Z</span></div>
      <span className="cube-hint">拖动查看姿态</span>
    </div>
  )
}
