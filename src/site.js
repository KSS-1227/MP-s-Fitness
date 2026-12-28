export const site = {
 brand:"MP’s Fitness World", logo:"/logo-placeholder.png", placeholder:"Logo placeholder",
 location:"Navi Mumbai", branches:"3 branches",
 headline:["REP","ONE"], intro:"Three gyms across CBD Belapur and Turbhe. Pick yours and start training.",
 trial:"Book a free trial", whatsapp:"WhatsApp us", scroll:"Scroll to lift",
 weight:"20 KG", plateBrand:"MP’S FITNESS WORLD",
 builder:"Build your bar", pickPlan:"Choose a package to load the bar and see what’s included.",
 included:"What’s included", price:"[Price pending]", plateCount:n=>n+" "+(n===1?"plate":"plates")+" per side",
 packages:[
   {name:"Gym access", shortNote:"No trainer", plates:1, detail:"[Gym access details pending]"},
   {name:"With trainer", plates:2, detail:"[Trainer sessions and inclusions pending]"},
   {name:"Advance package", plates:3, detail:"[Advance package inclusions pending]"}
 ],
 picker:"Choose your branch", close:"Close", manual:"Number coming soon",
 mapLabel:"View map",
 pages:[{name:"Home",href:"/"},{name:"Contact",href:"/contact"}],
 // Empty map, phone and WhatsApp values are placeholders. Use international numbers.
 mapPending:"Map pending",
 inquiry:({name,phone,branch,plan,message})=>[
   "Hi MP’s Fitness World!", "Branch: "+branch, "Name: "+name, "Phone: "+phone,
   plan && "Plan: "+plan, "Message: "+message
 ].filter(Boolean).join("\n"),
 signatureLines:[
   "High-quality machines at affordable prices. More room in your budget for the training you love.",
   "Pick your branch, load the bar and make time for yourself. One session, one set, one rep at a time."
 ],
 branchContacts:[
   {name:"CBD Branch 1",address:"[Address pending]", timings:"[Timings pending]", map:"", phone:"", whatsapp:""},
   {name:"CBD Branch 2",address:"[Address pending]", timings:"[Timings pending]", map:"", phone:"", whatsapp:""},
   {name:"Turbhe",address:"[Address pending]", timings:"[Timings pending]", map:"", phone:"", whatsapp:""}
 ],
 message:(branch,plan,trial)=>"Hi MP’s Fitness World! "+(trial?"I’d like to book a free trial at ":"I’d like to learn more about ")+branch+"."+(plan?" I’m interested in "+plan+".":"")
}
