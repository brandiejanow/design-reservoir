const params=new URLSearchParams(location.search);
const els={period:document.querySelector("#period"),search:document.querySelector("#search"),year:document.querySelector("#year"),category:document.querySelector("#category"),region:document.querySelector("#region"),list:document.querySelector("#list"),count:document.querySelector("#resultCount"),empty:document.querySelector("#empty"),total:document.querySelector("#total"),clear:document.querySelector("#clear"),weekSection:document.querySelector("#weekSection"),weeksList:document.querySelector("#weeksList"),weekCount:document.querySelector("#weekCount")};
let rows=[],weeks=[],todayISO=todayLocalISO(),currentPage=1,totalPages=1,ready=false,view="";
const PAGE_SIZE=12,viewButtons=[...document.querySelectorAll("[data-view]")];
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
function isDeadline(r){return /\b(?:deadline|application window|call for (?:papers|proposals|entries|abstracts|submissions)|open call)\b/i.test(r.name)}
function isExhibition(r){return /\b(?:exhibitions?|display|retrospective|installation|collection installation|triennial|biennial|biennale|gallery presentation)\b/i.test(r.name+" "+r.description.split(/\.\s/)[0])}
function current(r){return r.start_date<=todayISO&&(r.end_date||r.start_date)>=todayISO}
function eventView(r){
 if(isDeadline(r))return "deadlines";
 if(current(r)&&isExhibition(r))return "exhibitions";
 return r.start_date>=todayISO?"upcoming":"ongoing";
}
function dateWords(start,end){
 if(!start)return "";
 const last=end||start, words=[start,last];
 for(let y=Number(start.slice(0,4)),m=Number(start.slice(5,7));y<=Number(last.slice(0,4));){
   if(y===Number(last.slice(0,4))&&m>Number(last.slice(5,7)))break;
   words.push(MONTHS[m-1],String(y)); if(++m===13){m=1;y++}
 }
 return words.join(" ");
}
function matchesQuery(q,fields){const text=fields.join(" ").toLowerCase();return !q||q.split(/\s+/).every(term=>text.includes(term))}
function overlaps(start,end,year,period,monthStart,monthEnd){
 if(!start)return !year&&!period;
 const last=end||start;
 return (!year||(start<=year+"-12-31"&&last>=year+"-01-01"))&&(!period||(start<monthEnd&&last>=monthStart));
}
// Parse only clear announced edition date ranges, never a historic or undated edition.
function editionRange(w){
 const e=w.edition||"";
 const m=MONTHS.join("|"),day="(\\d{1,2})",month="("+m+")",year="(20\\d{2})",sep="\\s*[–-]\\s*";
 const iso=(y,mon,d)=>{const n=MONTHS.findIndex(x=>x.toLowerCase()===mon.toLowerCase())+1;return y+"-"+String(n).padStart(2,"0")+"-"+String(d).padStart(2,"0")};
 for(const part of e.split(";")){
  if(/\b(?:last|previous|concluded|completed)\b/i.test(part))continue;
  let a=part.match(new RegExp(day+" "+month+" "+year+sep+day+" "+month+" "+year,"i"));
  if(a)return [iso(a[3],a[2],a[1]),iso(a[6],a[5],a[4])];
  a=part.match(new RegExp(day+" "+month+sep+day+" "+month+" "+year,"i"));
  if(a){let y=+a[5];if(MONTHS.findIndex(m=>m.toLowerCase()===a[2].toLowerCase())>MONTHS.findIndex(m=>m.toLowerCase()===a[4].toLowerCase()))y--;return [iso(y,a[2],a[1]),iso(a[5],a[4],a[3])]}
  a=part.match(new RegExp(day+sep+day+" "+month+"(?: "+year+")?","i"));
  if(a){const y=a[4]||part.match(/\b20\d{2}\b/)?.[0];if(y)return [iso(y,a[3],a[1]),iso(y,a[3],a[2])]}
 }
 return null;
}
const pager={nav:document.querySelector('#eventPager'),prev:document.querySelector('#eventPrev'),next:document.querySelector('#eventNext'),info:document.querySelector('#eventPageInfo')};
function parseCSV(text){const out=[];let row=[],cell="",q=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(q){if(c==='"'&&n==='"'){cell+='"';i++}else if(c==='"'){q=false}else cell+=c}else{if(c==='"')q=true;else if(c===','){row.push(cell);cell=""}else if(c==='\n'){row.push(cell);out.push(row);row=[];cell=""}else if(c!=='\r')cell+=c}}if(cell.length||row.length){row.push(cell);out.push(row)}return out}
function records(text){const parsed=parseCSV(text),head=parsed.shift();return parsed.filter(x=>x[0]).map(x=>Object.fromEntries(head.map((h,i)=>[h,x[i]||""])))}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function todayLocalISO(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function dt(s){return new Date(s+"T12:00:00Z")}
function month(s){return dt(s).toLocaleDateString("en-US",{month:"long",year:"numeric",timeZone:"UTC"})}
function opt(el,v){if(!v||[...el.options].some(o=>o.value===v))return;const o=document.createElement("option");o.value=v;o.textContent=v;el.appendChild(o)}
function populate(){[...new Set([...rows.flatMap(r=>{const out=[];for(let y=Math.max(+todayISO.slice(0,4),+r.start_date.slice(0,4));y<=+(r.end_date||r.start_date).slice(0,4);y++)out.push(String(y));return out}),...weeks.flatMap(w=>{const range=editionRange(w);return range?[range[0].slice(0,4),range[1].slice(0,4)]:[]})])].sort().forEach(x=>opt(els.year,x));[...new Set([...rows.map(r=>r.category),"Design Week"])].sort().forEach(x=>opt(els.category,x));[...new Set([...rows.map(r=>r.region),...weeks.map(w=>w.region)])].sort().forEach(x=>opt(els.region,x))}
function entry(r){const deadline=isDeadline(r),ongoing=r.start_date<todayISO;const close=r.end_date||r.start_date;const day=deadline?"Due":ongoing?"Now":dt(r.start_date).toLocaleDateString("en-US",{day:"numeric",timeZone:"UTC"});const end=deadline?dt(close).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"}):close===r.start_date?"":dt(close).toLocaleDateString("en-US",{month:"short",day:"numeric",year:ongoing||close.slice(0,4)!==r.start_date.slice(0,4)?"numeric":undefined,timeZone:"UTC"});return '<article class="event-entry"><div class="event-day"><strong>'+esc(day)+'</strong><span>'+esc(deadline?end:ongoing?"through "+end:end?"to "+end:"one day")+'</span></div><div><h3 class="event-name"><a class="reference-title" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.name)+'</a></h3><p class="event-place">'+esc(r.city+(r.city==="Online"||r.country==="Online"?"":", "+r.country))+'</p></div><div class="event-detail"><p class="event-type">'+esc(r.category)+'</p><p class="event-desc">'+esc(r.description)+'</p><p class="event-source">Source: '+esc(r.source)+'</p></div></article>'}
function displayWeekEdition(w){
 const e=w.edition||"Dates to be confirmed";
 const parts=e.split(";").map(p=>p.trim()).filter(Boolean);
 if(parts.length<2)return e;
 const visible=parts.filter(p=>upcomingWeek({edition:p})||(/dates to be confirmed/i.test(p)&&!/\b20\d{2}\b/.test(p)));
 return visible.length?visible.join("; "):e;
}
function weekCard(w){return '<article class="week-card"><div><h3><a class="reference-title" href="'+esc(w.url)+'" target="_blank" rel="noopener noreferrer">'+esc(w.name)+'</a></h3><p>'+esc(w.city+", "+w.country)+'</p><p class="week-edition">'+esc(displayWeekEdition(w))+'</p></div></article>'}
function weekPriority(w){return ["Texas Design Week","Dallas Design Week","Nashville Design Week"].indexOf(w.name)}
// The Events Calendar lists only current and forthcoming editions.
// Permanent platforms, completed editions and undated programs belong in the Design Weeks Index.
function upcomingWeek(w){
 const e=w.edition||"";
 // A concluded edition is not an upcoming event, even if related exhibitions carry on.
 if(/\b(concluded|completed)\b/i.test(e)&&!/\bupcoming\b/i.test(e))return false;
 const year=Number(todayISO.slice(0,4)),month=Number(todayISO.slice(5,7)),day=Number(todayISO.slice(8,10));
 if(/\b20\d{2}\b/.test(e) && [...e.matchAll(/\b20\d{2}\b/g)].some(m=>Number(m[0])>year))return true;
 if(!e.includes(String(year)))return false;
 const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
 for(const match of e.matchAll(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/gi)){
  const index=months.findIndex(m=>m.toLowerCase()===match[0].toLowerCase())+1;
  const after=e.slice(match.index+match[0].length,match.index+match[0].length+8);
  const before=e.slice(Math.max(0,match.index-16),match.index);
  if(!after.includes(String(year))&&!before.includes(String(year)))continue;
  if(index>month)return true;
  if(index!==month)continue;
  const days=before.match(/(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?\s*$/);
  if(days && Number(days[2]||days[1])>=day)return true;
 }
 return false;
}
function render(){if(!ready)return;
 const q=els.search.value.trim().toLowerCase(),year=els.year.value,cat=els.category.value,region=els.region.value,period=els.period.value;
 const monthStart=todayISO.slice(0,7)+"-01", nextMonth=new Date(Number(todayISO.slice(0,4)),Number(todayISO.slice(5,7)),1),monthEnd=[nextMonth.getFullYear(),String(nextMonth.getMonth()+1).padStart(2,"0"),"01"].join("-");
 const baseEvents=rows.filter(r=>overlaps(r.start_date,r.end_date,year,period,monthStart,monthEnd)&&matchesQuery(q,[r.name,r.city,r.country,r.category,r.description,r.keywords,dateWords(r.start_date,r.end_date)])&&(!cat||r.category===cat)&&(!region||r.region===region));
 const baseWeeks=weeks.filter(w=>{
  const range=editionRange(w);
  return overlaps(range?.[0],range?.[1],year,period,monthStart,monthEnd)&&matchesQuery(q,[w.name,w.city,w.country,w.description,w.keywords,w.industries,w.edition,range?dateWords(...range):""])&&(!cat||cat==="Design Week")&&(!region||w.region===region);
 }).sort((a,b)=>{const x=weekPriority(a),y=weekPriority(b);return (x<0?999:x)-(y<0?999:y)||a.name.localeCompare(b.name)});
 const upcomingWeeks=baseWeeks.filter(w=>{const range=editionRange(w);return !range||range[0]>=todayISO});
 const byView={upcoming:baseEvents.filter(r=>eventView(r)==="upcoming"),exhibitions:baseEvents.filter(r=>eventView(r)==="exhibitions").sort((a,b)=>(a.end_date||a.start_date).localeCompare(b.end_date||b.start_date)),deadlines:baseEvents.filter(r=>eventView(r)==="deadlines").sort((a,b)=>(a.end_date||a.start_date).localeCompare(b.end_date||b.start_date))};
 const counts={"":baseEvents.length+baseWeeks.length,upcoming:byView.upcoming.length+upcomingWeeks.length,exhibitions:byView.exhibitions.length,deadlines:byView.deadlines.length};
 for(const button of viewButtons){button.setAttribute("aria-pressed",String(button.dataset.view===view));button.querySelector(".view-count").textContent="("+counts[button.dataset.view]+")"}
 const found=view?byView[view]:baseEvents;
 const matchingWeeks=view==="upcoming"?upcomingWeeks:view?[]:baseWeeks;
 const total=found.length+matchingWeeks.length;totalPages=Math.max(1,Math.ceil(total/PAGE_SIZE));currentPage=Math.min(currentPage,totalPages);const begin=(currentPage-1)*PAGE_SIZE;const visibleEvents=found.slice(begin,begin+PAGE_SIZE),visibleWeeks=matchingWeeks.slice(Math.max(0,begin-found.length),Math.max(0,begin+PAGE_SIZE-found.length));
 const groups=new Map();visibleEvents.forEach(r=>{const kind=eventView(r);const m=kind==="deadlines"?"Deadlines · "+month(r.end_date||r.start_date):kind==="exhibitions"?"Exhibitions on now":kind==="ongoing"?"Other events on now":month(r.start_date);if(!groups.has(m))groups.set(m,[]);groups.get(m).push(r)});
 els.list.innerHTML=[...groups].map(([m,items])=>'<section class="month-group"><h2 class="month-title">'+esc(m)+'</h2>'+items.map(entry).join("")+'</section>').join("");
 els.weeksList.innerHTML=visibleWeeks.map(weekCard).join("");
 els.weekCount.textContent=visibleWeeks.length+" of "+matchingWeeks.length+" matching design weeks and festivals";
 els.weekSection.hidden=visibleWeeks.length===0;
 els.count.textContent=total?`Showing ${begin+1}–${Math.min(begin+PAGE_SIZE,total)} of ${total} results`:"No matching events";
 const url=new URL(location.href);if(view)url.searchParams.set("view",view);else url.searchParams.delete("view");for(const k of ["period","year","category","region"]){if(els[k].value)url.searchParams.set(k,els[k].value);else url.searchParams.delete(k)}if(els.search.value.trim())url.searchParams.set("q",els.search.value.trim());else url.searchParams.delete("q");history.replaceState(null,"",url);
 pager.nav.hidden=total<=PAGE_SIZE;pager.prev.disabled=currentPage<=1;pager.next.disabled=currentPage>=totalPages;pager.info.textContent=`Page ${currentPage} of ${totalPages}`;
 els.empty.hidden=total!==0;els.empty.textContent=total?"":"No events match these filters.";
}
Promise.all([
 fetch("../data/events.csv?v=20261030expired",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Could not load events");return r.text()}),
 fetch("../data/design-weeks.csv?v=20261028cleanevents",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Could not load design weeks");return r.text()})
]).then(([eventText,weekText])=>{
 todayISO=todayLocalISO();
 rows=records(eventText).filter(r=>r.start_date&&(r.end_date||r.start_date)>=todayISO).sort((a,b)=>a.start_date.localeCompare(b.start_date)||a.name.localeCompare(b.name));
 weeks=records(weekText).filter(w=>{const range=editionRange(w);return range?range[1]>=todayISO:upcomingWeek(w)});
 els.total.textContent=rows.length+weeks.length;
 populate();
 for(const k of ["year","category","region","period"]){const v=params.get(k);if(v&&[...els[k].options].some(o=>o.value===v))els[k].value=v}
 const query=params.get("q");if(query)els.search.value=query; const requested=params.get("view");if(["upcoming","exhibitions","deadlines"].includes(requested))view=requested; viewButtons.forEach(b=>b.disabled=false);
 ready=true;[els.search,els.period,els.year,els.category,els.region,els.clear].forEach(el=>el.disabled=false);render();
}).catch(e=>{els.empty.hidden=true;els.count.textContent="Interactive calendar unavailable. The listings below remain available. Browse all events using the calendar index.";});
[els.search,els.year,els.category,els.region,els.period].forEach(el=>el.addEventListener("input",()=>{currentPage=1;render()}));
viewButtons.forEach(b=>b.addEventListener("click",()=>{view=b.dataset.view;currentPage=1;render()}));
els.clear.addEventListener("click",()=>{view="";els.search.value="";els.year.value="";els.category.value="";els.region.value="";els.period.value="";currentPage=1;render();els.search.focus()});
function changePage(delta){if(!ready)return;const next=currentPage+delta;if(next<1||next>totalPages)return;currentPage=next;render();document.querySelector(".directory-head").scrollIntoView({block:"start"});}
pager.prev.addEventListener("click",()=>changePage(-1));pager.next.addEventListener("click",()=>changePage(1));
