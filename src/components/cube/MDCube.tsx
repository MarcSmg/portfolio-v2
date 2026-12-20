"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Center, useGLTF } from '@react-three/drei'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { buildEdgeData, fixWinding } from './inkLines'

const MODEL_URL = '/models/MDCube.glb'
const INK = '#14112b'
const LINE_WIDTH = 1.6  // px
const CREASE_DEG = 40   // faces meeting sharper than this get a line
const SPIN_SPEED = 0.6  // cube spin, radians per second (Y axis)

// 3-step gradient for cel shading
function makeGradient() {
  const t = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 180, 180, 180, 255, 255, 255, 255, 255]), 3, 1)
  t.minFilter = t.magFilter = THREE.NearestFilter
  t.needsUpdate = true
  return t
}

// Contour + crease lines in one LineSegments2. Creases never change; the contour
// is re-traced whenever the camera's position relative to the cube changes
// (i.e. every frame while it spins).
function InkLines({ meshes }: { meshes: THREE.Mesh[] }) {
  const data = useMemo(() => buildEdgeData(meshes), [meshes])
  const cos = Math.cos(THREE.MathUtils.degToRad(CREASE_DEG))
  const line = useMemo(() => {
    const mat = new LineMaterial({ color: INK, linewidth: LINE_WIDTH, worldUnits: false })
    mat.toneMapped = false
    return new LineSegments2(new LineSegmentsGeometry(), mat)
  }, [])
  const tmpRef = useRef({ cam: new THREE.Vector3(), inv: new THREE.Matrix4(), v: new THREE.Vector3(), last: '' })

  useEffect(() => () => { line.geometry.dispose(); line.material.dispose() }, [line])

  useFrame(({ camera, size }) => {
    const tmp = tmpRef.current
    // `resolution` is exposed as an accessor on three's own LineMaterial but only as a
    // uniform on three-stdlib's copy (which the bundler can resolve to via drei).
    const mat = line.material as LineMaterial & {
      uniforms?: { resolution?: { value: THREE.Vector2 } }
    }
    if (mat.resolution) mat.resolution.set(size.width, size.height)
    else mat.uniforms?.resolution?.value.set(size.width, size.height)
    tmp.inv.copy(line.matrixWorld).invert()
    tmp.cam.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(tmp.inv)
    const sig = tmp.cam.toArray().map(x => x.toFixed(4)).join()
    if (sig === tmp.last) return
    tmp.last = sig
    const arr: number[] = []
    for (const e of data) {
      const crease = e.dot < cos
      const contour = !crease &&
        (e.n1.dot(tmp.v.subVectors(tmp.cam, e.c1)) > 0) !== (e.n2.dot(tmp.v.subVectors(tmp.cam, e.c2)) > 0)
      if (crease || contour) arr.push(e.a.x, e.a.y, e.a.z, e.b.x, e.b.y, e.b.z)
    }
    line.geometry.dispose()
    line.geometry = new LineSegmentsGeometry()
    if (arr.length) line.geometry.setPositions(arr)
  })

  return <primitive object={line} />
}

// Attaches children to an object inside the loaded scene, so they follow its animation
function Attach({ target, children }: { target: THREE.Object3D; children: React.ReactNode }) {
  const group = useMemo(() => new THREE.Group(), [])
  useEffect(() => {
    target.add(group)
    return () => { target.remove(group) }
  }, [target, group])
  return <primitive object={group}>{children}</primitive>
}

function Model() {
  const gltf = useGLTF(MODEL_URL)
  const gradient = useMemo(() => makeGradient(), [])

  const { meshes, parent, fit, scene } = useMemo(() => {
    // useGLTF caches by URL, so every <MDCube> on the page shares the same gltf.scene.
    // Clone it per instance — otherwise each mount steals the object from whichever
    // other cube attached it first (an Object3D can only have one parent).
    const scene = gltf.scene.clone(true)
    scene.updateMatrixWorld(true)
    const list: THREE.Mesh[] = []
    scene.traverse(o => { if ((o as THREE.Mesh).isMesh) list.push(o as THREE.Mesh) })
    list.forEach(m => {
      fixWinding(m.geometry)
      const src = m.material as THREE.MeshStandardMaterial
      m.material = new THREE.MeshToonMaterial({
        color: src.color, gradientMap: gradient,
        ...(src.map ? { map: src.map } : {}),
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      })
    })
    const sphere = new THREE.Box3().setFromObject(scene).getBoundingSphere(new THREE.Sphere())
    return { meshes: list, parent: list[0]?.parent ?? scene, fit: 1.6 / (sphere.radius || 1), scene }
  }, [gltf, gradient])

  const groupRef = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const g = groupRef.current
    if (g) g.rotation.y += dt * SPIN_SPEED
  })

  return (
    <group ref={groupRef} scale={fit}>
      <Center>
        <primitive object={scene} />
      </Center>
      <Attach target={parent}>
        <InkLines meshes={meshes} />
      </Attach>
    </group>
  )
}

useGLTF.preload(MODEL_URL)

export default function MDCube({ className = '' }: { className?: string }) {
  // Only render while the cube is on screen: off-screen, the canvas would keep drawing and
  // re-tracing its ink lines every frame and slow down everything else on the page
  // (the projects carousel especially).
  const wrapRef = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(true)
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <Canvas
        frameloop={onScreen ? 'always' : 'never'}
        camera={{ position: [3.2, 2.3, 3.9], fov: 35 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 3]} intensity={2.2} />
        <Model />
      </Canvas>
    </div>
  )
}
