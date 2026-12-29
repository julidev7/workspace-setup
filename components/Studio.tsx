import { SelectionBox, partId } from './SelectionBox'
import type { Selection } from '../store/workspace'
import { Loading, SceneBoundary } from './SceneStatus'
import { chairs } from '../data/products'
import { useWorkspace } from '../store/workspace'
import { Canvas, useThree, useFrame, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, OrbitControls, useGLTF } from '@react-three/drei'
import { Suspense, useState, useLayoutEffect, useContext, useRef, type RefObject, type ComponentRef } from 'react'
import { SceneContext, type SceneActions } from './SceneTools'
import { PCFShadowMap, Vector3, type Group, type Object3D } from 'three'
import { Desk } from './Desk'
import { Chair } from './Chair'

const origin=new Vector3(-2,1.61,4.55)
const target=new Vector3(0,.57,.28)
const offset=origin.clone().sub(target)

function Camera({lift,actions}:{lift:RefObject<number>,actions:SceneActions}){
  const controls=useRef<ComponentRef<typeof OrbitControls>>(null)
  const {camera,size,invalidate}=useThree()
  const reduced=useRef(false)
  useLayoutEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>{reduced.current=media.matches}
    sync()
    media.addEventListener('change',sync)
    return ()=>media.removeEventListener('change',sync)
  },[])
  const mode=useWorkspace(s=>s.mode)
  useLayoutEffect(()=>{
    const orbit=controls.current!
    actions.camera.current=action=>{
      const distance=orbit.getDistance()
      if(action==='home'){
        orbit.enableDamping=false
        orbit.update()
        camera.position.copy(orbit.target).add(offset)
        orbit.enableDamping=true
      }else{
        const next=Math.min(7,Math.max(2.9,distance*(action==='in'?.85:1/.85)))
        camera.position.sub(orbit.target).setLength(next).add(orbit.target)
      }
      orbit.update()
      invalidate()
    }
    return ()=>{actions.camera.current=null}
  },[actions.camera,camera,invalidate])
  useLayoutEffect(()=>{invalidate()},[mode,invalidate])
  useFrame((_,dt)=>{
    const orbit=controls.current
    if(!orbit)return
    const goal=mode==='Stand'?.35:0
    const delta=goal-lift.current
    if(Math.abs(delta)<.0005 || reduced.current){
      lift.current=goal
    }else{
      lift.current+=delta*(1-Math.exp(-8*Math.min(dt,.07)))
      invalidate()
    }
    const y=target.y+lift.current*.52
    camera.position.y+=y-orbit.target.y
    orbit.target.y=y
    // Reserve space for the floating controls only while editing.
    const inset=actions.select ? 108 : 45
    const fit=Math.min(1,Math.max(.54,1.13-inset/size.height))
    const zoom=Math.min(fit,size.width/size.height/1.26)/(1+.59*lift.current)
    if(camera.zoom!==zoom){
      camera.zoom=zoom
      camera.updateProjectionMatrix()
    }
  },-2)
  return <OrbitControls ref={controls} target={target} enablePan={false} rotateSpeed={.68} zoomSpeed={.72}
    minDistance={2.9} maxDistance={7} maxPolarAngle={1.49} minPolarAngle={.32}/>
}

function hit(event:ThreeEvent<MouseEvent>){
  let node:Object3D|null=event.object
  while(node && !node.userData.category)node=node.parent
  return node
}
function Ready({report}:{report:(ready:boolean)=>void}){
  useLayoutEffect(()=>{
    report(true)
    return ()=>report(false)
  },[report])
  return null
}

export default function Studio(){
  const [ready,setReady]=useState(false)
  const chair=useWorkspace(s=>s.chair)
  const actions=useContext(SceneContext)!
  const root=useRef<Group>(null)
  const selected=useWorkspace(s=>s.selected)
  const [hover,setHover]=useState<Selection|null>(null)
  const active=actions.select && (selected ?? hover)
  const lift=useRef(0)
  const key=useWorkspace(s=>s.width+s.chair)
  return <SceneBoundary retry={()=>{if(chair!=="none")useGLTF.clear(chairs[chair].model)}}>
    {!ready && <Loading/>}
    <Canvas onPointerMissed={()=>{setHover(null);useWorkspace.getState().select(null)}} fallback={<div className="scene-status">WebGL is unavailable. You can still configure your setup.</div>} camera={{position:[-2,1.61,4.55],fov:20.5,near:.05,far:30}}
    dpr={[1,1.6]} shadows={{type:PCFShadowMap}} frameloop="demand">
    <Camera lift={lift} actions={actions}/>
    <hemisphereLight args={['#fff6ee','#f2c8ae',1.65]}/>
    <directionalLight position={[2,3,-3]} intensity={2.1} color="#fff2df"/>
    <directionalLight position={[-3,4,2]} intensity={3} color="#fff1dc" castShadow
      shadow-mapSize={[1024,1024]} shadow-radius={16} shadow-normalBias={.003}
      shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2}/>
    <Suspense fallback={null}>
      <Ready report={setReady}/>
      <group ref={root}
        onPointerMove={event=>{
          if(!actions.select || event.pointerType!=='mouse' || event.buttons)return
          event.stopPropagation()
          const node=hit(event)
          setHover(node ? partId(node)??null : null)
        }}
        onPointerOut={()=>setHover(null)}
        onClick={event=>{
          event.stopPropagation()
          if(!actions.select || event.delta>4)return
          const node=hit(event)
          setHover(null)
          if(node)actions.select(node.userData.category,node.userData.extra)
        }}>
        <group userData={{category:'Desk'}}><Desk lift={lift}/></group>
        {chair!=='none' && <Chair id={chair}/>}
      </group>
      {active && <SelectionBox root={root} id={active} selected={!!selected}/>}
      <mesh receiveShadow rotation-x={-Math.PI/2}>
        <planeGeometry args={[16,16]}/>
        <shadowMaterial transparent opacity={.14} color="#593224"/>
      </mesh>
      <ContactShadows key={key} position={[0,.001,.3]} scale={4} opacity={.72} color="#4b3023" blur={3} far={.92} resolution={512} frames={1}/>
      <ContactShadows key={key+"near"} position={[0,.002,.3]} scale={3} opacity={.9} color="#321e11" blur={1.6} far={.18} resolution={512} frames={1}/>
    </Suspense>
  </Canvas>
  </SceneBoundary>
}
