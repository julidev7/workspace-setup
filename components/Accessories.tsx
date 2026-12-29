import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { Texture, Vector3, Quaternion, Matrix4, DoubleSide, PlaneGeometry } from 'three'
import { useWorkspace } from '../store/workspace'
import { landscape } from './landscape'

type V=[number,number,number]
const graphite='#242426'
function Block({size,at,color=graphite}:{size:V,at:V,color?:string}){
  return <RoundedBox args={size} position={at} radius={.004} smoothness={2} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={.48} metalness={.17}/>
  </RoundedBox>
}
function Rod({from,to,r=.009}:{from:V,to:V,r?:number}){
  const a=new Vector3(...from), b=new Vector3(...to)
  const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),b.clone().sub(a).normalize())
  return <mesh position={a.clone().lerp(b,.5)} quaternion={q} castShadow>
    <cylinderGeometry args={[r,r,a.distanceTo(b),24]}/>
    <meshStandardMaterial color={graphite} metalness={.32}/>
  </mesh>
}
function Display({width:w,map}:{width:number,map:Texture}){
  const h=w*9/16
  return <group>
    <Block size={[w+.016,h+.02,.018]} at={[0,0,-.009]}/>
    <mesh position={[0,.002,.0005]}>
      <planeGeometry args={[w,h]}/>
      <meshBasicMaterial map={map} toneMapped={false}/>
    </mesh>
  </group>
}

function Keys({small=false}){
  const matrices=useMemo(()=>{
    const keys:Matrix4[]=[]
    for(let row=0;row<5;row++){
      for(let col=0;col<15;col++){
        if(row===4 && col>4 && col<10) continue
        const span=row===4 && col===4?6:1
        keys.push(new Matrix4().makeScale(.021*span-.003,.006,.016)
          .setPosition((col-7+(span-1)/2)*.021,.012,(row-2)*.019))
      }
    }
    return keys
  },[])
  return <group scale={small?.81:1}>
    <Block size={[.329,.011,.111]} at={[0,.0055,0]}/>
    <instancedMesh args={[undefined,undefined,matrices.length]} ref={mesh=>{
      if(!mesh)return
      matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
      mesh.instanceMatrix.needsUpdate=true
    }}>
      <boxGeometry/><meshStandardMaterial color="#484648"/>
    </instancedMesh>
  </group>
}

function Laptop({map}:{map:Texture}){
  return <group>
    <Block size={[.173,.009,.163]} at={[0,.0045,0]} color="#888683"/>
    <group position={[0,.05,-.024]} rotation-x={-.57}>
      <Block size={[.145,.115,.009]} at={[0,0,0]} color="#767574"/>
    </group>
    <group position={[0,.098,0]} rotation-x={.17}>
      <Block size={[.309,.013,.213]} at={[0,0,0]} color="#bcbab6"/>
      <group position={[0,.006,-.042]}><Keys small/></group>
      <Block size={[.11,.002,.066]} at={[0,.0065,.046]} color="#969694"/>
      <group position={[0,.095,-.122]} rotation-x={-.22}>
        <Display width={.293} map={map}/>
      </group>
    </group>
  </group>
}

function Lamp(){
  const elbow:V=[.059,.288,0], end:V=[-.09,.405,0]
  return <group>
    <Rod from={[0,0,0]} to={[0,.018,0]} r={.082}/>
    <Rod from={[0,.013,0]} to={elbow}/>
    <Rod from={elbow} to={end}/>
    {[elbow,end].map((p,i)=><mesh key={i} position={p}>
      <sphereGeometry args={[.016,16,12]}/><meshStandardMaterial color="#494545"/>
    </mesh>)}
    <group position={end} rotation-z={-.45} rotation-x={-.23}>
      <mesh position={[0,-.043,0]} castShadow>
        <cylinderGeometry args={[.032,.064,.085,40,1,true]}/>
        <meshStandardMaterial color="#343235" side={DoubleSide}/>
      </mesh>
      <Rod from={[0,0,0]} to={[0,-.009,0]} r={.032}/>
      <mesh position={[0,-.085,0]} rotation-x={Math.PI/2}>
        <circleGeometry args={[.061,40]}/><meshBasicMaterial color="#fff1b2" side={DoubleSide} toneMapped={false}/>
      </mesh>
      <pointLight position={[0,-.105,0]} color="#ffd58b" intensity={.14} distance={.62}/>
    </group>
  </group>
}

function Plant(){
  const leaf=useMemo(()=>{
    const geo=new PlaneGeometry(1,1,8,12)
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const t=p.getY(i)+.5,x=p.getX(i)
      p.setXYZ(i,x*.066*Math.sin(Math.PI*t)**.67,.083*Math.sin(2.8*t)-.044*t+.023*Math.abs(x),.103*t)
    }
    geo.computeVertexNormals()
    return geo
  },[])
  return <group>
    <mesh position-y={.045} castShadow>
      <cylinderGeometry args={[.056,.041,.09,32]}/><meshStandardMaterial color="#d0b595"/>
    </mesh>
    <Rod from={[0,.09,0]} to={[0,.091,0]} r={.05}/>
    <Rod from={[0,.09,0]} to={[0,.192,0]} r={.003}/>
    {Array.from({length:18},(_,i)=>
      <mesh key={i} geometry={leaf} position-y={.108+i*.005} rotation={[0,i*2.4,0]} scale={1-i*.022} castShadow>
        <meshStandardMaterial side={DoubleSide} color={['#476321','#72852e','#364e19','#859138'][i%4]}/>
      </mesh>)}
  </group>
}

export function Accessories({width}:{width:number}){
  const {monitor,extras}=useWorkspace()
  const map=useMemo(landscape,[])
  const half=width/2
  const screen=monitor==='large'?.598:.531
  const narrow=width<1.3
  const solo=monitor==='none'
  return <group>
    {!solo && <group userData={{category:"Monitor"}} position={[narrow && extras.laptop ? .041 : 0,0,-.186]}>
      <Block size={[.215,.014,.163]} at={[0,.007,0]}/>
      <Block size={[.056,.302,.046]} at={[0,.158,-.046]}/>
      <group position={[0,.307,0]}><Display width={screen} map={map}/></group>
    </group>}
    {extras.laptop && <group userData={{category:"Extras",extra:"laptop"}} position={solo?[0,0,-.092]:[-half+.205,0,narrow ? .021 : .067]} rotation-y={solo?0:.37}>
      <Laptop map={map}/>
    </group>}
    {extras.keyboard && <group userData={{category:"Extras",extra:"keyboard"}} position={[0,0,.206]}><Keys/></group>}
    {extras.mouse && <group userData={{category:"Extras",extra:"mouse"}} position={[.238,0,.202]}>
      <mesh position-y={.009} scale={[.035,.024,.057]} castShadow>
        <sphereGeometry args={[1,32,16]}/><meshStandardMaterial color="#343436"/>
      </mesh>
      <Rod from={[-.004,.032,-.017]} to={[.004,.032,-.017]} r={.005}/>
    </group>}
    {extras.lamp && <group userData={{category:"Extras",extra:"lamp"}} position={[half-.108,0,narrow ? -.084 : -.193]}><Lamp/></group>}
    {extras.plant && <group userData={{category:"Extras",extra:"plant"}} position={[half-.25,0,narrow ? .039 : .006]}><Plant/></group>}
  </group>
}
