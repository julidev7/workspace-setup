import type { Item } from '../data/pricing'

export function ProductArt({id}:{id:Item}){
  if(id==='task'||id==='ergonomic') return <img alt="" src={`/${id}-front.png`}/>
  if(id==='compact'||id==='large') return <svg viewBox="0 0 180 105" aria-hidden>
    <g transform={id==='compact'?'translate(12 7) scale(.86)':undefined}>
      <path fill="#232323" d="M84 68h12v22h18v4H66v-4h18z"/>
      <rect x="26" y="6" width="128" height="74" rx="3" fill="#222"/>
      <rect x="29" y="9" width="122" height="67" fill="#eadfc9"/>
      <path fill="#98a193" d="M29 50L65 25 85 39 110 22 151 44V76H29Z"/>
      <path fill="#4f623c" d="M29 43L80 63 151 34V76H29Z"/>
      <path fill="#9da651" d="M29 76Q81 74 151 45V76Z"/>
    </g>
  </svg>
  return <svg viewBox="0 0 180 105" aria-hidden>
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor="#fbe0bb"/><stop offset="1" stopColor="#e7ae73"/>
      </linearGradient>
    </defs>
    <g fill="#242323">
      <path d="M43 31h9v48h-9zM136 38h9v52h-9z"/>
      <path fill="#484543" d="M43 31h3v48h-3zM136 38h3v52h-3z"/>
      <path d="M27 84l35-12 6 2v3L33 90l-6-2zM121 95l33-13 7 2v3l-34 14-6-2z"/>
      <path d="M44 30l102 7v8L44 38z"/>
    </g>
    {id==='manual' && <path d="M150 39v15l10 2" stroke="#232120" strokeWidth="4" fill="none" strokeLinecap="round"/>}
    <path fill="#b57640" d="M12 29l129 12 27-14v4l-27 14L12 33z"/>
    <path fill={`url(#${id})`} d="M12 29l33-13 123 11-27 14z"/>
    <path stroke="#c58e59" opacity=".43" d="M21 26l128 11M33 22l123 11M40 19l122 11"/>
  </svg>
}
