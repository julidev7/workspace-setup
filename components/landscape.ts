import { CanvasTexture, SRGBColorSpace } from 'three'

// Shared screen texture: misty ridges, terraced rice fields and palms.
export function landscape(){
  const c=document.createElement('canvas')
  c.width=1024
  c.height=576
  const g=c.getContext('2d')!
  let seed=152
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const sky=g.createLinearGradient(0,0,0,360)
  sky.addColorStop(0,'#c4caca')
  sky.addColorStop(.45,'#ffebcb')
  sky.addColorStop(1,'#ece0bb')
  g.fillStyle=sky
  g.fillRect(0,0,1024,576)
  ;['#caba9f','#a59f8a','#80877a','#596c60','#344c38'].forEach((color,j)=>{
    const mist=g.createLinearGradient(0,100+j*57,0,315+j*52)
    mist.addColorStop(0,color)
    mist.addColorStop(1,'#e4d9af')
    g.fillStyle=mist
    let noise=0
    for(let x=0;x<1024;x++){
      noise=noise*.89+(rand()-.5)*(j+1)
      const y=158+j*54+45*Math.sin(x*.008+j*1.7)+12*Math.sin(x*.023+j)+noise-65*Math.exp(-(((x-625)/92)**2))
      g.fillRect(x,y,1,576)
    }
  })
  for(let k=0;k<20;k++){
    for(let x=0;x<1024;x++){
      const y=430+k*19-.00019*x*x+17*Math.sin(x*.012+k*.44)+6*Math.sin(.03*x+k)
      g.fillStyle='#334825'
      g.fillRect(x,y,1,330)
      g.fillStyle=['#9ea63f','#728230','#bac256','#8e9c3a'][k%4]
      g.fillRect(x,y,1,7+rand()*5)
      g.fillStyle='#e0d678'
      g.fillRect(x,y,1,1+rand()*2)
      g.fillStyle='#243a22'
      g.fillRect(x,y+12,1,rand()*6)
    }
  }
  for(let i=0;i<25;i++){
    g.save()
    g.translate(rand()**2*580,490+rand()*115)
    const h=35+rand()*166
    g.strokeStyle='#253820'
    g.lineWidth=h*.032
    g.beginPath()
    g.moveTo(0,0)
    g.quadraticCurveTo(-10,-h*.5,0,-h)
    g.stroke()
    g.translate(0,-h)
    for(let j=0;j<16;j++){
      const d=(rand()-.5)*h*.88
      g.lineWidth=2+rand()*6
      g.beginPath()
      g.moveTo(0,0)
      g.quadraticCurveTo(d*.7,-rand()*h*.34,d,rand()*h*.32)
      g.stroke()
    }
    g.restore()
  }
  const texture=new CanvasTexture(c)
  texture.colorSpace=SRGBColorSpace
  return texture
}
