import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as random from 'maath/random/dist/maath-random.esm'

function Stars(props) {
  const ref = useRef()
  const [sphere] = useMemo(() => [random.inSphere(new Float32Array(5000), { radius: 1.5 })], [])

  useFrame((state, delta) => {
    ref.current.rotation.x -= delta / 10
    ref.current.rotation.y -= delta / 15
    
    // React to mouse movement
    const mouse = state.mouse
    ref.current.rotation.x += mouse.y * 0.2
    ref.current.rotation.y += mouse.x * 0.2
  })

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled={false} {...props}>
        <PointMaterial
          transparent
          color="#00ff88"
          size={0.005}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  )
}

function FloatingCubes() {
  const groupRef = useRef()
  const cubeRefs = useRef([])
  
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const mouse = state.mouse
    
    // Group rotation influenced by mouse
    groupRef.current.rotation.x = Math.sin(time * 0.1) * 0.1 + mouse.y * 0.3
    groupRef.current.rotation.y = Math.sin(time * 0.15) * 0.1 + mouse.x * 0.3
    
    // Individual cube animations
    cubeRefs.current.forEach((cube, i) => {
      if (cube) {
        const offset = i * 0.1
        cube.rotation.x = Math.sin(time + offset) * 0.5
        cube.rotation.y = Math.cos(time + offset) * 0.5
        
        // React to mouse proximity
        const distance = Math.sqrt(
          Math.pow(cube.position.x - mouse.x * 5, 2) + 
          Math.pow(cube.position.y - mouse.y * 5, 2)
        )
        
        if (distance < 2) {
          const scale = 0.1 + (2 - distance) * 0.2
          cube.scale.lerp({ x: scale, y: scale, z: scale }, 0.1)
        } else {
          cube.scale.lerp({ x: 0.1, y: 0.1, z: 0.1 }, 0.1)
        }
      }
    })
  })

  const cubes = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      position: [
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      ],
      scale: Math.random() * 0.2 + 0.1,
      rotation: Math.random() * Math.PI * 2
    }))
  }, [])

  return (
    <group ref={groupRef}>
      {cubes.map((cube, i) => (
        <mesh 
          key={i} 
          position={cube.position} 
          scale={cube.scale}
          ref={(el) => (cubeRefs.current[i] = el)}
        >
          <boxGeometry />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#00ff88' : '#00aaff'}
            emissive={i % 2 === 0 ? '#00ff88' : '#00aaff'}
            emissiveIntensity={0.2}
            transparent
            opacity={0.3}
          />
        </mesh>
      ))}
    </group>
  )
}

export function ThreeBackground() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 1] }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#00ff88" />
        <pointLight position={[-10, -10, -10]} intensity={0.3} color="#00aaff" />
        <Stars />
        <FloatingCubes />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-dark/50 to-dark/80" />
    </div>
  )
}
