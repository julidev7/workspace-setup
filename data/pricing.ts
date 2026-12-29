import type { Setup } from '../store/workspace'
import { desks, chairs, monitors, extras } from './products'

// Demo rates in whole USD. The monthly preview uses four weekly payments.
const weekly = {
  electric:{120:6,140:7,160:8}, manual:{120:5,140:6,160:7}, ergonomic:9, task:6, large:12, compact:8, none:0,
  keyboard:2, mouse:1, laptop:4, lamp:3, plant:1
}
export type Item = keyof typeof weekly
export function price(item:Item, period:Setup['period'], width:Setup['width']) {
  const rate=weekly[item]
  const amount=typeof rate==='number'?rate:rate[width]
  return amount * (period==='month' ? 4 : 1)
}
export const extraKeys = Object.keys(extras) as (keyof typeof extras)[]
export function quote(s:Setup){
  const names = {...desks, ergonomic:chairs.ergonomic.name, task:chairs.task.name,
    ...monitors, ...extras}
  const keys:Item[]=[s.desk,s.chair,s.monitor,...extraKeys.filter(id=>s.extras[id])]
  const lines=keys.filter(id=>id!=='none').map(id=>({
    id,name:names[id],amount:price(id,s.period,s.width)
  }))
  return {lines,total:lines.reduce((sum,line)=>sum+line.amount,0)}
}
