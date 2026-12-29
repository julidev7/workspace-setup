import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { Accessories } from './Accessories'
import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { finishes } from '../data/products'
import { useWorkspace } from '../store/workspace'

// Long grain with gently warped growth rings and fine pores.
function oakTexture(){
  const canvas = document.createElement('canvas')
  canvas.width=1536
  canvas.height=768
  const ctx=canvas.getContext('2d')!
  const pixels=ctx.createImageData(canvas.width,canvas.height)
  let seed=42
  const noise=()=> (seed=seed*16807%2147483647)/2147483647-.5
  for(let y=0;y<canvas.height;y++){
    const fibre=noise()*14
    for(let x=0;x<canvas.width;x++){
      const u=y+4*Math.sin(x*.008+y*.013)+9*Math.cos(x*.003-y*.028)
      const ring=Math.sin(u*.41+Math.sin(u*.09)*3)
      const cathedral=Math.sin(.18*Math.hypot((x-810)*.079,(y-350)*.95)+u*.04)
      const pore=Math.sin(u*2.34+.34*Math.sin(x*.042))
      const delta=fibre+noise()*14+ring*8-16*ring**16+9*Math.cos(u*.085)
        +cathedral*5-13*pore**12+6*Math.sin(y*.054)
      const i=4*(y*canvas.width+x)
      pixels.data[i]=205+delta
      pixels.data[i+1]=137+delta
      pixels.data[i+2]=73+delta
      pixels.data[i+3]=255
    }
  }
  ctx.putImageData(pixels,0,0)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=8
  return texture
}

type Vec=[number,number,number]
function Steel({size,at,color='#292725'}:{size:Vec,at:Vec,color?:string}){
  return <RoundedBox args={size} position={at} radius={.003} smoothness={2} castShadow receiveShadow>
    <meshStandardMaterial color={color} metalness={.28} roughness={.48}/>
  </RoundedBox>
}

export function Desk({lift}:{lift:RefObject<number>}){
  const surface=useRef<Group>(null)
  const sleeves=useRef<Group>(null)
  useFrame(()=>{
    if(surface.current) surface.current.position.y=lift.current
    if(sleeves.current) sleeves.current.scale.y=1+lift.current/.33
  })
  const {width,finish,desk}=useWorkspace()
  const w=width/100
  const grain=useMemo(oakTexture,[])
  return <group>
    <group ref={surface}>
    <group position-y={.75}>
    <Accessories width={w}/>
    <RoundedBox args={[w,.029,.7]} radius={.006} smoothness={3} position={[0,-.0145,0]} castShadow receiveShadow>
      <meshStandardMaterial key={finish} color={finishes[finish]} map={finish==='oak'?grain:null} roughness={.76}/>
    </RoundedBox>
    </group>
    <Steel size={[w-.2,.055,.09]} at={[0,.691,-.04]}/>
    {[-1,1].map(sign=><Steel key={sign} size={[.075,.016,.53]} at={[sign*(w/2-.097),.713,0]}/>)} 
    {desk==="electric"?<>
    <Steel size={[.138,.033,.062]} at={[w/2-.19,.704,.314]}/>
    {[-1,1].map(s=><group key={s} position={[w/2-.17+s*.018,.704,.346]}>
      {[-1,1].map(a=><mesh key={a} position={[a*.004,0,0]} rotation-z={s*a*.75}>
        <boxGeometry args={[.012,.002,.001]}/><meshBasicMaterial color="white"/>
      </mesh>)}
    </group>)}
    </>:<group position={[w/2-.19,.707,.32]}>
      <Steel size={[.036,.036,.18]} at={[0,0,0]}/>
      <Steel size={[.02,.125,.02]} at={[0,-.055,.09]}/>
      <Steel size={[.03,.03,.109]} at={[0,-.11,.14]} color="#414141"/>
    </group>}
    </group>
    <group ref={sleeves} position-y={.376}>
      {[-1,1].map(sign=><group key={sign} position-x={sign*(w/2-.097)}>
        <Steel size={[.077,.164,.077]} at={[0,.08,0]} color="#32302f"/>
        <Steel size={[.069,.17,.069]} at={[0,.16+.085,0]}/>
      </group>)}
    </group>
    {[-1,1].map(sign=><group key={sign} position-x={sign*(w/2-.097)}>
      <Steel size={[.081,.035,.66]} at={[0,.0255,0]}/>
      {[-.28,.28].map(z=><Steel key={z} size={[.06,.009,.055]} at={[0,.0045,z]}/>)}
      <Steel size={[.085,.335,.085]} at={[0,.21,0]}/>
    </group>)}
  </group>
}
