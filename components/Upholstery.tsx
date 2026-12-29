import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, CatmullRomCurve3, DoubleSide, PlaneGeometry, Vector3 } from 'three'

// Shape the mesh and its perimeter from the same surface, in chair-local metres.
function panel(head: boolean) {
  const surface = new PlaneGeometry(1, 1, 64, 64)
  const points = surface.attributes.position
  const edge: Vector3[] = []
  const width = head ? .144 : .244
  const height = head ? .089 : .315
  const radius = head ? .049 : .08
  for (let row=0; row<=64; row++) {
    const t = 1-row/64
    const y = (2*t-1)*height
    const corner = Math.max(0, Math.abs(y)-height+radius)
    const span = width-radius+Math.sqrt(Math.max(0,radius**2-corner**2))
    for (let col=0; col<=64; col++) {
      const u = col/32-1
      const x = u*span*(head ? 1 : .94+.06*Math.cos(t*Math.PI*2))
      const z = head ? -.378-.033*t+.028*u*u
        : -.255-.148*t+.08*Math.exp(-(((t-.32)/.235)**2))+.043*u*u
      points.setXYZ(row*65+col,x,y+(head ? 1.285 : .849),z)
    }
  }
  surface.computeVertexNormals()
  for(let i=0;i<64;i++){
    edge.push(new Vector3().fromBufferAttribute(points,i))
  }
  for(let i=0;i<64;i++) edge.push(new Vector3().fromBufferAttribute(points,i*65+64))
  for(let i=0;i<64;i++) edge.push(new Vector3().fromBufferAttribute(points,4224-i))
  for(let i=0;i<64;i++) edge.push(new Vector3().fromBufferAttribute(points,(64-i)*65))
  return {surface, rim:new CatmullRomCurve3(edge,true)}
}

function Back({head=false}:{head?:boolean}){
  const {surface,rim}=useMemo(()=>panel(head),[head])
  const weave=useMemo(()=>{
    const c=document.createElement('canvas')
    c.width=512
    c.height=head?320:640
    const ctx=c.getContext('2d')!
    ctx.fillStyle='#302d2c'
    ctx.fillRect(0,0,c.width,c.height)
    ctx.fillStyle='#88817c'
    for(let i=0;i<c.width;i+=head?9:7) ctx.fillRect(i,0,2,c.height)
    for(let j=0;j<c.height;j+=head?7:5) ctx.clearRect(0,j,c.width,1)
    return new CanvasTexture(c)
  },[head])
  return <group>
    <mesh geometry={surface} receiveShadow>
      <meshStandardMaterial map={weave} color="#817a77" transparent opacity={.82} side={DoubleSide} depthWrite={false}/>
    </mesh>
    <mesh castShadow>
      <tubeGeometry args={[rim,256,head?.015:.018,12,true]}/>
      <meshStandardMaterial color="#302e2e" roughness={.55}/>
    </mesh>
  </group>
}

export function Upholstery(){
  return <group>
    <Back/><Back head/>
    <RoundedBox args={[.066,.257,.049]} radius={.019} position={[0,.604,-.284]} rotation-x={-.075}>
      <meshStandardMaterial color="#282727"/>
    </RoundedBox>
    <RoundedBox args={[.058,.17,.037]} radius={.012} position={[0,1.175,-.398]} rotation-x={.29}>
      <meshStandardMaterial color="#272627"/>
    </RoundedBox>
    <RoundedBox args={[.52,.106,.507]} radius={.052} position={[0,.497,.024]} castShadow>
      <meshStandardMaterial color="#403c3b" roughness={.96}/>
    </RoundedBox>
    {[-1,1].map(sign=><group key={sign}>
      <RoundedBox args={[.092,.042,.289]} radius={.02} position={[sign*.278,.753,.027]} castShadow>
        <meshStandardMaterial color="#353333"/>
      </RoundedBox>
      <RoundedBox args={[.047,.084,.094]} radius={.02} position={[sign*.155,.717,-.244]}>
        <meshStandardMaterial color="#292828"/>
      </RoundedBox>
    </group>)}
  </group>
}

export function WheelShadows({radius}:{radius:number}){
  const fade=useMemo(()=>{
    const c=document.createElement('canvas')
    c.width=c.height=128
    const ctx=c.getContext('2d')!
    const g=ctx.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'rgba(255,255,255,.95)')
    g.addColorStop(.22,'rgba(255,255,255,.68)')
    g.addColorStop(.55,'rgba(255,255,255,.17)')
    g.addColorStop(1,'rgba(255,255,255,0)')
    ctx.fillStyle=g
    ctx.fillRect(0,0,128,128)
    return new CanvasTexture(c)
  },[])
  return <group>{Array.from({length:5},(_,i)=>
    <group key={i} rotation-y={i*2*Math.PI/5}>
      <mesh raycast={()=>{}} position={[0,.004,-radius]} rotation-x={-Math.PI/2}>
        <planeGeometry args={[.19,.135]}/>
        <meshBasicMaterial map={fade} transparent color="#351e12" depthWrite={false}/>
      </mesh>
    </group>
  )}</group>
}
