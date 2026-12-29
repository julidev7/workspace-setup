import { createContext, useContext, useEffect, useState, type RefObject } from 'react'
import { ChevronDown, Minus, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useWorkspace, type Setup } from '../store/workspace'
import { extras } from '../data/products'
import { presets } from '../data/presets'

export type Category='Desk'|'Chair'|'Monitor'|'Extras'
export type CameraAction='home'|'in'|'out'
export type SceneActions={
  preset:()=>void
  select?:(category:Category,extra?:keyof Setup['extras'])=>void
  camera:RefObject<((action:CameraAction)=>void)|null>
}
export const SceneContext=createContext<SceneActions | null>(null)

export function SceneTools(){
  const s=useWorkspace()
  const label=s.preset
  const [hint,setHint]=useState(true)
  useEffect(()=>{
    if(label!=='Custom Setup' || s.selected || s.mode!=='Sit' || s.period!=='week')setHint(false)
  },[label,s.selected,s.mode,s.period])
  const removable=s.selected==='Desk'?null:s.selected
  useEffect(()=>{
    if(!removable)return
    function handleKey(event:KeyboardEvent){
      if(!removable || event.defaultPrevented || event.repeat || event.isComposing ||
        event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
        (event.key!=='Backspace' && event.key!=='Delete'))return
      const target=event.target
      if(target instanceof HTMLElement && (target.isContentEditable || target.closest('input,textarea,select')))return
      event.preventDefault()
      s.remove(removable)
    }
    window.addEventListener('keydown',handleKey)
    return ()=>window.removeEventListener('keydown',handleKey)
  },[removable,s.remove])
  const item=removable==='Chair'||removable==='Monitor'?removable:removable && extras[removable]
  const actions=useContext(SceneContext)!
  return <>
    <label className="preset">
      <select aria-label="Workspace preset" value={label} onChange={event=>{
        s.applyPreset(event.target.value)
        actions.preset()
        actions.camera.current?.('home')
      }}>
        {Object.keys(presets).map(name=><option key={name}>{name}</option>)}
      </select>
      <ChevronDown size={17}/>
    </label>
    {hint && label==='Custom Setup' && !s.selected &&
      <p className="preset-tip">Start from scratch or explore a preset.</p>}
    {removable && <button type="button" className="remove-item" aria-keyshortcuts="Delete Backspace" title="Remove selected item (Delete or Backspace)" aria-label={'Remove '+item}
      onClick={()=>s.remove(removable)}><Trash2 size={17}/> Remove {item}</button>}
    <div className="pose"  role="group" aria-label="Desk height">
      {(['Sit','Stand'] as const).map(mode=><button key={mode} aria-pressed={s.mode===mode}
        onClick={()=>s.setMode(mode)}>{mode}</button>)}
    </div>
    <div className="camera-tools">
      <button aria-label="Zoom out" onClick={()=>actions.camera.current?.('out')}><Minus/></button>
      <button aria-label="Reset camera" onClick={()=>actions.camera.current?.('home')}><RotateCcw/></button>
      <button aria-label="Zoom in" onClick={()=>actions.camera.current?.('in')}><Plus/></button>
    </div>
  </>
}
