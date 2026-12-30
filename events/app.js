import {splitListings, sourceLink, callEntry, formatDate} from "./listings.mjs?v=20261230eligibility";
const $ = id=>document.getElementById(id);
const callsPage = document.body.classList.contains("page-calls");
const params = new URLSearchParams(location.search);
const today = new Date();
const iso = d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const now = iso(today);
const nextMonth = iso(new Date(today.getFullYear(),today.getMonth()+1,1));
const filters = ["period","year","category",...callsPage?[]:["region"]];
const pageSize = 12;
let page = 1, rows = [];
function matchesQuery(q,fields){const text=fields.join(" ").toLowerCase();return !q||q.split(/\s+/).every(term=>text.includes(term))}
function parseCSV(text){const out=[];let row=[],cell="",q=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(q){if(c==='"'&&n==='"'){cell+='"';i++}else if(c==='"'){q=false}else cell+=c}else{if(c==='"')q=true;else if(c===','){row.push(cell);cell=""}else if(c==='\n'){row.push(cell);out.push(row);row=[];cell=""}else if(c!=='\r')cell+=c}}if(cell.length||row.length){row.push(cell);out.push(row)}return out}
function records(text){const parsed=parseCSV(text),head=parsed.shift();return parsed.filter(x=>x[0]).map(x=>Object.fromEntries(head.map((h,i)=>[h,x[i]||""])))}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function dt(s){return new Date(s+"T12:00:00Z")}
function month(s){return dt(s).toLocaleDateString("en-US",{month:"long",year:"numeric",timeZone:"UTC"})}
function opt(el,v){if(!v||[...el.options].some(o=>o.value===v))return;const o=document.createElement("option");o.value=v;o.textContent=v;el.appendChild(o)}

function eventEntry(r) {
  const active = r.start_date < now;
  const shortDate = d=>dt(d).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"});
  const day = active?"Now":Number(r.start_date.slice(-2));
  const until = active?"until "+formatDate(r.end_date):r.start_date===r.end_date?"one day":
    "to "+(r.start_date.slice(0,4)===r.end_date.slice(0,4)?shortDate(r.end_date):formatDate(r.end_date));
  const place = r.country==="Online"?r.city:[...new Set([r.city,r.country].filter(Boolean))].join(", ");
  return `<article class="event-entry">
    <div class="event-day"><strong>${day}</strong><span>${esc(until)}</span></div>
    <div><h3 class="event-name">${sourceLink(r)}</h3><p class="event-place">${esc(place)}</p></div>
    <div class="event-detail"><p class="event-type">${esc(r.category)}</p><p class="event-desc">${esc(r.description)}</p></div>
  </article>`;
}

function render() {
  const q=$("search").value.trim(), year=$("year").value, category=$("category").value;
  const found = rows.filter(r=>{
    const start=callsPage?r.end_date:r.start_date;
    if (year && (start>year+"-12-31" || r.end_date<year+"-01-01")) return false;
    if ($("period").value==="month" && start>=nextMonth) return false;
    if (category && r.category!==category && !(category==="Design Week" && r.week)) return false;
    if (!callsPage && $("region").value && r.region!==$("region").value) return false;
    return matchesQuery(q.toLowerCase(),[r.name,r.city,r.country,r.category,r.description,r.keywords,r.focus,r.outcome,r.eligibility,r.program_focus,r.dateWords]);
  });
  const total=found.length, pages=Math.max(1,Math.ceil(total/pageSize));
  page=Math.max(1,Math.min(page,pages));
  const begin=(page-1)*pageSize, groups=new Map();
  for(const r of found.slice(begin,begin+pageSize)) {
    const title=callsPage?"Due in "+month(r.end_date):r.start_date<now?"On now":month(r.start_date);
    if(!groups.has(title))groups.set(title,[]);
    groups.get(title).push(r);
  }
  $("list").innerHTML=[...groups].map(([title,items])=>`<section class="month-group"><h2 class="month-title">${title}</h2>${items.map(callsPage?callEntry:eventEntry).join("")}</section>`).join("");
  const noun=callsPage?"calls":"events";
  $("resultCount").textContent=total?`Showing ${begin+1}–${Math.min(begin+pageSize,total)} of ${total} ${total===1?noun.slice(0,-1):noun}`:"No matching "+noun;
  $("empty").hidden=!!total;
  $("empty").textContent=total?"":"Try another search or clear the filters.";
  $("eventPager").hidden=pages===1;
  $("eventPrev").disabled=page===1;
  $("eventNext").disabled=page===pages;
  $("eventPageInfo").textContent=`Page ${page} of ${pages}`;
  const url=new URL(location.href);
  url.searchParams.delete("view");
  for(const key of [...filters,"q","page"]) {
    const val=key==="page"?(page>1?page:""):key==="q"?q:$(key).value;
    if(val)url.searchParams.set(key,val);else url.searchParams.delete(key);
  }
  history.replaceState(null,"",url);
}

async function read(file) {
  const response=await fetch("../data/"+file,{cache:"no-store"});
  if(!response.ok)throw Error(file);
  return file.endsWith(".json")?response.json():records(await response.text());
}
async function init() {
  if(!callsPage && params.get("view")==="deadlines"){
    params.delete("view");
    location.replace("../calls/"+(params.size?"?"+params:""));
    return;
  }
  const [dated,weeks,notes]=await Promise.all([read("events.csv"),callsPage?[]:read("design-weeks.csv").catch(()=>[]),callsPage?read("call-details.json"):[]]);
  const split=splitListings(dated,weeks,now);
  rows=callsPage?split.calls:split.events;
  const details=new Map(notes.map(note=>[note.name,note]));
  const years=new Set();
  for(const r of rows){
    const note=details.get(r.name);
    if(note){Object.assign(r,note)}
    const start=callsPage?r.end_date:r.start_date;
    const words=[start,r.end_date];
    for(let d=dt(start.slice(0,7)+"-01"); d<=dt(r.end_date);d.setUTCMonth(d.getUTCMonth()+1)){
      words.push(month(d.toISOString().slice(0,10)));
      if(d.getUTCFullYear()>=today.getFullYear())years.add(String(d.getUTCFullYear()));
    }
    r.dateWords=words.join(" ");
  }
  for(const y of [...years].sort())opt($("year"),y);
  for(const k of filters.filter(f=>["category","region"].includes(f))){
    const values=new Set(rows.map(r=>r[k]));
    if(k==="category"&&rows.some(r=>r.week))values.add("Design Week");
    for(const v of [...values].sort())opt($(k),v);
  }
  for(const key of filters){
    const value=params.get(key);
    if(value&&[...$(key).options].some(o=>o.value===value))$(key).value=value;
  }
  $("search").value=params.get("q")||"";
  if(Number.isSafeInteger(+params.get("page")))page=+params.get("page")||1;
  for(const key of ["search",...filters]){
    $(key).disabled=false;
    $(key).addEventListener("input",()=>{page=1;render()});
  }
  $("clear").disabled=false;
  $("clear").addEventListener("click",()=>{for(const k of [...filters,"search"])$(k).value="";page=1;render();$("search").focus()});
  for(const [id,delta] of [["eventPrev",-1],["eventNext",1]]){
    $(id).addEventListener("click",()=>{page+=delta;render();$("resultCount").scrollIntoView({block:"start"})});
  }
  render();
}
init().catch(()=>{$("resultCount").textContent="Search is unavailable. You can still use the links below."});
