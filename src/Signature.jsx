import React,{useEffect,useRef} from 'react'
import {site} from './site'
import './signature.css'

function ease(value,start,end){
  const t=Math.max(0,Math.min(1,(value-start)/(end-start)))
  return t*t*(3-2*t)
}

// Reveal the circular border clockwise using a growing sector of its bounding box.
function sector(progress){
  const points=['50% 50%','50% 0%']
  const corners=['100% 0%','100% 100%','0% 100%','0% 0%']
  corners.forEach((corner,i)=>{
    if(progress>(i+.5)/4)points.push(corner)
  })
  const angle=progress*Math.PI*2
  const x=Math.sin(angle), y=-Math.cos(angle)
  const radius=50/Math.max(Math.abs(x),Math.abs(y))
  points.push((50+x*radius)+'% '+(50+y*radius)+'%')
  return 'polygon('+points.join(',')+')'
}

function Line({text}){
  return <div className="signature-row"><div className="signature-strip">
    <span>{text}</span><span aria-hidden="true">{text}</span>
  </div></div>
}

export default function Signature(){
  const track=useRef(null)
  useEffect(()=>{
    const host=track.current
    const panel=host.querySelector('.plate-signature')
    const badge=host.querySelector('.plate-badge')
    const ring=host.querySelector('.badge-ring')
    const rows=[...host.querySelectorAll('.signature-row')]
    const strips=rows.map(row=>row.firstElementChild)
    const motion=matchMedia('(prefers-reduced-motion: no-preference)')
    const phone=matchMedia('(max-width:600px)')
    let lastProgress
    let frame,previousTime,previousY=scrollY,visible=false
    let direction=1,boost=0,distance=0
    function draw(now){
      frame=0
      if(!visible || !motion.matches)return
      const elapsed=Math.min(.05,(now-previousTime)/1000 || .016)
      previousTime=now
      const bounds=host.getBoundingClientRect()
      const progress=-bounds.top/(bounds.height-panel.offsetHeight)
      const delta=scrollY-previousY
      previousY=scrollY
      if(delta)direction=Math.sign(delta)
      boost=Math.max(boost*Math.exp(-elapsed*4),Math.min(1,Math.abs(delta)/elapsed/1800))
      const enter=ease(progress,.45,.66)
      const exit=ease(progress,.86,1.16)
      if(progress!==lastProgress){
        lastProgress=progress
        const opening=ease(progress,.015,.21)
        const stamp=ease(progress,.07,.235)
        const jolt=Math.sin(Math.PI*ease(progress,.235,.305))
        panel.style.clipPath='circle('+opening*72+'% at 50% 50%)'
        badge.style.opacity=ease(progress,.07,.16)*(1-exit)
        badge.style.transform='translateY('+jolt*7+'px) scale('+((1.55-.55*stamp-.05*jolt)*(1-exit))+')'
        ring.style.clipPath=sector(ease(progress,.30,.45))
      }
      const moving=enter>0 && exit<1
      if(moving)distance+=direction*elapsed*(phone.matches ? 29+boost*56 : 56+boost*200)
      const skew=direction*boost*(phone.matches ? 2.6 : 5)
      rows.forEach((row,i)=>{
        const sign=i===0 ? 1 : -1
        row.style.transform='translateX('+sign*(1-enter-exit)*105+'%) skewX('+sign*skew+'deg)'
        const width=strips[i].offsetWidth/2
        const offset=width ? ((sign*distance%width)+width)%width : 0
        strips[i].style.transform='translateX('+-offset+'px)'
      })
      if(moving)frame=requestAnimationFrame(draw)
    }
    function schedule(){
      if(visible && motion.matches && !frame)frame=requestAnimationFrame(draw)
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      host.classList.toggle("in-view",visible)
      previousY=scrollY
      if(visible)schedule()
      else{
        cancelAnimationFrame(frame)
        frame=0
      }
    })
    observer.observe(host)
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    motion.addEventListener('change',schedule)
    return()=>{
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
      motion.removeEventListener('change',schedule)
    }
  },[])
  return <div className="signature-track" ref={track}>
    <div className="plate-signature">
      <Line text={site.signatureLines[0]}/>
      <div className="plate-badge">
        <img src={site.logo} alt={site.brand}/>
        <div className="badge-ring"/>
      </div>
      <Line text={site.signatureLines[1]}/>
    </div>
  </div>
}
