import { presets } from '../data/presets'
import { create } from 'zustand'
import { chairs, desks, finishes, widths, monitors, extras } from '../data/products'

export type Setup = {
  period: 'week' | 'month'
  desk: keyof typeof desks
  chair: keyof typeof chairs | 'none'
  width: typeof widths[number]
  finish: keyof typeof finishes
  monitor: keyof typeof monitors | 'none'
  extras: Record<keyof typeof extras,boolean>
}
export type Selection='Desk'|'Chair'|'Monitor'|keyof Setup['extras']
type Mode='Sit'|'Stand'
const custom='Custom Setup'
const initial={period:'week',mode:'Sit',preset:custom,selected:null,...presets[custom]} as const

export const useWorkspace = create<Setup & {
  preset:string
  applyPreset:(name:string)=>void
  mode:Mode
  selected:Selection|null
  select:(selected:Selection|null)=>void
  remove:(id:Exclude<Selection,'Desk'>)=>void
  setMode:(mode:Mode)=>void
  update:(patch:Partial<Pick<Setup,'desk'|'width'|'finish'|'period'>>)=>void
  toggleChair:(id:keyof typeof chairs)=>void
  toggleMonitor:(id:keyof typeof monitors)=>void
  toggle:(key:keyof typeof extras)=>void
  reset:()=>void
}>(set=>({
  ...initial,
  applyPreset:preset=>set({...presets[preset],preset,selected:null}),
  select:selected=>set({selected}),
  remove:id=>set(state=>{
    const cleared={preset:custom,selected:null}
    if(id==='Chair')return {...cleared,chair:'none' as const}
    if(id==='Monitor')return {...cleared,monitor:'none' as const}
    return {...cleared,extras:{...state.extras,[id]:false}}
  }),
  setMode:mode=>set({mode}),
  update:patch=>set(state=>{
    const changed=(patch.desk && patch.desk!==state.desk) ||
      (patch.width && patch.width!==state.width) || (patch.finish && patch.finish!==state.finish)
    return {...patch,preset:changed?custom:state.preset}
  }),
  reset:()=>set(initial),
  toggleChair:id=>set(s=>({
    preset:custom,chair:s.chair===id?'none':id,selected:s.chair===id?null:'Chair'
  })),
  toggleMonitor:id=>set(s=>({
    preset:custom,monitor:s.monitor===id?'none':id,selected:s.monitor===id?null:'Monitor'
  })),
  toggle:key=>set(s=>({
    preset:custom,selected:s.extras[key]?null:key,extras:{...s.extras,[key]:!s.extras[key]}
  }))
}))
