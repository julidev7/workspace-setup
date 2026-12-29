import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Box3, Group, InstancedMesh, Matrix4, Mesh, Object3D } from 'three'
import { Edges } from '@react-three/drei'
import type { Selection } from '../store/workspace'

export function partId(node:Object3D):Selection|undefined {
  return node.userData.extra ?? node.userData.category
}

// Measure visible geometry in the selected part's own frame. Nested products
// belong to their own selection, even when the desktop carries them upwards.
export function SelectionBox({root,id,selected}:{
  root:RefObject<Group|null>,id:Selection,selected:boolean
}){
  const frame=useRef<Group>(null)
  const bounds=useMemo(()=>({
    box:new Box3(),piece:new Box3(),inverse:new Matrix4(),relative:new Matrix4()
  }),[])
  useFrame(()=>{
    const marker=frame.current
    if(!root.current || !marker)return
    marker.visible=false
    const {box,piece,inverse,relative}=bounds
    function visit(node:Object3D){
      if(!node.visible || node.userData.ignoreBounds || (partId(node) && partId(node)!==id))return
      if(node instanceof Mesh){
        const geometry=node instanceof InstancedMesh ? node : node.geometry
        if(!geometry.boundingBox)geometry.computeBoundingBox()
        relative.multiplyMatrices(inverse,node.matrixWorld)
        box.union(piece.copy(geometry.boundingBox).applyMatrix4(relative))
      }
      node.children.forEach(visit)
    }
    root.current.updateWorldMatrix(true,true)
    root.current.traverse(node=>{
      if(partId(node)!==id)return
      inverse.copy(node.matrixWorld).invert()
      box.makeEmpty()
      visit(node)
      if(box.isEmpty())return
      box.expandByScalar(.008)
      box.getCenter(marker.position).applyMatrix4(node.matrixWorld)
      node.getWorldQuaternion(marker.quaternion)
      box.getSize(marker.scale).multiply(node.getWorldScale(piece.min))
      marker.visible=true
    })
  })
  return <group ref={frame}>
    <mesh renderOrder={10} raycast={()=>{}}>
      <boxGeometry/>
      <meshBasicMaterial color="#4085ff" transparent opacity={selected?.095:0} depthWrite={false} toneMapped={false}/>
      <Edges color={selected?'#2672ed':'#5897fb'} transparent opacity={selected?.95:.75}
        depthWrite={false} depthTest={false} renderOrder={11} raycast={()=>{}}/>
    </mesh>
  </group>
}
