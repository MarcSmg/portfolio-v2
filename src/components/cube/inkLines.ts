import * as THREE from 'three'

// Edge data for Line-Art-style ink lines, computed once per model.
// Every edge shared by two faces keeps both face normals, so we can decide:
// - crease: the faces meet at more than the crease angle (static)
// - contour: one face looks at the camera, the other looks away (per frame)
// Zero-area sliver triangles (Boolean leftovers) are skipped, and the open
// edges a Boolean leaves (T-junctions) are matched to collinear neighbours.
export type InkEdge = {
  a: THREE.Vector3
  b: THREE.Vector3
  n1: THREE.Vector3
  n2: THREE.Vector3
  c1: THREE.Vector3
  c2: THREE.Vector3
  dot: number
}

type Face = { v: THREE.Vector3[]; n: THREE.Vector3 }
type RawEdge = { a: THREE.Vector3; b: THREE.Vector3; f: Face[] }

const key = (v: THREE.Vector3) =>
  `${Math.round(v.x * 100)},${Math.round(v.y * 100)},${Math.round(v.z * 100)}`

export function buildEdgeData(meshes: THREE.Mesh[]): InkEdge[] {
  const faces: Face[] = []
  let maxLen = 0
  for (const m of meshes) {
    const g = m.geometry, pos = g.attributes.position, idx = g.index
    const n = idx ? idx.count : pos.count
    for (let i = 0; i < n; i += 3) {
      const v = [0, 1, 2].map(k =>
        new THREE.Vector3().fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(m.matrix))
      const nrm = new THREE.Vector3().subVectors(v[1], v[0]).cross(new THREE.Vector3().subVectors(v[2], v[0]))
      const area = nrm.length()
      maxLen = Math.max(maxLen, v[0].distanceTo(v[1]))
      if (area < 1e-6 * maxLen * maxLen + 1e-9) continue
      faces.push({ v, n: nrm.divideScalar(area) })
    }
  }

  const edges = new Map<string, RawEdge>()
  for (const f of faces) {
    for (let e = 0; e < 3; e++) {
      const a = f.v[e], b = f.v[(e + 1) % 3], ka = key(a), kb = key(b)
      const k = ka < kb ? ka + '|' + kb : kb + '|' + ka
      let edge = edges.get(k)
      if (!edge) { edge = { a, b, f: [] }; edges.set(k, edge) }
      edge.f.push(f)
    }
  }

  const out: InkEdge[] = []
  const pair = (a: THREE.Vector3, b: THREE.Vector3, f1: Face, f2: Face) =>
    out.push({ a, b, n1: f1.n, n2: f2.n, c1: f1.v[0], c2: f2.v[0], dot: f1.n.dot(f2.n) })
  const open: RawEdge[] = []
  edges.forEach(e => {
    if (e.f.length === 2) pair(e.a, e.b, e.f[0], e.f[1])
    else if (e.f.length === 1) open.push(e)
  })

  // T-junctions: an open edge lying along another open edge from a different face
  const d = new THREE.Vector3(), d2 = new THREE.Vector3(), w = new THREE.Vector3(), t = new THREE.Vector3()
  for (const e of open) {
    d.subVectors(e.b, e.a)
    const len = d.length()
    if (!len) continue
    d.divideScalar(len)
    for (const o of open) {
      if (o === e || o.f[0] === e.f[0]) continue
      d2.subVectors(o.b, o.a).normalize()
      if (Math.abs(d.dot(d2)) < 0.999) continue
      w.subVectors(o.a, e.a)
      if (t.copy(w).cross(d).length() > len * 0.002 + 1e-4) continue
      const t0 = w.dot(d), t1 = t.subVectors(o.b, e.a).dot(d)
      if (Math.max(t0, t1) <= 1e-6 || Math.min(t0, t1) >= len - 1e-6) continue
      pair(e.a, e.b, e.f[0], o.f[0])
      break
    }
  }
  return out
}

// Boolean cuts can leave faces wound the wrong way; re-wind any triangle whose
// face normal points against its vertex normals so three.js doesn't cull it.
export function fixWinding(geo: THREE.BufferGeometry) {
  const idx = geo.index, pos = geo.attributes.position, nor = geo.attributes.normal
  if (!idx || !nor || geo.userData.wound) return
  geo.userData.wound = true
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  const n = new THREE.Vector3(), vn = new THREE.Vector3(), t = new THREE.Vector3()
  for (let i = 0; i < idx.count; i += 3) {
    const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2)
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2)
    n.subVectors(b, a).cross(t.subVectors(c, a))
    vn.fromBufferAttribute(nor, i0).add(t.fromBufferAttribute(nor, i1)).add(t.fromBufferAttribute(nor, i2))
    if (n.dot(vn) < 0) { idx.setX(i + 1, i2); idx.setX(i + 2, i1) }
  }
  idx.needsUpdate = true
}
