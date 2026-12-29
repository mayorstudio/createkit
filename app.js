const tools = {
  brief: {title:"Creative brief", kicker:"01 / STRATEGY", description:"Give your project a clear foundation before the making begins.", fields:[
    ["Project or brand name","text","What is this project called?"],
    ["Project type","text","e.g. Brand campaign, product launch"],
    ["The challenge","textarea","What problem or opportunity are we addressing?","full"],
    ["Audience","textarea","Who are we trying to reach?","full"],
    ["Objective","textarea","What should this work achieve?","full"],
    ["Deliverables","textarea","What needs to be created?","full"],
    ["Tone and constraints","textarea","Any style, timing, budget or brand considerations?","full"]
  ], output:"CREATIVE BRIEF"},
  campaign: {title:"Campaign concepts", kicker:"02 / IDEATION", description:"Set the context and create a useful starting point for campaign thinking.", fields:[
    ["Brand or product","text","What are we promoting?"],
    ["Campaign objective","text","Awareness, launch, conversion..."],
    ["Target audience","textarea","Who needs to notice or act?","full"],
    ["Key message","textarea","What is the one thing they should remember?","full"],
    ["Cultural or category insight","textarea","What tension, behaviour or opportunity can the campaign tap into?","full"],
    ["Channels and constraints","textarea","Where will it live? What must be considered?","full"]
  ], output:"CAMPAIGN CONCEPT STARTER"},
  brand: {title:"Brand direction", kicker:"03 / IDENTITY", description:"Capture the strategic and visual ingredients that can guide a brand identity.", fields:[
    ["Brand name","text","Name of the brand"],
    ["Category","text","What space does it operate in?"],
    ["Purpose","textarea","Why does the brand exist?","full"],
    ["Audience","textarea","Who is it for?","full"],
    ["Personality","textarea","Choose 3–5 traits or describe its character.","full"],
    ["Differentiator","textarea","What should make it recognisable or distinct?","full"],
    ["Visual references or dislikes","textarea","Colours, styles, competitors or visual cues to explore or avoid.","full"]
  ], output:"BRAND DIRECTION"},
  content: {title:"Content planner", kicker:"04 / PLANNING", description:"Turn a communication goal into a manageable content plan.", fields:[
    ["Brand or project","text","Name of brand or project"],
    ["Platform(s)","text","Instagram, TikTok, LinkedIn..."],
    ["Planning period","text","e.g. 2 weeks, one month"],
    ["Primary objective","text","Awareness, engagement, education, sales..."],
    ["Audience","textarea","Who are we speaking to?","full"],
    ["Themes or pillars","textarea","What topics should content cover?","full"],
    ["Important dates or offers","textarea","Launches, events, promotions or deadlines.","full"]
  ], output:"CONTENT PLAN STARTER"}
};
const overview=document.getElementById("overview"), toolView=document.getElementById("tool-view"), form=document.getElementById("builder-form");
let activeTool="brief";
function openTool(key){
  activeTool=key; const t=tools[key]; overview.classList.remove("active");toolView.classList.add("active");
  document.getElementById("tool-title").textContent=t.title;document.getElementById("tool-kicker").textContent=t.kicker;document.getElementById("tool-description").textContent=t.description;
  const fields=document.getElementById("form-fields");fields.innerHTML="";
  t.fields.forEach((f,i)=>{const wrap=document.createElement("div");wrap.className="field "+(f[3]||"");const id="field-"+i;const label=document.createElement("label");label.htmlFor=id;label.textContent=f[0].toUpperCase();let input=document.createElement(f[1]==="textarea"?"textarea":"input");input.id=id;input.name=f[0];input.placeholder=f[2];input.required=i<2;wrap.append(label,input);fields.append(wrap)});
  document.getElementById("result-wrap").classList.add("hidden");document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.view===key));
}
function showHome(){toolView.classList.remove("active");overview.classList.add("active");document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.view==="overview"))}
document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openTool(b.dataset.open)));
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>b.dataset.view==="overview"?showHome():openTool(b.dataset.view)));
document.getElementById("back-home").addEventListener("click",showHome);
form.addEventListener("submit",e=>{e.preventDefault();const t=tools[activeTool];const values=[...form.querySelectorAll("input,textarea")];const lines=[t.output,"=".repeat(t.output.length),""];values.forEach(v=>{lines.push(v.name.toUpperCase(),v.value.trim()||"To be defined","")});lines.push("NEXT STEP","Review this draft with the project team, validate assumptions and refine before execution.");document.getElementById("result-title").textContent=t.title+" — working draft";document.getElementById("result").textContent=lines.join("\n");document.getElementById("result-wrap").classList.remove("hidden");document.getElementById("result-wrap").scrollIntoView({behavior:"smooth",block:"start"})});
document.getElementById("copy-result").addEventListener("click",async()=>{const text=document.getElementById("result").textContent;try{await navigator.clipboard.writeText(text);document.getElementById("copy-result").textContent="Copied ✓"}catch{document.getElementById("copy-result").textContent="Select and copy text"}});
form.addEventListener("reset",()=>document.getElementById("result-wrap").classList.add("hidden"));
