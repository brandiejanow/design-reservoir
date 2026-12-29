const params=new URLSearchParams(location.search);if(params.get("embed")==="1")document.body.classList.add("embed");
const els={search:document.querySelector("#search"),region:document.querySelector("#region"),format:document.querySelector("#format"),industry:document.querySelector("#industry"),keyword:document.querySelector("#keyword"),list:document.querySelector("#list"),count:document.querySelector("#resultCount"),empty:document.querySelector("#empty"),total:document.querySelector("#total"),clear:document.querySelector("#clear")};let rows=[];
function parseCSV(text){const out=[];let row=[],cell="",q=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(q){if(c==='"'&&n==='"'){cell+='"';i++}else if(c==='"'){q=false}else cell+=c}else{if(c==='"')q=true;else if(c===','){row.push(cell);cell=""}else if(c==='\n'){row.push(cell);out.push(row);row=[];cell=""}else if(c!=='\r')cell+=c}}if(cell.length||row.length){row.push(cell);out.push(row)}return out}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function split(v){return String(v||"").split(";").map(x=>x.trim()).filter(Boolean)}
function uniq(a){return[...new Set(a.filter(Boolean))].sort((a,b)=>a.localeCompare(b))}
function add(el,v){const o=document.createElement("option");o.value=v;o.textContent=v;el.appendChild(o)}
function popularKeywords(rows,minCount){const counts=new Map();for(const row of rows){for(const keyword of split(row.keywords)){const key=keyword.toLowerCase();const found=counts.get(key);counts.set(key,{label:found?.label||keyword,count:(found?.count||0)+1})}}return [...counts.values()].filter(x=>x.count>=minCount).map(x=>x.label).sort((a,b)=>a.localeCompare(b))}

const compareSelects=["compareA","compareB","compareC"].map(id=>document.getElementById(id));
const compareResult=document.getElementById("compareResult");
function cues(r){
 const t=r.program_focus+" "+r.description;
 const rules=[
  ["Trade, brands or product launches",/\b(?:showrooms?|trade|product launches|brands|industry exhibition|business education|industry summit|industry partnerships|furniture industry)\b/i],
  ["Public or local participation",/\b(?:public (?:program|participation|conversation|dialogue|learning|space|engagement|exhibition)|community|communities|open studios|civic|neighborhood|citywide)\b/i],
  ["Education or research",/\b(?:student|universit|academic|research|education|learning|symposium|conference)s?\w*\b/i],
  ["Makers, material culture or craft",/\b(?:craft|makers?|material culture|heritage|material experimentation|materials)\w*\b/i],
  ["Professional exchange",/\b(?:professional|business|leadership|international exchange|industry|industries)\b/i],
  ["Experimentation or future-oriented programs",/\b(?:experiment|futures?|regenerat|speculative|long-term|sustainab)\w*\b/i]
 ];
 return rules.filter(([,re])=>re.test(t)).map(([label])=>label);
}
function renderComparison(){
 const names=[...new Set(compareSelects.map(e=>e.value).filter(Boolean))];
 const selected=names.map(n=>rows.find(r=>r.name===n&&!r.isResearch)).filter(Boolean);
 if(selected.length<2){compareResult.innerHTML='<p class="compare-empty">Select at least two different festivals.</p>';return}
 compareResult.innerHTML=selected.map(r=>{
  const field=(label,value)=>'<dt>'+esc(label)+'</dt><dd>'+esc(value||"Not specified in the source record")+'</dd>';
  return '<article class="compare-card"><h3><a class="reference-title" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.name)+'</a></h3><dl>'+
    field("City / country",[r.city,r.country].filter(Boolean).join(", "))+field("Edition",r.edition)+field("Format",r.format)+field("Purpose",r.program_focus)+field("Participation / audience cues",cues(r).join("; "))+field("Disciplines",split(r.industries).join("; "))+field("Program evidence",r.description)+field("Source checked",r.last_checked)+'</dl></article>';
 }).join("");
 compareResult.style.setProperty("--compare-columns",selected.length);
}
function populateComparison(){
 const choices=rows.filter(r=>!r.isResearch);
 const defaults=["3daysofdesign","Anchorage Design Week",""];
 compareSelects.forEach((el,i)=>{
  for(const r of choices){const opt=document.createElement("option");opt.value=r.name;opt.textContent=r.name;el.append(opt)}
  el.value=choices.some(r=>r.name===defaults[i])?defaults[i]:"";
  el.disabled=false;el.addEventListener("change",renderComparison);
 });
 renderComparison();
}

function populate(){uniq(rows.map(r=>r.region)).forEach(v=>add(els.region,v));uniq(rows.map(r=>r.format)).forEach(v=>add(els.format,v));uniq(rows.flatMap(r=>split(r.industries))).forEach(v=>add(els.industry,v));popularKeywords(rows,2).forEach(v=>add(els.keyword,v))}
const PAGE_SIZE=12;let currentPage=1,totalPages=1,ready=false;
const pager={nav:document.querySelector('#weekPager'),prev:document.querySelector('#weekPrev'),next:document.querySelector('#weekNext'),info:document.querySelector('#weekPageInfo')};
function render(){if(!ready)return;
 const q=els.search.value.toLowerCase().trim(),reg=els.region.value,fmt=els.format.value,ind=els.industry.value,key=els.keyword.value;
 const filtered=rows.filter(r=>(!q||[r.name,r.city,r.country,r.description,r.program_focus,r.keywords,r.industries].join(" ").toLowerCase().includes(q))&&(!reg||r.region===reg)&&(!fmt||r.format===fmt)&&(!ind||split(r.industries).includes(ind))&&(!key||split(r.keywords).some(x=>x.toLowerCase()===key.toLowerCase())));
 const pages=totalPages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));currentPage=Math.min(currentPage,pages);
 const begin=(currentPage-1)*PAGE_SIZE,shown=filtered.slice(begin,begin+PAGE_SIZE);
 els.list.innerHTML=shown.map(r=>`<article class="resource week-row${r.isResearch?" kod-row":""}"><div><h2><a class="reference-title" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)}</a></h2><p class="week-place">${esc([r.city,r.country].filter(Boolean).join(", "))}</p><p class="week-edition">${esc(r.edition)}</p></div><div class="week-about"><p class="week-description">${esc(r.description)}</p>${r.program_focus?`<div class="week-focus"><span class="focus-label">Program focus</span><p>${esc(r.program_focus)}</p></div>`:""}</div><div class="week-meta"><span><strong>${esc(r.region)}</strong></span><span>${esc(r.format)}</span><span>${esc(split(r.industries).slice(0,2).join(" · "))}</span></div></article>`).join("");
 els.count.textContent=filtered.length?`${filtered.length} of ${rows.length} platforms · Showing ${begin+1}–${begin+shown.length}`:`0 of ${rows.length} platforms`;
 els.empty.hidden=filtered.length!==0;pager.nav.hidden=filtered.length<=PAGE_SIZE;pager.prev.disabled=currentPage<=1;pager.next.disabled=currentPage>=pages;pager.info.textContent=`Page ${currentPage} of ${pages}`;
}
function resetAndRender(){currentPage=1;render();}
pager.prev.addEventListener('click',()=>{if(currentPage>1){currentPage--;render();document.querySelector('.directory-head').scrollIntoView({block:'start'});}});
pager.next.addEventListener('click',()=>{if(currentPage<totalPages){currentPage++;render();document.querySelector('.directory-head').scrollIntoView({block:'start'});}});

fetch("../data/design-weeks.csv?v=20261028cleanevents",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Could not load design weeks");return r.text()}).then(t=>{const p=parseCSV(t),h=p.shift();const weekRows=p.filter(r=>r[0]).map(r=>Object.fromEntries(h.map((x,i)=>[x,r[i]||""])));
const kod={
name:"Knowledge of Design",city:"Global initiative",country:"",region:"",format:"Research / Index & Directory",
edition:"Research, public index and directory, editions and KoD Connect",
description:"Public index and research archive documenting people, talks, research, design education, editions and international programs across STEAM and design.",
url:"https://brandiejanow.github.io/Knowledge-of-Design/",
keywords:"research; index; directory; STEAM; design knowledge; education; design weeks; public programming; futures; publications",
industries:"Academic Research; Cross-disciplinary Design; Research, History & Education; Design Education; STEAM",
isResearch:true,
program_focus:"Design as knowledge across STEAM disciplines"
};
rows=[...weekRows,kod].sort((a,b)=>a.name.localeCompare(b.name));
els.total.textContent=weekRows.length;populate();populateComparison();ready=true;render()}).catch(()=>{els.count.textContent="The index could not load. Browse the static collection.";compareResult.textContent="Comparison is unavailable until festival records load."});[els.search,els.region,els.format,els.industry,els.keyword].forEach(e=>e.addEventListener("input",resetAndRender));els.clear.addEventListener("click",()=>{els.search.value="";els.region.value="";els.format.value="";els.industry.value="";els.keyword.value="";resetAndRender()});