import React,{useState,useRef} from 'react'
import {site as s} from './site'

export function Header(){
 const [open,setOpen]=useState(false)
 const toggle=useRef(null)
 return <header className="mast" onKeyDown={event=>{
   if(event.key==='Escape'){setOpen(false);toggle.current.focus()}
 }} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false)}}>
   <a href="/"><img src={s.logo} alt={s.brand}/></a>
   <button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="navigation" onClick={()=>setOpen(!open)}>{open?'Close ×':'Menu ☰'}</button>
   <nav id="navigation" className={open?'expanded':''}>
     {s.pages.map(page=><a key={page.href} href={page.href} aria-current={(location.pathname.replace(/\/$/,'')||'/')===page.href?'page':undefined}>{page.name}</a>)}
   </nav>
 </header>
}

export function Footer(){
 return <footer className="locations">
   <a href="/"><img src={s.logo} alt={s.brand}/></a>
   <nav aria-label="Branches">{s.branchContacts.map(branch=><a key={branch.name} href={branch.href}>{branch.name}</a>)}</nav>
   <nav aria-label="Pages">{s.pages.map(page=><a key={page.href} href={page.href}>{page.name}</a>)}</nav>
 </footer>
}

const digits=value=>value.replace(/\D/g,'')
function Directory({branch,index}){
 const number=digits(branch.whatsapp)
 const call=digits(branch.phone)
 return <article id={'branch-'+index} className="directory">
   <h2><a href={branch.href}>{branch.name} ↗</a></h2>
   {branch.address && <p>{branch.address}</p>}
   {branch.timings && <p>{branch.timings}</p>}
   {(branch.map || call || number) && <div className="channels">
     {branch.map && <a href={branch.map} target="_blank" rel="noreferrer">{s.mapLabel} ↗</a>}
     {call && <a href={'tel:+'+call}>Call ↗</a>}
     {number && <a href={'https://wa.me/'+number+'?text='+encodeURIComponent(s.message(branch.name))}>WhatsApp ↗</a>}
   </div>}
 </article>
}

function validate(name,value){
 if(name==='name'&&!value.trim())return 'Enter your name.'
 if(name==='phone'&&(!/^\+?[\d ()-]+$/.test(value.trim())||!/^\d{7,15}$/.test(digits(value))))return 'Enter a phone number with 7 to 15 digits.'
 if(name==='branch'&&!value)return 'Choose a branch.'
 if(name==='message'&&!value.trim())return 'Write a message for the branch.'
 return ''
}

function Inquiry(){
 const [branch,setBranch]=useState('')
 const [errors,setErrors]=useState({})
 const selected=s.branchContacts.find(item=>item.name===branch)
 const number=digits(selected?.whatsapp||'')
 function check({target}){
   setErrors(previous=>({...previous,[target.name]:validate(target.name,target.value)}))
 }
 function field(key,label,control){
   return <label className={'field '+key}>{label}
     {React.cloneElement(control,{name:key,onBlur:check,'aria-invalid':!!errors[key],'aria-describedby':key+'-note',required:key!=='plan'})}
     <small id={key+'-note'} aria-live="polite">{errors[key]||(key==='branch'&&selected&&!number?s.manual:'')}</small>
   </label>
 }
 function submit(event){
   event.preventDefault()
   const form=event.currentTarget
   const data=Object.fromEntries(new FormData(form))
   const issues={}
   for(const key of Object.keys(data)){
     data[key]=data[key].trim()
     const error=validate(key,data[key])
     if(error)issues[key]=error
   }
   setErrors(issues)
   const first=Object.keys(issues)[0]
   if(first)return form.elements.namedItem(first).focus()
   if(number)window.open('https://wa.me/'+number+'?text='+encodeURIComponent(s.inquiry(data)),'_blank','noopener,noreferrer')
 }
 return <form id="inquiry" autoComplete="off" noValidate onSubmit={submit} onChange={check}>
   <h2>Message us.</h2>
   {field('name','Name',<input placeholder="Your name"/>)}
   {field('phone','Phone',<input type="tel" placeholder="Phone number"/>)}
   {field('branch','Branch',<select value={branch} onChange={event=>setBranch(event.target.value)}>
     <option value="">Choose a branch</option>{s.branchContacts.filter(item=>item.whatsapp).map(item=><option key={item.name}>{item.name}</option>)}
   </select>)}
   {s.packages.length>0 && field('plan','Plan (optional)',<select><option value="">No preference</option>{s.packages.map(item=><option key={item.name}>{item.name}</option>)}</select>)}
   {field('message','Message',<textarea rows="3" placeholder="What would you like to know?"/>)}
   <button disabled={!number}>Open WhatsApp <span>↗</span></button>
 </form>
}

function BranchLinks({exclude}){
 return <div className="branch-links">
   {s.branchContacts.map((branch,index)=>branch!==exclude &&
     <Directory key={branch.href} branch={branch} index={index}/>)}
 </div>
}

export function SectionPage({page,branch}){
 const plans=page.href==='/membership'
 return <main className="contact section-page">
   <Header/>
   <div className="contact-title"><h1>{page.name}<span>.</span></h1></div>
   {plans && <p>Membership details are coming soon.</p>}
   {branch && <p>{s.location}</p>}
   {(branch || plans) && <h2 className="section-label">{branch?'Other branches':'Branches'}</h2>}
   <BranchLinks exclude={branch}/>
 </main>
}

export function Contact(){
 const canMessage=s.branchContacts.some(branch=>branch.whatsapp)
 const hasContact=s.branchContacts.some(branch=>branch.whatsapp || branch.phone || branch.map)
 return <main className="contact">
   <Header/>
   <div className="contact-title"><h1>Contact.</h1>{canMessage && <a href="#inquiry" aria-label="Go to message form">↘</a>}</div>
   {!hasContact && <p className="contact-note">Branch contact details are coming soon.</p>}
   <div className={canMessage?'contact-grid':''}><BranchLinks/>{canMessage && <Inquiry/>}</div>
 </main>
}
