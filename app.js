"use strict";
const el = id => document.getElementById(id);
const years = ["1992", "1998", "2003"];
const notes = {
  "1992": ["November 1992", "Follow the links.", "You want physics preprints from California. Start at the World Wide Web project and follow its list of servers.", "W3 · hypertext directory", "Selected links from W3C’s 3 November 1992 snapshot. The original destinations are described here."],
  "1998": ["April 1998", "Ask the index.", "Look up Saturn, then switch the ranking rule. Which page climbs when links get a vote?", "Search lab · five-page index", "An invented five-page web illustrates a principle from the 1998 paper. Neither these pages nor their rankings are historical search results."],
  "2003": ["May–June 2003", "Let news come to you.", "Subscribe to Liftoff News and turn the calendar. Watch one address deliver four different stories.", "Feed reader · Liftoff News", "A dated replay of Harvard’s 2003 RSS sample. Descriptions are paraphrased. The feed did not give its eclipse item a title."]
};
let active = "1992", node = "start", query = "Saturn", linkMode = false, subscribed = false, date = 0;
const yearsDone = new Set();
try { for (const year of JSON.parse(localStorage.getItem("fieldnotes-web-1") || "[]")) if(years.includes(year)) yearsDone.add(year); } catch {}
function advance(year) {
  yearsDone.add(year);
  try { localStorage.setItem("fieldnotes-web-1", JSON.stringify([...yearsDone])); } catch {}
  paintProgress();
}
function paintProgress() {
  el("progress").innerHTML = years.map(y => '<i aria-hidden="true" class="stamp '+(yearsDone.has(y)?"done":"")+'"></i>').join("")+" "+yearsDone.size+"/3 explored";
}
function say(s) { el("notice").textContent = s; }
function button(text, action, cls = "btn") {
  const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; b.addEventListener("click", action); return b;
}
function gotoNode(next) {
  node = next; if(node === "slac") advance("1992"); directory();
  const heading = el("screen").querySelector("h3"); heading.tabIndex = -1; heading.focus({preventScroll:true});
}
function directory() {
  const pages = {
    start:["World Wide Web","A project at CERN links its readers to information around the world. Where would you look?",[["W3 servers","servers"],["What’s out there?","overview"]]],
    overview:["General Overview","This page offers two routes through the web, by subject and by type. The project page also keeps a list of actual machines.",[["Back to World Wide Web","start"]]],
    servers:["World Wide Web servers","Pick a host from the server catalogue.",[["Fermilab","fnal"],["SLAC","slac"],["Technical University of Graz","graz"],["Back to World Wide Web","start"]]],
    fnal:["Fermilab","The list points to documents from online and offline groups at Fermilab. The California preprints are on another host.",[["Back to W3 servers","servers"]]],
    graz:["Technical University of Graz","The catalogue lists an information service in Austria. Try a California server for the preprints.",[["Back to W3 servers","servers"]]],
    slac:["Found in California.","The SLAC entry points to Stanford’s high-energy physics preprints. Someone had to put that link in the catalogue before you could follow it.",[["Retrace this route","start"]]]
  };
  const [title,copy,paths] = pages[node]; const s=el("screen"); s.className="dir"; s.replaceChildren();
  const h=document.createElement("h3"); h.textContent=title; const p=document.createElement("p"); p.textContent=copy; const links=document.createElement("div"); links.className="links";
  for(const [label,target] of paths) links.append(button(label,()=>gotoNode(target),"linkbtn"));
  s.append(h,p,links);
}
const pages = [
  {name:"Saturn! Saturn! Saturn!",text:"Saturn fan page. Saturn wallpapers and Saturn facts.",to:[1]},
  {name:"Observatory atlas",text:"Observing guide for Saturn, its rings and moons.",to:[2,3,4]},
  {name:"Backyard telescope club",text:"A skywatcher’s guide to Saturn. Our reference is the observatory atlas.",to:[1,3]},
  {name:"Night sky calendar",text:"Planets overhead this week, including Saturn.",to:[1,2]},
  {name:"School science desk",text:"Our astronomy class follows the club and the atlas.",to:[1,2]}
];
let ranks=pages.map(()=>1/pages.length);
for(let round=0;round<20;round++) {
  const next=pages.map(()=>0.15/pages.length);
  pages.forEach((p,i)=>p.to.forEach(j=>next[j]+=0.85*ranks[i]/p.to.length)); ranks=next;
}
function results() {
  const words=query.trim().toLowerCase().match(/[a-z0-9]+/g)||[];
  const hits=pages.map((p,i)=>{
    const tokens=(p.name+" "+p.text).toLowerCase().match(/[a-z0-9]+/g)||[];
    const counts=words.map(w=>tokens.filter(v=>v===w).length);
    return {i,n:counts.length&&counts.every(Boolean)?counts.reduce((a,b)=>a+b,0):0};
  }).filter(x=>x.n).sort((a,b)=>linkMode?ranks[b.i]-ranks[a.i]||a.i-b.i:b.n-a.n||a.i-b.i);
  const out=el("results"); out.replaceChildren();
  if(!hits.length) { out.textContent=words.length?"No page matches. Try Saturn, telescope or atlas.":"Type a word to search the five-page collection."; return; }
  for(const {i,n} of hits) {
    const d=document.createElement("div"); d.className="result";
    const b=document.createElement("b"); b.textContent=pages[i].name;
    const x=document.createElement("small"); x.textContent=n+" matching word"+(n===1?"":"s")+" · incoming links from "+pages.filter(p=>p.to.includes(i)).length+" pages";
    d.append(b,x); out.append(d);
  }
}
function search() {
  const s=el("screen"); s.className=""; s.innerHTML='<h3>Search the little web</h3><form class="controls" id="lookup"><input id="query" type="search" maxlength="100" aria-label="Search the five pages"><button class="btn primary">Find</button></form><p class="controls" id="sort"></p><div id="results" aria-label="Search results"></div>';
  el("query").value=query;
  el("lookup").onsubmit=e=>{e.preventDefault();query=el("query").value;results();say(el("results").children.length+" results");};
  function sort(mode) {
    query=el("query").value; linkMode=mode;
    for(const [index,b] of [...el("sort").children].entries()) b.setAttribute("aria-pressed",String(index===Number(mode)));
    results(); if(mode && query.trim().toLowerCase()==="saturn" && el("results").children.length) {advance("1998");say("The observatory atlas rises to first place.");}
  }
  for(const [mode,label] of [[false,"Word count"],[true,"Link rank"]]) {
    const b=button(label,()=>sort(mode)); b.setAttribute("aria-pressed",String(mode===linkMode));el("sort").append(b);
  }
  results();
}
const items=[
  ["20 May","Astronauts’ Dirty Laundry","The station has no washing machine. What happens to the crew’s clothing?"],
  ["27 May","The Engine That Does More","A proposed VASIMR engine might shorten the journey to Mars."],
  ["30 May","[Untitled item]","The feed announces a partial solar eclipse visible from parts of Europe, Asia and Alaska."],
  ["03 June","Star City","US astronauts train in Russia before joining international crews."]
];
function feed() {
  const s=el("screen"); s.className=""; s.replaceChildren();
  const h=document.createElement("h3");h.textContent="Liftoff News";s.append(h);
  const bar=document.createElement("div");bar.className="controls";s.append(bar);
  if(!subscribed) {
    const p=document.createElement("p");p.textContent="Your reader is empty. Add the sample’s channel to start on 20 May 2003.";s.insertBefore(p,bar);
    bar.append(button("Subscribe to Liftoff News",()=>{subscribed=true;feed();el("feedNext").focus();say("Subscribed. One item in your reader.");},"btn primary")); return;
  }
  const d=document.createElement("p");d.className="date";d.textContent=items[date][0]+" 2003 · "+(date+1)+" of 4 items";s.append(d);
  const next=button(date===3?"Replay from 20 May":"Advance to "+items[Math.min(date+1,3)][0],()=>{
    date=(date+1)%4;if(date===3) advance("2003");feed();el("feedNext").focus({preventScroll:true});say(items[date][0]+", "+(date+1)+" items");
  },"btn primary");next.id="feedNext";bar.append(next);
  for(let i=date;i>=0;i--) {
    const e=document.createElement("details");e.className="feeditem";const summary=document.createElement("summary");summary.textContent=items[i][0]+" · "+items[i][1];const p=document.createElement("p");p.textContent=items[i][2];e.append(summary,p);s.append(e);
  }
}
function select(y) {
  active=y;const [tag,title,mission,bar,cap]=notes[y];
  el("stamp").textContent=tag;el("eraTitle").textContent=title;el("mission").textContent=mission;el("windowTitle").textContent=bar;el("caption").textContent=cap;
  for(const a of document.querySelectorAll("#eras a")) a.setAttribute("aria-current",String(a.hash==="#"+y));
  ({1992:directory,1998:search,2003:feed})[y]();paintProgress();
}
function onHash() {const y=location.hash.slice(1);if(years.includes(y)) select(y);}
window.addEventListener("hashchange",onHash);
select(years.includes(location.hash.slice(1))?location.hash.slice(1):"1992");
const art=el("hand").getContext("2d");
const cursor=["110000000000","121000000000","122100000000","122210000000","122221000000","122222100000","122222210000","122222221000","122222222100","122221111110","122122100000","121012210000","110001221000","000000110000"];
cursor.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=="0"){art.fillStyle=v==="1"?"#202824":"#fffdf6";art.fillRect(4+x,4+y,1,1);}}));
