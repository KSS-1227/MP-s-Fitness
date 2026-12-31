export const site = {
 brand:"MP’s Fitness World", logo:"/logo-placeholder.png", placeholder:"Logo placeholder",
 location:"Navi Mumbai", branches:"3 branches",
 headline:["REP","ONE"], intro:"Three gyms across CBD Belapur and Turbhe. Pick yours and start training.",
 whatsapp:"WhatsApp us", scroll:"Scroll to lift",
 weight:"20 KG", plateBrand:"MP’S FITNESS WORLD",
 builder:"Build your bar", pickPlan:"Choose your training option.",
 plateCount:n=>n+" "+(n===1?"plate":"plates")+" per side",
 packages:[
   {name:"Without trainer", plates:1},
   {name:"With trainer", plates:2},
   {name:"Advance training", plates:3}
 ],
 picker:"Choose your branch", close:"Close", manual:"Number coming soon",
 mapLabel:"View map",
 pages:[{name:"Home",href:"/"},{name:"Branches",href:"/branches"},{name:"Plans",href:"/membership"},{name:"Contact",href:"/contact"}],
 // Empty map, phone and WhatsApp values are placeholders. Use international numbers.
 mapPending:"Map pending",
 inquiry:({name,phone,branch,plan,message})=>[
   "Hi MP’s Fitness World!", "Branch: "+branch, "Name: "+name, "Phone: "+phone,
   plan && "Plan: "+plan, "Message: "+message
 ].filter(Boolean).join("\n"),
 branchContacts:[
   {name:"CBD Belapur 1",href:"/branches/cbd-belapur-1",address:"",timings:"",map:"",phone:"",whatsapp:""},
   {name:"CBD Belapur 2",href:"/branches/cbd-belapur-2",address:"",timings:"",map:"",phone:"",whatsapp:""},
   {name:"Turbhe",href:"/branches/turbhe",address:"",timings:"",map:"",phone:"",whatsapp:""}
 ],
 message:(branch,plan)=>"Hi MP’s Fitness World! I’d like to learn more about "+branch+"."+(plan?" I’m interested in "+plan+".":"")
}
