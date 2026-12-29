import { Component, type ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

export function Loading(){
  return <div className="scene-status" role="status"><LoaderCircle size={17}/> Loading workspace…</div>
}

export class SceneBoundary extends Component<{children:ReactNode; retry?:()=>void}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    if(!this.state.failed)return this.props.children
    return <div className="scene-status" role="alert">
      3D preview unavailable
      <button onClick={()=>{
        this.props.retry?.()
        this.setState({failed:false})
      }}>Retry</button>
    </div>
  }
}
