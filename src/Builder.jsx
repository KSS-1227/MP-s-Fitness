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
export function Builder({plan,select,contact,Scene,SceneBoundary}){
 return <section className="builder" aria-labelledby="builder-title">
   <div className="builder-inner"><header className="builder-head"><h2 id="builder-title">{s.builder}</h2><p>{s.pickPlan}</p></header>
   <div className="package-options" role="group" aria-label={s.builder}>
     {s.packages.map(pkg=><button key={pkg.name} aria-pressed={plan===pkg} onClick={()=>select(pkg)}>
       <span>{pkg.name}{pkg.shortNote&&<small>{pkg.shortNote}</small>}</span><span className="option-mark" aria-hidden="true">{plan===pkg?'●':'○'}</span>
     </button>)}
   </div>
   <PlanRig count={plan?.plates??0} Scene={Scene} SceneBoundary={SceneBoundary}/>
   <div aria-live="polite">{plan&&<div className="package-details">
     <div><small>{s.plateCount(plan.plates)}</small><h3>{plan.name}</h3><p>{s.price}</p></div>
     <div><h4>{s.included}</h4><p>{plan.detail}</p></div>
   </div>}</div>
   <div className="actions"><button onClick={()=>contact(s.whatsapp)}>{s.whatsapp}</button></div>
   </div></section>
}

export function BranchSheet({dialog,action,plan}){
 return <dialog className="branch-sheet" ref={dialog} aria-labelledby="sheet-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <div className="sheet-body"><button className="dismiss" aria-label={s.close} onClick={()=>dialog.current.close()}>×</button>
   <small>{action}</small><h2 id="sheet-title">{s.picker}</h2>{plan&&<p>{plan.name}</p>}
   {s.branchContacts.map(branch=>{
     const number=branch.whatsapp.replace(/\D/g,'')
     if(!number)return <div className="pending-number" key={branch.name}>{branch.name}<small>{s.manual}</small></div>
     const message=s.message(branch.name,plan?.name,action===s.trial)
     return <a key={branch.name} href={'https://wa.me/'+number+'?text='+encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">
       <span>{branch.name}</span><span aria-hidden="true">↗</span>
     </a>
   })}
   </div></dialog>
}
