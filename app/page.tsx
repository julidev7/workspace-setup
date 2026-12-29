'use client'
import { Configurator } from '../components/Configurator'
import { Loading, SceneBoundary } from '../components/SceneStatus'
import dynamic from 'next/dynamic'
const Studio = dynamic(() => import('../components/Studio'), { ssr: false, loading:Loading })
function Frond() {
  return <g>
    <path d="M0 0 Q190 36 324 183 Q185 44 0 7"/>
    {Array.from({length: 20}, (_,i) => {
      const t=i/20, x=380*t-56*t*t, y=72*t+111*t*t
      const size=1-t*.8
      return <g key={i} transform={`translate(${x},${y}) scale(${size})`}>
        <path d="M0 0 Q82 -32 166 12 Q83 -13 0 9"/>
        <path d="M0 0 Q78 76 80 167 Q62 85 0 7"/>
      </g>
    })}
  </g>
}
export default function Page(){
  return <Configurator>
    <div className="studio relative overflow-hidden">
    <svg aria-hidden className="absolute top-0 left-0 w-[min(85vw,85vh)] opacity-[0.23] blur-[7px]" fill="#725139" viewBox="0 0 600 500">
      <g transform="translate(-95 -85) scale(1.6 1.15)"><Frond/></g>
      <g transform="translate(-70 25) rotate(24)"><Frond/></g>
    </svg>
    <SceneBoundary><Studio/></SceneBoundary>
    </div>
  </Configurator>
}
