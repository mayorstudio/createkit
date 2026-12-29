const tools = {
  brief: {title:"Creative brief", kicker:"01 / STRATEGY", description:"Give your project a clear foundation before the making begins.", fields:[
    ["Project or brand name","text","What is this project called?"],["Project type","text","e.g. Brand campaign, product launch"],["The challenge","textarea","What problem or opportunity are we addressing?","full"],["Audience","textarea","Who are we trying to reach?","full"],["Objective","textarea","What should this work achieve?","full"],["Deliverables","textarea","What needs to be created?","full"],["Tone and constraints","textarea","Any style, timing, budget or brand considerations?","full"]
  ], output:"CREATIVE BRIEF"},
  campaign: {title:"Campaign concepts", kicker:"02 / IDEATION", description:"Set the context and create a useful starting point for campaign thinking.", fields:[
    ["Brand or product","text","What are we promoting?"],["Campaign objective","text","Awareness, launch, conversion..."],["Target audience","textarea","Who needs to notice or act?","full"],["Key message","textarea","What is the one thing they should remember?","full"],["Cultural or category insight","textarea","What tension, behaviour or opportunity can the campaign tap into?","full"],["Channels and constraints","textarea","Where will it live? What must be considered?","full"]
  ], output:"CAMPAIGN CONCEPT STARTER"},
  brand: {title:"Brand direction", kicker:"03 / IDENTITY", description:"Capture the strategic and visual ingredients that can guide a brand identity.", fields:[
    ["Brand name","text","Name of the brand"],["Category","text","What space does it operate in?"],["Purpose","textarea","Why does the brand exist?","full"],["Audience","textarea","Who is it for?","full"],["Personality","textarea","Choose 3–5 traits or describe its character.","full"],["Differentiator","textarea","What should make it recognisable or distinct?","full"],["Visual references or dislikes","textarea","Colours, styles, competitors or visual cues to explore or avoid.","full"]
  ], output:"BRAND DIRECTION"},
  content: {title:"Content planner", kicker:"04 / PLANNING", description:"Turn a communication goal into a manageable content plan.", fields:[
    ["Brand or project","text","Name of brand or project"],["Platform(s)","text","Instagram, TikTok, LinkedIn..."],["Planning period","text","e.g. 2 weeks, one month"],["Primary objective","text","Awareness, engagement, education, sales..."],["Audience","textarea","Who are we speaking to?","full"],["Themes or pillars","textarea","What topics should content cover?","full"],["Important dates or offers","textarea","Launches, events, promotions or deadlines.","full"]
  ], output:"CONTENT PLAN STARTER"}
};

const STORAGE_KEY = "createkit.projects.v1";
let activeTool = "brief";
let currentDraft = null;

const $ = (id) => document.getElementById(id);
const getProjects = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
};
const setProjects = (items) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  updateProjectCount();
};

function updateProjectCount() {
  $("project-count").textContent = getProjects().length;
}

function showView(view) {
  $("overview").classList.toggle("active", view === "overview");
  $("tool-view").classList.toggle("active", view === "tool");
  $("projects-view").classList.toggle("active", view === "projects");
  document.querySelectorAll(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.view === view || (view === "tool" && n.dataset.view === activeTool)));
}

function openTool(key) {
  activeTool = key;
  const t = tools[key];
  showView("tool");
  $("tool-title").textContent = t.title;
  $("tool-kicker").textContent = t.kicker;
  $("tool-description").textContent = t.description;
  const fields = $("form-fields");
  fields.innerHTML = "";
  t.fields.forEach((f, i) => {
    const wrap = document.createElement("div");
    wrap.className = "field " + (f[3] || "");
    const id = "field-" + i;
    const label = document.createElement("label");
    label.htmlFor = id;
    label.textContent = f[0].toUpperCase();
    const input = document.createElement(f[1] === "textarea" ? "textarea" : "input");
    input.id = id; input.name = f[0]; input.placeholder = f[2];
    input.required = i < 2;
    wrap.append(label, input); fields.append(wrap);
  });
  $("result-wrap").classList.add("hidden");
  currentDraft = null;
}

function buildDraft() {
  const t = tools[activeTool];
  const values = [...$("builder-form").querySelectorAll("input,textarea")];
  const fields = values.map(v => ({label:v.name, value:v.value.trim() || "To be defined"}));
  const lines = [t.output, "=".repeat(t.output.length), ""];
  fields.forEach(f => lines.push(f.label.toUpperCase(), f.value, ""));
  lines.push("NEXT STEP", "Review this draft with the project team, validate assumptions and refine before execution.");
  currentDraft = {id: null, title: values[0]?.value.trim() || t.title, type: activeTool, toolTitle: t.title, content: lines.join("\n"), fields, updatedAt: new Date().toISOString()};
  $("result-title").textContent = t.title + " — working draft";
  $("result").textContent = currentDraft.content;
  $("result-wrap").classList.remove("hidden");
  $("save-feedback").textContent = "";
  $("result-wrap").scrollIntoView({behavior:"smooth", block:"start"});
}

function saveCurrentProject() {
  if (!currentDraft) return;
  const projects = getProjects();
  const now = new Date().toISOString();
  const project = {...currentDraft, id: "ck-" + Date.now(), updatedAt: now};
  projects.unshift(project);
  setProjects(projects);
  currentDraft = project;
  $("save-feedback").textContent = "Saved on this device. You can find it under My projects.";
  renderProjects();
}

function downloadText(filename, content, mime="text/markdown") {
  const blob = new Blob([content], {type:mime + ";charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function exportCurrentMarkdown() {
  if (!currentDraft) return;
  downloadText((currentDraft.title || "createkit-project").replace(/[^a-z0-9-_]+/gi,"-").toLowerCase() + ".md", "# " + currentDraft.toolTitle + "\n\n" + currentDraft.content);
}

function renderProjects() {
  const list = $("projects-list");
  const projects = getProjects();
  list.innerHTML = "";
  if (!projects.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = "<strong>No saved projects yet.</strong><p>Build a draft with any tool, then choose Save project.</p>";
    list.append(empty); return;
  }
  projects.forEach(project => {
    const card = document.createElement("article");
    card.className = "project-card";
    const meta = document.createElement("p"); meta.className = "card-kicker";
    meta.textContent = project.toolTitle + " · " + new Date(project.updatedAt).toLocaleDateString();
    const title = document.createElement("h3"); title.textContent = project.title || project.toolTitle;
    const preview = document.createElement("p"); preview.textContent = project.content.slice(0,150) + "…";
    const actions = document.createElement("div"); actions.className = "project-actions";
    const open = document.createElement("button"); open.className = "secondary-button"; open.textContent = "Open";
    open.addEventListener("click", () => {
      activeTool = project.type; currentDraft = project;
      $("result-title").textContent = project.toolTitle + " — saved draft";
      $("result").textContent = project.content;
      $("tool-title").textContent = project.toolTitle;
      $("tool-kicker").textContent = tools[project.type].kicker;
      $("tool-description").textContent = tools[project.type].description;
      $("form-fields").innerHTML = "";
      $("builder-form").classList.add("hidden");
      $("result-wrap").classList.remove("hidden");
      showView("tool");
    });
    const exportBtn = document.createElement("button"); exportBtn.className = "secondary-button"; exportBtn.textContent = "Download .md";
    exportBtn.addEventListener("click", () => downloadText((project.title || "project").replace(/[^a-z0-9-_]+/gi,"-").toLowerCase()+".md", "# "+project.toolTitle+"\n\n"+project.content));
    const del = document.createElement("button"); del.className = "danger-button"; del.textContent = "Delete";
    del.addEventListener("click", () => {
      if (!confirm("Delete this saved project from this browser?")) return;
      setProjects(getProjects().filter(p => p.id !== project.id)); renderProjects();
    });
    actions.append(open, exportBtn, del);
    card.append(meta,title,preview,actions); list.append(card);
  });
}

document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => openTool(b.dataset.open)));
document.querySelectorAll(".nav-item").forEach(b => b.addEventListener("click", () => {
  if (b.dataset.view === "overview") showView("overview");
  else if (b.dataset.view === "projects") { $("builder-form").classList.remove("hidden"); renderProjects(); showView("projects"); }
  else openTool(b.dataset.view);
}));
$("back-home").addEventListener("click", () => showView("overview"));
$("projects-home").addEventListener("click", () => showView("overview"));
$("builder-form").addEventListener("submit", e => { e.preventDefault(); buildDraft(); });
$("builder-form").addEventListener("reset", () => { $("result-wrap").classList.add("hidden"); currentDraft = null; });
$("save-project").addEventListener("click", saveCurrentProject);
$("export-md").addEventListener("click", exportCurrentMarkdown);
$("print-project").addEventListener("click", () => window.print());
$("copy-result").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("result").textContent); $("copy-result").textContent = "Copied ✓"; }
  catch { $("copy-result").textContent = "Select and copy"; }
});
updateProjectCount();
