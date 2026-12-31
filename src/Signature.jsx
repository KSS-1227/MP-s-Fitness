import React,{useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {site} from './site'
import '@fontsource/inter/latin-900.css'
import './signature.css'

gsap.registerPlugin(ScrollTrigger)

function ReelRow({text}){
  return <div className="signature-row">
    <span>{text}</span>
    <span aria-hidden="true">{text}</span>
    <span aria-hidden="true">{text}</span>
  </div>
}

export default function Signature(){
  const track=useRef(null)
  useLayoutEffect(()=>{
    const host=track.current
    const media=gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const panel=host.querySelector('.plate-signature')
      const rows=host.querySelectorAll('.signature-row')
      const badge=host.querySelector('.plate-badge')
      // Keep the existing desktop snap stops outside this free-scrolling section.
      ScrollTrigger.create({
        trigger:host,start:'top bottom',end:'bottom top',
        toggleClass:{targets:host,className:'in-view'}
      })
      const timeline=gsap.timeline({
        defaults:{ease:'none'},
        scrollTrigger:{
          trigger:host,start:'top top',scrub:true,
          end:()=>'+='+(host.offsetHeight-panel.offsetHeight*.7)
        }
      })
      timeline
        .fromTo(host.querySelector('.signature-paper'),{scale:0},{scale:1,duration:.22},0)
        .fromTo(rows,{opacity:0},{opacity:1,duration:.08},.10)
        .fromTo(rows[0],{xPercent:25},{xPercent:-25,duration:.88},.10)
        .fromTo(rows[1],{xPercent:-25},{xPercent:25,duration:.88},.10)
        .fromTo(badge,{scale:.25,rotation:-60,opacity:0},{opacity:1,duration:.04},.06)
        .to(badge,{scale:1,rotation:-9,duration:.37,ease:'power2.out'},.10)
        .to(rows,{opacity:0,duration:.16},.82)
        .to(badge,{scale:0,duration:.23,ease:'power2.in'},.77)
      return ()=>host.classList.remove('in-view')
    })
    return ()=>media.revert()
  },[])
  return <div className="signature-track" ref={track}>
    <div className="plate-signature">
      <div className="signature-paper"/>
      <div className="signature-reel">
        <ReelRow text="LIFT • LOAD • REP ONE •"/>
        <ReelRow text="CBD BELAPUR • TURBHE •"/>
      </div>
      <div className="plate-badge">
        <div className="signature-mark"><img src={site.logo} alt=""/></div>
        <span>MP'S FITNESS WORLD</span>
      </div>
    </div>
  </div>
}
