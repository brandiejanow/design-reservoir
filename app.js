const params=new URLSearchParams(location.search);if(params.get("embed")==="1")document.body.classList.add("embed");
const els={search:document.querySelector("#search"),industry:document.querySelector("#industry"),type:document.querySelector("#type"),keyword:document.querySelector("#keyword"),list:document.querySelector("#list"),count:document.querySelector("#resultCount"),empty:document.querySelector("#empty"),clear:document.querySelector("#clear"),pager:document.querySelector("#pager"),prev:document.querySelector("#prevPage"),next:document.querySelector("#nextPage"),pageInfo:document.querySelector("#pageInfo"),sort:document.querySelector("#sort"),pageSize:document.querySelector("#pageSize"),clearEmpty:document.querySelector("#clearEmpty"),related:document.querySelector("#relatedTopics"),filterControls:document.querySelector("#filterControls"),resultOptions:document.querySelector("#resultOptions")};let rows=[],currentPage=1,ready=false,loadWarning="";const PAGE_SIZES=[12,25,50,100];const SORTS=["az","za","verified"];
function resourcePath(r){const slug=r.name.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90)||"record";let h=2166136261;for(const c of r.url)h=Math.imul(h^c.charCodeAt(0),16777619);return "./browse/"+(r.isWeek?"weeks/":"resources/")+slug+"-"+(h>>>0).toString(36)+"/"}
function safeUrl(u){return /^https?:\/\//i.test(u||"")?u:"#"}
function parseCSV(text){const out=[];let row=[],cell="",q=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(q){if(c==='"'&&n==='"'){cell+='"';i++}else if(c==='"'){q=false}else cell+=c}else{if(c==='"')q=true;else if(c===','){row.push(cell);cell=""}else if(c==='\n'){row.push(cell);out.push(row);row=[];cell=""}else if(c!=='\r')cell+=c}}if(cell.length||row.length){row.push(cell);out.push(row)}return out}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function split(v){return String(v||"").split(";").map(x=>x.trim()).filter(Boolean)}
function uniq(values){return[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b))}
function option(el,v){if([...el.options].some(o=>o.value===v))return;const o=document.createElement("option");o.value=v;o.textContent=v;el.appendChild(o)}
function popularKeywords(rows,minCount){const counts=new Map();for(const row of rows){for(const keyword of split(row.keywords)){const key=keyword.toLowerCase();const found=counts.get(key);counts.set(key,{label:found?.label||keyword,count:(found?.count||0)+1})}}return [...counts.values()].filter(x=>x.count>=minCount).map(x=>x.label).sort((a,b)=>a.localeCompare(b))}
function populate(){uniq(rows.flatMap(r=>split(r.industries))).forEach(v=>option(els.industry,v));uniq(rows.flatMap(r=>split(r.resource_type))).forEach(v=>option(els.type,v));popularKeywords(rows,4).forEach(v=>option(els.keyword,v))}
function haystack(r){return[r.name,r.description,r.resource_type,r.industries,r.keywords].join(" ").toLowerCase()}
function filteredRows({q="",industry="",type="",keyword=""}={}){
  return rows.filter(r=>(!q||haystack(r).includes(q.toLowerCase()))&&(!industry||split(r.industries).includes(industry))&&(!type||split(r.resource_type).includes(type))&&(!keyword||split(r.keywords).some(x=>x.toLowerCase()===keyword.toLowerCase())));
}
function state(){return {q:els.search.value.trim(),industry:els.industry.value,type:els.type.value,keyword:els.keyword.value,sort:els.sort.value,size:Number(els.pageSize.value)}}
function syncUrl(){
  const url=new URL(location.href),s=state();
  for(const key of ["q","industry","type","keyword","sort","size","page"]){
    const val=key==="page"?currentPage:s[key],def={sort:"az",size:12,page:1}[key];
    if(!val||val===def)url.searchParams.delete(key);else url.searchParams.set(key,String(val));
  }
  history.replaceState(null,"",url);
}
function showRelated(s){
  const list=els.related.querySelector("ul");list.replaceChildren();
  const pool=filteredRows({...s,q:"",keyword:""});const counts=new Map();
  for(const row of pool)for(const topic of split(row.keywords)){
    const opt=[...els.keyword.options].find(o=>o.value.toLowerCase()===topic.toLowerCase());
    if(opt&&opt.value!==s.keyword)counts.set(opt.value,(counts.get(opt.value)||0)+1);
  }
  const topics=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,4);
  els.related.hidden=!topics.length;
  els.related.querySelector("p").textContent=s.industry||s.type?"Try these topics:":"Popular topics to try:";
  for(const [topic] of topics){
    const li=document.createElement("li"),button=document.createElement("button");
    button.type="button";button.textContent=topic;button.addEventListener("click",()=>{
      els.search.value="";els.keyword.value=topic;currentPage=1;render();els.keyword.focus();
    });li.append(button);list.append(li);
  }
}
function render(){
  if(!ready)return;
  const s=state(),pageSize=PAGE_SIZES.includes(s.size)?s.size:12;
  const filtered=filteredRows(s);
  const az=(a,b)=>a.name.localeCompare(b.name);
  const date=r=>/^\d{4}-\d{2}-\d{2}$/.test(r.last_checked||"")?r.last_checked:"";
  if(s.sort==="verified")filtered.sort((a,b)=>date(b).localeCompare(date(a))||az(a,b));
  else if(s.sort==="za")filtered.sort((a,b)=>az(b,a));else filtered.sort(az);
  const totalPages=Math.max(1,Math.ceil(filtered.length/pageSize));currentPage=Math.max(1,Math.min(currentPage,totalPages));
  const first=(currentPage-1)*pageSize,visible=filtered.slice(first,first+pageSize);
  els.list.innerHTML=visible.map(r=>`<article class="resource"><h2${r.name==="Knowledge of Design"?' class="kod-title"':""}><a class="reference-title" href="${esc(resourcePath(r))}">${esc(r.name)}</a></h2><p class="description">${esc(r.description||"")}</p><div class="taxonomy"><span><strong>${esc(split(r.resource_type).join(" · "))}</strong></span><span>${esc(r.industries)}</span><span>Last recorded source check: ${esc(r.last_checked||"Not recorded")}</span></div></article>`).join("");
  const isFiltered=Boolean(s.q||s.industry||s.type||s.keyword);
  els.count.textContent=filtered.length?`Showing ${first+1}–${Math.min(first+pageSize,filtered.length)} of ${filtered.length}${isFiltered?" matching":""} resources and design weeks`:"0 matching resources";
  if(isFiltered)els.count.textContent+=` · ${rows.length} available in total`;
  if(loadWarning)els.count.textContent+=" · "+loadWarning;
  els.pageInfo.textContent=`Page ${currentPage} of ${totalPages}`;els.prev.disabled=currentPage<=1;els.next.disabled=currentPage>=totalPages;
  els.pager.hidden=filtered.length<=pageSize;els.empty.hidden=filtered.length!==0;
  if(!filtered.length)showRelated(s);
  syncUrl();
}
// The Design Weeks Index remains the master source for design-week listings.
// Include those same records in the main directory under the searchable Resource type "Design Week".
function csvRecords(text){const parsed=parseCSV(text),head=parsed.shift();return parsed.filter(r=>r.length&&r[0]).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]||""])))}
function weekToResource(w){return {isWeek:true,name:w.name,description:[w.city+(w.country?", "+w.country:""),w.edition,w.description].filter(Boolean).join(". "),url:w.url,resource_type:w.format&&w.format!=="Design Week"?"Design Week; "+w.format+(w.format==="Design Biennial"?"; Biennial & Exhibition":""):"Design Week",industries:w.industries||"Cross-disciplinary Design",keywords:[w.keywords,w.city,w.country,"design week"].filter(Boolean).join("; "),status:w.status,last_checked:w.last_checked,source:w.source};}
function loadCsv(url){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);return fetch(url,{cache:"no-store",signal:controller.signal}).then(r=>{if(!r.ok)throw Error("Could not load directory data");return r.text()}).finally(()=>clearTimeout(timer))}
Promise.allSettled([
  loadCsv("./data/resources.csv?v=20261128reference"),
  loadCsv("./data/design-weeks.csv?v=20261128reference")
]).then(([resourceResult,weekResult])=>{
  if(resourceResult.status==="rejected"&&weekResult.status==="rejected"){els.count.textContent="Search could not load. The records below and the full browse index remain available.";return}
  const resourceRows=resourceResult.status==="fulfilled"?csvRecords(resourceResult.value):[],weekRows=weekResult.status==="fulfilled"?csvRecords(weekResult.value).map(weekToResource):[];
  if(resourceResult.status==="rejected"||weekResult.status==="rejected")loadWarning="Some records could not load; browse the full static index";
  if(!resourceRows.length&&!weekRows.length){els.count.textContent="Search could not load. Browse the full collection using the links below.";return}
  rows=[...resourceRows,...weekRows].sort((a,b)=>a.name.localeCompare(b.name));
  populate();
  for(const [key,el] of [["industry",els.industry],["type",els.type],["keyword",els.keyword],["sort",els.sort],["size",els.pageSize]]){
    const value=params.get(key);if(value&&[...el.options].some(o=>o.value===value))el.value=value;
  }
  els.search.value=params.get("q")||"";
  const page=Number(params.get("page"));if(Number.isSafeInteger(page)&&page>0)currentPage=page;
  ready=true;
  [els.search,els.industry,els.type,els.keyword,els.clear,els.sort,els.pageSize].forEach(el=>el.disabled=false);
  els.filterControls.hidden=false;els.resultOptions.hidden=false;render();

}).catch(()=>{ready=false;els.filterControls.hidden=true;els.resultOptions.hidden=true;els.empty.hidden=true;els.count.textContent="Search could not load. Browse the collection using the links below.";});
[els.search,els.industry,els.type,els.keyword,els.sort,els.pageSize].forEach(el=>el.addEventListener("input",()=>{currentPage=1;render()}));
function clearFilters(){els.search.value="";els.industry.value="";els.type.value="";els.keyword.value="";currentPage=1;render();els.search.focus()}
els.clear.addEventListener("click",clearFilters);els.clearEmpty.addEventListener("click",clearFilters);
function changePage(direction){currentPage+=direction;render();document.querySelector(".directory-head").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"})}
els.prev.addEventListener("click",()=>changePage(-1));els.next.addEventListener("click",()=>changePage(1));
for(const link of document.querySelectorAll("[data-industry]"))link.addEventListener("click",event=>{
  if(!ready||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const industry=link.dataset.industry;if(![...els.industry.options].some(o=>o.value===industry))return;
  event.preventDefault();els.search.value="";els.type.value="";els.keyword.value="";els.industry.value=industry;currentPage=1;render();els.industry.focus();
});
