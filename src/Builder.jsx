import React,{Suspense,useEffect,useRef,useState} from 'react'
import {site as s} from './site'

function PackageBar({count}){
 return <div className="package-rig" aria-hidden="true">
   <div className={'package-bar load-'+count} key={count}>
     <div className="shaft"/><div className="grip"/>
     {['left','right'].map(side=><div key={side} className={'sleeve '+side}>
       {Array.from({length:count},(_,i)=><i key={i} style={{'--i':i}} className={i===2?'plate special':'plate'}/>)}
     </div>)}
   </div>
 </div>
}

function PlanRig({count,Scene,SceneBoundary}){
 const host=useRef(null), redraw=useRef(null)
 const [near,setNear]=useState(false), [failed,setFailed]=useState(false)
 useEffect(()=>{
   const observer=new IntersectionObserver(([entry])=>setNear(entry.isIntersecting),{rootMargin:'160px'})
   observer.observe(host.current)
   return()=>observer.disconnect()
 },[])
 return <div ref={host} className="plan-stage" aria-hidden="true">
   <PackageBar count={count}/>
   {Scene&&near&&!failed&&<SceneBoundary onFailure={()=>setFailed(true)}><Suspense fallback={null}>
     <Scene count={count} redraw={redraw} onFailure={()=>setFailed(true)}/>
   </Suspense></SceneBoundary>}
 </div>
}
export function Builder({plan,select,Scene,SceneBoundary}){
 return <section className="builder" aria-labelledby="builder-title">
   <div className="builder-inner"><header className="builder-head"><h2 id="builder-title">{s.builder}</h2><p>{s.pickPlan}</p></header>
   <div className="package-options" role="group" aria-label={s.builder}>
     {[1,2,3].map(plates=><button key={plates} aria-pressed={plan?.plates===plates}
       onClick={()=>select(plan?.plates===plates ? null : {plates})}>
       {s.plateCount(plates)}<span className="option-mark" aria-hidden="true"/>
     </button>)}
   </div>
   <PlanRig count={plan?.plates??0} Scene={Scene} SceneBoundary={SceneBoundary}/>
   <div className="actions"><a className="section-link" href="/membership">Plans ↗</a></div>
   </div></section>
}
