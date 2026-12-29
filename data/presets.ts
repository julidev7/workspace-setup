import type { Setup } from '../store/workspace'

type Products = Omit<Setup,'period'>
export const presets:Record<string,Products>={
  'Custom Setup':{
    desk:'electric',chair:'none',width:140,finish:'oak',monitor:'none',
    extras:{keyboard:false,mouse:false,lamp:false,laptop:false,plant:false}
  },
  'The Essentials':{
    desk:'manual',chair:'task',width:120,finish:'white',monitor:'compact',
    extras:{keyboard:true,mouse:true,lamp:false,laptop:false,plant:false}
  },
  'The Founder':{
    desk:'electric',chair:'ergonomic',width:140,finish:'oak',monitor:'large',
    extras:{keyboard:true,mouse:true,lamp:true,laptop:true,plant:true}
  },
  'The Studio':{
    desk:'electric',chair:'ergonomic',width:160,finish:'black',monitor:'large',
    extras:{keyboard:true,mouse:true,lamp:true,laptop:false,plant:true}
  }
}
