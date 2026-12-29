import { useRef, type RefObject } from 'react'

type Props={
  root:RefObject<HTMLElement|null>
  compact:boolean
  change:(compact:boolean)=>void
}

export function SheetHandle({root,compact,change}:Props){
  const drag=useRef<{id:number,y:number,height:number}|null>(null)
  const moved=useRef(false)
  function finish(y?:number){
    const start=drag.current
    if(!start)return
    drag.current=null
    root.current?.style.removeProperty('--drag-height')
    root.current?.removeAttribute('data-dragging')
    if(y===undefined)return
    if(Math.abs(y-start.y)>32)change(y>start.y)
    else if(!moved.current)change(!compact)
  }
  return <button type="button" className="sheet-handle"
    aria-label={compact?'Expand setup':'Expand 3D preview'} aria-expanded={!compact}
    aria-controls="product-options"
    onPointerDown={e=>{
      if(!e.isPrimary || e.button!==0 || !root.current)return
      moved.current=false
      const height=root.current.querySelector('.viewport')!.getBoundingClientRect().height
      drag.current={id:e.pointerId,y:e.clientY,height}
      e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{
      const start=drag.current
      if(!start || e.pointerId!==start.id)return
      const dy=e.clientY-start.y
      if(Math.abs(dy)<5 && !moved.current)return
      moved.current=true
      root.current?.setAttribute('data-dragging','')
      root.current?.style.setProperty('--drag-height',start.height+dy+'px')
    }}
    onPointerUp={e=>{if(drag.current?.id===e.pointerId)finish(e.clientY)}}
    onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)finish()}}
    onClick={e=>{if(e.detail===0)change(!compact)}}
    onKeyDown={e=>{
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault()
        change(e.key==='ArrowDown')
      }
    }}
  />
}
