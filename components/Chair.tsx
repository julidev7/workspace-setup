import { Upholstery, WheelShadows } from './Upholstery'
import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Mesh, MeshStandardMaterial, DoubleSide } from 'three'
import { chairs } from '../data/products'


export function Chair({id}:{id:keyof typeof chairs}){
  const product=chairs[id]
  const ergonomic=product===chairs.ergonomic
  const {scene}=useGLTF(product.model)
  const chair=useMemo(()=>{
    const copy=scene.clone()
    copy.traverse(part=>{
      if(!(part instanceof Mesh)) return
      if(ergonomic && /^(Back_and_headrest|Mesh_back|Seat_cushion)/.test(part.name)){
        part.visible=false
        return
      }
      const name=part.material.name
      const mesh=/mesh/i.test(name)
      const fabric=/fabric/i.test(name)
      part.castShadow=part.receiveShadow=true
      part.material=new MeshStandardMaterial({
        color: fabric?'#494442':mesh?'#383433':/grey/i.test(name)?'#464443':'#262525',
        roughness:fabric?.94:.56, metalness:fabric||mesh?0:.14,
        transparent:mesh,opacity:mesh ? .43 : 1,side:DoubleSide
      })
    })
    return copy
  },[scene,ergonomic])
  return <group userData={{category:'Chair'}} scale={product.scale} position={[.18,0,.76]} rotation-y={-2.71}>
    <primitive object={chair}/>
    {ergonomic && <Upholstery/>}
    <group userData={{ignoreBounds:true}}><WheelShadows radius={ergonomic ? .337 : .316}/></group>
  </group>
}
