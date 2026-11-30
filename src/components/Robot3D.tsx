import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'

const screws: [number, number, number][] = [
  [-1.38, 1.24, -1.67], [1.38, 1.24, -1.67],
  [-1.38, 1.24, 1.67], [1.38, 1.24, 1.67],
]

function Wheel({ side, running }: { side: -1 | 1; running: boolean }) {
  const wheel = useRef<THREE.Group>(null)
  const treads = Array.from({ length: 20 }, (_, index) => (index / 20) * Math.PI * 2)

  useFrame((_, delta) => {
    if (running && wheel.current) wheel.current.rotation.x -= delta * 2.4 * side
  })

  return (
    <group ref={wheel} position={[side * 1.93, .72, .18]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[.73, .73, .48, 48]} />
        <meshStandardMaterial color="#20242a" roughness={.72} metalness={.08} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[.43, .43, .505, 40]} />
        <meshStandardMaterial color="#aab3bd" roughness={.26} metalness={.82} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[.23, .23, .52, 32]} />
        <meshStandardMaterial color="#3f4853" roughness={.3} metalness={.7} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[.085, .085, .535, 24]} />
        <meshStandardMaterial color="#0a84ff" roughness={.25} metalness={.4} />
      </mesh>
      {treads.map((angle) => (
        <mesh
          key={angle}
          position={[0, Math.cos(angle) * .72, Math.sin(angle) * .72]}
          rotation={[angle, 0, 0]}
          castShadow
        >
          <boxGeometry args={[.53, .12, .20]} />
          <meshStandardMaterial color="#343a42" roughness={.82} />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2
        return (
          <mesh key={angle} position={[side * .26, Math.cos(angle) * .31, Math.sin(angle) * .31]}>
            <sphereGeometry args={[.035, 12, 12]} />
            <meshStandardMaterial color="#e9eef3" metalness={.8} roughness={.2} />
          </mesh>
        )
      })}
    </group>
  )
}

function VentBank() {
  return (
    <group position={[0, 1.23, 1.25]}>
      {Array.from({ length: 9 }, (_, index) => (index - 4) * .17).map((x) => (
        <RoundedBox key={x} args={[.07, .035, .40]} radius={.025} position={[x, 0, 0]}>
          <meshStandardMaterial color="#454c55" roughness={.5} metalness={.35} />
        </RoundedBox>
      ))}
    </group>
  )
}

function Chassis({ running }: { running: boolean }) {
  const body = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (body.current) {
      const target = running ? Math.sin(clock.elapsedTime * .55) * .035 : 0
      body.current.rotation.z = THREE.MathUtils.lerp(body.current.rotation.z, target, .04)
    }
  })

  return (
    <group ref={body} rotation={[0, 0, 0]} position={[0, -.12, 0]}>
      <Wheel side={-1} running={running} />
      <Wheel side={1} running={running} />

      <RoundedBox args={[3.22, .35, 3.80]} radius={.22} smoothness={5} position={[0, .58, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#30363e" roughness={.36} metalness={.55} />
      </RoundedBox>
      <RoundedBox args={[3.48, .48, 4.05]} radius={.32} smoothness={6} position={[0, .91, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#f4f6f8" roughness={.28} metalness={.22} />
      </RoundedBox>
      <RoundedBox args={[3.12, .13, 3.56]} radius={.25} smoothness={5} position={[0, 1.18, 0]} castShadow>
        <meshPhysicalMaterial color="#242a31" roughness={.28} metalness={.45} clearcoat={.35} clearcoatRoughness={.3} />
      </RoundedBox>

      <RoundedBox args={[2.18, .18, 1.88]} radius={.24} smoothness={5} position={[0, 1.32, -.22]} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={.2} metalness={.18} />
      </RoundedBox>
      <RoundedBox args={[1.73, .10, 1.35]} radius={.18} smoothness={4} position={[0, 1.45, -.25]} castShadow>
        <meshPhysicalMaterial color="#e5f1fc" roughness={.2} metalness={.15} clearcoat={.7} />
      </RoundedBox>

      <group position={[-.52, 1.54, -.42]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[.18, .18, .10, 32]} />
          <meshStandardMaterial color="#0a84ff" metalness={.35} roughness={.22} />
        </mesh>
        <mesh position={[0, .065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[.075, .075, .12, 24]} />
          <meshPhysicalMaterial color="#b9e2ff" roughness={.05} transmission={.25} clearcoat={1} />
        </mesh>
      </group>

      {Array.from({ length: 3 }, (_, index) => (
        <RoundedBox key={index} args={[.67 - index * .09, .035, .065]} radius={.025} position={[.32, 1.515, -.56 + index * .20]}>
          <meshStandardMaterial color="#8c99a8" roughness={.42} metalness={.4} />
        </RoundedBox>
      ))}

      <VentBank />

      <RoundedBox args={[1.18, .07, .16]} radius={.06} position={[0, 1.28, 1.66]}>
        <meshStandardMaterial color="#424a54" roughness={.4} metalness={.5} />
      </RoundedBox>

      {screws.map((position, index) => (
        <group key={index} position={position}>
          <mesh>
            <cylinderGeometry args={[.065, .065, .045, 20]} />
            <meshStandardMaterial color={index < 2 ? (index === 0 ? '#30d158' : '#0a84ff') : '#c4ccd5'} metalness={.72} roughness={.22} />
          </mesh>
          <mesh position={[0, .026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[.024, 12]} />
            <meshBasicMaterial color="#f5f7fa" />
          </mesh>
        </group>
      ))}

      <group position={[0, 1.12, -2.10]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[.035, .035, .32, 16]} />
          <meshStandardMaterial color="#0a84ff" />
        </mesh>
        <mesh position={[0, .22, 0]}>
          <coneGeometry args={[.12, .25, 24]} />
          <meshStandardMaterial color="#0a84ff" />
        </mesh>
      </group>
    </group>
  )
}

export default function Robot3D({ running }: { running: boolean }) {
  return (
    <div className="robot-3d" data-testid="robot-3d">
      <Canvas
        shadows
        dpr={[1, 1.6]}
        camera={{ position: [3.5, 4.2, -8], fov: 30, near: .1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        role="img"
        aria-label="可交互的双轮底盘三维模型，拖动旋转，滚轮缩放"
        fallback={<div className="webgl-fallback">当前设备不支持 WebGL，无法显示 3D 底盘。</div>}
      >
        <color attach="background" args={['#ffffff']} />
        <fog attach="fog" args={['#ffffff', 13, 32]} />
        <ambientLight intensity={.8} />
        <hemisphereLight args={['#eaf4ff', '#a8b0bc', 1.0]} />
        <directionalLight
          castShadow
          position={[4, 8, 5]}
          intensity={1.8}
          color="#ffffff"
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={25}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
          shadow-bias={-.0004}
        />
        <directionalLight position={[-5, 3, -4]} intensity={.7} color="#c4ddff" />
        <Chassis running={running} />
        <ContactShadows position={[0, -.045, 0]} opacity={.28} scale={10} blur={2.8} far={4.5} resolution={512} color="#627086" />
        <OrbitControls
          makeDefault
          target={[0, .70, 0]}
          enablePan={false}
          enableDamping
          dampingFactor={.07}
          minDistance={6.4}
          maxDistance={12}
          minPolarAngle={.42}
          maxPolarAngle={1.40}
          rotateSpeed={.65}
          zoomSpeed={.7}
        />
      </Canvas>
      <div className="scene-hint"><span className="mouse-icon" />拖动旋转 · 滚轮缩放</div>
      <span className="dimension-tag">GUGA · DUAL DRIVE</span>
    </div>
  )
}
