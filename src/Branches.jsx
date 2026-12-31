import React,{useEffect,useRef} from 'react'
import gsap from 'gsap'
import {site} from './site'

function Plate({index}){
 const plate=useRef(null)
 useEffect(()=>{
   const element=plate.current
   const media=matchMedia('(prefers-reduced-motion: reduce)')
   let animation
   function pose({progress}){
     const turn=Math.min(1,progress/.82)
     const settle=Math.max(0,(progress-.82)/.18)
     const jolt=Math.sin(settle*Math.PI*3)*(1-settle)
     const yaw=(index%2?-1:1)*(78-65*turn)
     element.style.transform='translateY('+(32*(turn*turn-1)+jolt*5)+'%) rotateY('+yaw+'deg) rotateZ('+((turn-1)*150+'deg)')
   }
   function sync(){
     animation?.scrollTrigger?.kill()
     if(media.matches){element.style.transform='none';return}
     const state={progress:0}
     animation=gsap.to(state,{
       progress:1,ease:'none',onUpdate:()=>pose(state),
       scrollTrigger:{trigger:element.closest('.branch-stop'),start:'top bottom',end:'top 8%',scrub:.2}
     })
     animation.progress(animation.scrollTrigger.progress)
     pose(state)
   }
   sync()
   media.addEventListener('change',sync)
   return()=>{animation?.scrollTrigger?.kill();media.removeEventListener('change',sync)}
 },[index])
 return <div className="plate-view" aria-hidden="true">
   <div className="branch-weight" ref={plate}>
     {Array.from({length:16},(_,i)=><i key={i} style={{transform:'translateZ(-'+(i+1)*1.7+'px)'}}/>)}
     <div className="weight-face"><strong>{site.plateBrand}</strong><b/><span>{site.weight}</span></div>
   </div>
 </div>
}

export default function Branches({plan,compact}){
 return <>
   {site.branchContacts.map((branch,index)=>{
     const number=branch.whatsapp.replace(/\D/g,'')
     const message=site.message(branch.name,plan?.name)
     return <section className="branch-stop" id={'branch-'+index} key={branch.name} aria-labelledby={'name-'+index}>
       <h2 id={'name-'+index}>{branch.name}</h2>
       {!compact && <Plate index={index}/>}
       <div className="branch-info">
         {branch.address&&<p>{branch.address}</p>}{branch.timings&&<p>{branch.timings}</p>}
         {branch.map.trim()&&<a href={branch.map} target="_blank" rel="noopener noreferrer">{site.mapLabel} ↗</a>}
         {number?<a className="branch-chat" href={'https://wa.me/'+number+'?text='+encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">{site.whatsapp} ↗</a>
           :<a className="branch-chat" href={branch.href}>View branch ↗</a>}
       </div>
     </section>
   })}
 </>
}
