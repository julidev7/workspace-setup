import { ArrowRight, CalendarDays, Check, MapPin, Pencil } from 'lucide-react'
import { useWorkspace } from '../store/workspace'
import { quote } from '../data/pricing'

type CheckoutProps = {
  confirmed: boolean
  edit: () => void
  confirm: () => void
}

export function Checkout({confirmed,edit,confirm}:CheckoutProps){
  const setup=useWorkspace()
  const {lines,total}=quote(setup)
  const amount=`$${total} / ${setup.period}`
  const period=setup.period==='week'?'Weekly':'Monthly'
  if(confirmed) return <section className="panel success" aria-label="Demo confirmation">
    <span className="success-icon"><Check size={35}/></span>
    <h1>Demo rental confirmed</h1>
    <p>Your setup includes {lines.length} {lines.length===1?'item':'items'} for {amount} in Bali.</p>
    <p>This was a simulation. No booking was made and no payment was taken.</p>
    <button className="primary" onClick={edit}>Back to setup</button>
  </section>

  return <section className="panel checkout" aria-label="Review your setup">
    <h1>Review your setup</h1>
    <div className="panel-heading">
      <h2>{setup.preset} · {lines.length} {lines.length===1?'item':'items'}</h2>
      <button onClick={edit}><Pencil size={16}/> Edit</button>
    </div>
    <ul className="order-list" tabIndex={0} aria-label="Rental items">
      {lines.map(({id,name,amount})=>{
        const image=id===setup.desk ? id+'-'+setup.finish : id
        return <li key={id}>
          <span className="thumb" aria-hidden="true">
            <img src={`/thumbnails/${image}.png`} width={240} height={140} alt=""/>
          </span>
          <div><strong>{id===setup.monitor ? name+' Monitor' : name}</strong>
            {id===setup.desk && <small>{setup.width} cm · <span className="capitalize">{setup.finish}</span></small>}
          </div>
          <strong>${amount}</strong>
        </li>
      })}
    </ul>
    <div className="rental-info">
      <div><CalendarDays size={17}/>Rental period<strong>{period}</strong></div>
      <div><MapPin size={17}/>Delivery location<strong>Bali</strong></div>
    </div>
    <footer>
      <div><span>Rental total</span><strong>{amount}</strong></div>
      <p>Demo only. No booking or payment will be made.</p>
      <button className="primary" onClick={confirm}>Confirm rental <ArrowRight size={18}/></button>
    </footer>
  </section>
}
