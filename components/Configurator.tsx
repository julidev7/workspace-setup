import { SheetHandle } from './SheetHandle'
import { SceneContext, SceneTools, type SceneActions } from './SceneTools'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, MapPin, Plus, RotateCcw, ShoppingBag } from 'lucide-react'
import { desks, chairs, monitors, finishes, widths, extras } from '../data/products'
import { type Item, price, quote, extraKeys } from '../data/pricing'
import { useWorkspace } from '../store/workspace'
import { ProductArt } from './ProductArt'

import { Checkout } from './Checkout'

const tabs=['Desk','Chair','Monitor','Extras'] as const
const chairLabels={ergonomic:chairs.ergonomic.name,task:chairs.task.name}

function Cards<K extends Exclude<Item,'none'>>({options,value,select}:{
  options:Record<K,string>,value:K|'none',select:(id:K)=>void
}){
  const period=useWorkspace(s=>s.period)
  const width=useWorkspace(s=>s.width)
  return <div className="products">
    {(Object.keys(options) as K[]).map(id=>
      <button key={id} className="product" aria-pressed={id===value} onClick={()=>select(id)}>
        <span className="art"><ProductArt id={id}/></span>
        <strong>{options[id]}</strong>
        <span>${price(id,period,width)}/{period==='week'?'wk':'mo'}</span>
        {id===value && <span className="tick"><Check size={14} strokeWidth={3}/></span>}
      </button>)}
  </div>
}

export function Configurator({children}:{children:ReactNode}){
  const [tab,setTab]=useState<typeof tabs[number]>('Desk')
  const s=useWorkspace()
  const {total}=quote(s)
  const [view,setView]=useState<'setup'|'review'|'success'>('setup')
  const [compact,setCompact]=useState(false)
  const root=useRef<HTMLElement>(null)
  const previous=useRef(view)
  useEffect(()=>{
    if(previous.current===view) return
    previous.current=view
    const heading=root.current?.querySelector('h1')
    if(heading){
      heading.tabIndex=-1
      heading.focus({preventScroll:true})
    }
  },[view])
  const scroll=useRef<HTMLDivElement>(null)
  function show(next:typeof tab){
    setCompact(false)
    s.select(null)
    setTab(next)
    scroll.current?.scrollTo(0,0)
  }
  const camera=useRef<SceneActions['camera']['current']>(null)
  const select:SceneActions['select']=(category,extra)=>{
    show(category)
    if(category!=='Extras')s.select(category)
    else if(extra)s.select(extra)
    requestAnimationFrame(()=>{
      const panel=root.current?.querySelector('.panel')
      const target=extra ? panel?.querySelector<HTMLButtonElement>('[data-extra="'+extra+'"]') : null
      if(target){
        target.scrollIntoView({block:'nearest'})
        target.focus({preventScroll:true})
        if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)target.animate([{backgroundColor:'#efd4af'},{backgroundColor:'transparent'}],{duration:850})
      }else panel?.scrollTo(0,0)
    })
  }
  const open=()=>{s.select(null);setCompact(false);setView('review')}
  const edit=()=>setView('setup')
  return <main ref={root} data-compact={compact} className={view==='setup'?'builder':'builder reviewing'}>
    <header>
      <span className="wordmark">monis</span>
      <span className="title">Workspace Builder</span>
      <span className="location"><MapPin size={18}/> Bali</span>
      <span className="currency">USD</span>
      <button onClick={view==='setup'?open:edit} aria-label={view==='setup'?'Review rental':'Return to configurator'}>
        {view==='setup'?<ShoppingBag size={20}/>:<ArrowLeft size={20}/>}
      </button>
    </header>
    <div className="viewport">
      <SceneContext.Provider value={{camera,preset:()=>show('Desk'),select:view==='setup'?select:undefined}}>
        {children}
        {view==='setup' && <SceneTools/>}
      </SceneContext.Provider>
      {view==='review' && <button className="edit-setup" onClick={edit}><ArrowLeft size={17}/> Edit setup</button>}
    </div>
    {view==='setup' ? <section className="panel" aria-label="Configuration">
      <SheetHandle root={root} compact={compact} change={setCompact}/>
      <div className="panel-heading">
        <h1>Your setup</h1>
        <button onClick={()=>{s.reset();camera.current?.('home');show('Desk')}}><RotateCcw size={16}/> Reset</button>
      </div>
      <nav aria-label="Categories">
        {tabs.map(t=><button key={t} aria-pressed={t===tab}
          onPointerUp={e=>{if(e.pointerType==='touch' && e.isPrimary)show(t)}}
          onClick={()=>show(t)}>{t}</button>)}
      </nav>
      <div key={tab} id="product-options" className="choices" ref={scroll}>
        {tab==='Desk' && <>
          <Cards options={desks} value={s.desk} select={desk=>s.update({desk})}/>
          <h2>Desk width</h2>
          <div className="segment">
            {widths.map(width=><button key={width} aria-pressed={s.width===width} onClick={()=>s.update({width})}>{width} cm</button>)}
          </div>
          <h2>Finish</h2>
          <div className="swatches">
            {(Object.keys(finishes) as (keyof typeof finishes)[]).map(finish=>
              <button key={finish} title={finish} aria-label={finish} aria-pressed={s.finish===finish}
                style={{backgroundColor:finishes[finish]}} className={finish}
                onClick={()=>s.update({finish})}/>)}
          </div>
        </>}
        {tab==='Chair' && <Cards options={chairLabels} value={s.chair} select={s.toggleChair}/>}
        {tab==='Monitor' && <Cards options={monitors} value={s.monitor} select={s.toggleMonitor}/>}
        {tab==='Extras' && extraKeys.map(id=>{
          return <button key={id} className="extra" data-extra={id} aria-pressed={s.extras[id]} onClick={()=>s.toggle(id)}>
            <img src={`/thumbnails/${id}.png`} alt="" width={240} height={140}/>
            <strong>{extras[id]}</strong>
            <span>${price(id,s.period,s.width)}/{s.period==='week'?'wk':'mo'}</span>
            {s.extras[id]?<Check size={18}/>:<Plus size={18}/>}
          </button>
        })}
      </div>
      <div className="period">
        <h2>Rental period</h2>
        <div className="segment">
          {(['week','month'] as const).map(period=>
            <button key={period} aria-pressed={s.period===period} onClick={()=>s.update({period})}>
              {period==='week'?'Weekly':'Monthly'}
            </button>)}
        </div>
      </div>
      <footer>
        <div aria-live="polite"><span>Total</span><strong>${total} / {s.period}</strong></div>
        <button className="primary" onClick={open}>Rent my setup <ArrowRight size={19}/></button>
      </footer>
    </section> : <Checkout confirmed={view==='success'} edit={edit} confirm={()=>setView('success')}/>}
  </main>
}
