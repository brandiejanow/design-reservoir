// Generate static reference pages from the master CSV files. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import {splitListings, sourceLink, callEntry, formatDate} from "../events/listings.mjs";
import {family, memberName, withMemberships} from "../memberships/directory.mjs";
import {currentJobs, jobEntry, note as careersNote} from "../careers/listings.mjs";
/* GENERATOR_START */
function generate(data,today){
 const base="https://designreservoir.design/",files={},esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function csv(t){let rows=[],r=[],s="",q=false;for(let i=0;i<t.length;i++){let c=t[i];if(q){if(c==='"'&&t[i+1]==='"'){s+='"';i++}else if(c==='"')q=false;else s+=c}else if(c==='"')q=true;else if(c===','){r.push(s);s=""}else if(c==='\n'){r.push(s);rows.push(r);r=[];s=""}else if(c!=='\r')s+=c}if(s||r.length){r.push(s);rows.push(r)}let h=rows.shift();if(q||rows.some(r=>r.length!==h.length&&r.some(Boolean)))throw Error("Malformed CSV");return rows.filter(r=>r[0]).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]||""])))}
 const slug=s=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90)||"record",hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(36)},split=s=>(s||"").split(";").map(x=>x.trim()).filter(Boolean),safe=s=>/^https?:\/\//i.test(s||"")?s:"#";
 const raw=csv(data["data/resources.csv"]),members=JSON.parse(data["data/memberships.json"]);
 const known=new Set(raw.map(r=>r.url)), seen=new Set();
 for(const m of members){
   if(![m.name,m.field,m.country,m.focus,m.eligibility,m.benefits,m.last_checked].every(Boolean)||
      !m.sources?.includes(m.url)||!/^https:\/\//.test(m.url)||seen.has(m.url))throw Error("Check membership source for "+m.name);
   if(m.resource_url&&!known.has(m.resource_url))throw Error("Missing directory entry for "+m.name);
   seen.add(m.url);
 }
 const rs=withMemberships(raw,members),ws=csv(data["data/design-weeks.csv"]),ev=csv(data["data/events.csv"]),archive=csv(data["data/events-archive.csv"]);
 const all=[...rs.map(r=>({...r,kind:"resource"})),...ws.map(r=>({...r,kind:"week",resource_type:r.format==="Design Week"?"Design Week":"Design Week; "+r.format}))].sort((a,b)=>a.name.localeCompare(b.name));
 const link=(path,label)=>`<a href="${esc(base+path)}">${esc(label)}</a>`;
 function put(path,title,desc,body){let url=base+path,img=base+"assets/social-preview.png",t=title+" | Design Reservoir",d=desc.slice(0,155);files[path+"index.html"]=`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t)}</title><meta name="description" content="${esc(d)}"><link rel="canonical" href="${esc(url)}"><link rel="icon" href="${base}assets/favicon.png"><link rel="stylesheet" href="${base}styles.css?v=20261230members"><meta property="og:type" content="website"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(t)}"><meta name="twitter:description" content="${esc(d)}"><meta name="twitter:image" content="${img}"></head><body class="reference-page"><header class="site-nav" id="top"><a class="site-home" href="${base}">Design Reservoir</a><nav class="reference-nav" aria-label="Sections">${link("browse/","Browse")} ${link("events/","Events Calendar")} ${link("calls/","Calls & Deadlines")} ${link("memberships/","Memberships")} ${link("careers/","Careers")} ${link("events/archive.html","Archive")}</nav></header><main><section class="hero compact-hero"><h1>${esc(title)}</h1><p class="intro">${esc(desc)}</p></section><section class="directory static-directory">${body}</section></main><footer class="reservoir-footer"><nav aria-label="Footer"><a href="#top">Back to top</a></nav></footer></body></html>\n`}
 const ids=new Set();for(const r of all){r.path="browse/"+(r.kind==="week"?"weeks/":"resources/")+slug(r.name)+"-"+hash(r.url)+"/";if(ids.has(r.path))throw Error("Duplicate path "+r.path);ids.add(r.path)}
 const memberRows=members.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(m=>
   `<article class="membership" data-field="${esc(m.field)}" data-family="${family(m.field)}" data-place="${esc(m.country)}" data-short="${esc(m.short)}">
      <div><p class="location">${esc(m.field)} · ${esc(m.country)}</p>
        <h2>${sourceLink({...m,name:memberName(m)})}</h2></div>
      <div><p class="focus">${esc(m.focus)}</p>
        <p>${esc(m.benefits)}</p>
        <p class="join"><em><b>Who can join</b> · ${esc(m.eligibility)}</em></p></div>
    </article>`).join("\n");
 files["memberships/index.html"]=data["memberships/index.html"].replace(/<!-- memberships:start -->[\s\S]*?<!-- memberships:end -->/,()=>`<!-- memberships:start -->\n${memberRows}\n<!-- memberships:end -->`);
 const summary=r=>[r.kind==="week" && [r.city,r.country].filter(Boolean).join(", "),r.edition,r.description].filter(Boolean).join(". ");
 const record=r=>`<li>${sourceLink(r.membership_url ? {...r,url:r.membership_url} : r)}${r.program_focus?`<p class="program-focus">Program focus · ${esc(r.program_focus)}</p>`:""}<p>${esc(summary(r))}</p>${r.eligibility?`<p><em>Who can join · ${esc(r.eligibility)}</em></p>`:""}<small>Source checked ${esc(r.last_checked||"date unavailable")}</small></li>`;
 const list=rr=>`<ul class="static-records">${rr.map(record).join("")}</ul>`;
 const groups=new Map();function group(kind,label,r){if(!label)return;const key=kind+":"+label.toLowerCase();if(!groups.has(key))groups.set(key,{kind,label,rows:[]});const g=groups.get(key);if(!g.rows.includes(r))g.rows.push(r)}
 for(const r of all){for(const i of split(r.industries))group("industry",i,r);for(const k of split(r.keywords))group("topic",k,r);for(const t of split(r.resource_type))group("type",t,r);if(r.kind==="week")group("region",r.region,r);if(split(r.resource_type).includes("Archive & Collection"))group("collection","Archives and collections",r);if(split(r.resource_type).includes("Research Tool"))group("collection","Research tools",r);if(split(r.industries).includes("Academic Research"))group("collection","Academic research",r)}
 const gg=[...groups.values()].filter(g=>g.kind!=="topic"||g.rows.length>=5).sort((a,b)=>a.label.localeCompare(b.label));for(const g of gg)g.path="browse/"+g.kind+"/"+slug(g.label)+"-"+hash(g.label.toLowerCase())+"/";
 // Only previously published URLs need redirects.
 const redirects={};
 function keepBookmark(path,r){
   const file=path+"index.html";
   if(!fs.existsSync(file))return;
   const url=new URL(r.url);
   if(!["http:","https:"].includes(url.protocol)||url.origin===new URL(base).origin)throw Error("Expected source URL for "+r.name);
   const href=esc(url.href);
   redirects[file]=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${href}"><link rel="canonical" href="${href}"><title>${esc(r.name)}</title></head><body><a href="${href}">${esc(r.name)}</a></body></html>\n`;
 }
 for(const r of all)keepBookmark(r.path,r);
 for(const g of gg)put(g.path,g.label,`${g.rows.length} resources. Select a title to visit the source.`,list(g.rows));
 const labels={industry:"Industries",type:"Resource types",topic:"Topics",region:"Design weeks by region",collection:"Starter collections"};let sections=Object.keys(labels).map(k=>`<h2${k==="collection"?' id="collections"':""}>${labels[k]}</h2><ul class="static-links">${gg.filter(g=>g.kind===k).map(g=>`<li>${link(g.path,g.label)} (${g.rows.length})</li>`).join("")}</ul>`).join("");
 let pages=[];for(let i=0;i<all.length;i+=100){let n=i/100+1,path="browse/all/"+n+"/";pages.push(path);put(path,`All resources, page ${n}`,`Resources ${i+1} to ${Math.min(i+100,all.length)} of ${all.length}.`,list(all.slice(i,i+100))+`<nav class="pagination" aria-label="Browse pages">${n>1?link("browse/all/"+(n-1)+"/","Previous page"):""}<span>Page ${n} of ${Math.ceil(all.length/100)}</span>${i+100<all.length?link("browse/all/"+(n+1)+"/","Next page"):""}</nav><p>${link("browse/","Browse index")}</p>`)}
 const {events:active,calls}=splitListings(ev,ws,today);
 const notes=new Map(JSON.parse(data["data/call-details.json"]).map(r=>[r.name,r]));
 for(const call of calls){
   const note=notes.get(call.name);
   if(note){Object.assign(call,note)}
 }
 for(const r of [...archive,...ev])keepBookmark("browse/events/"+slug(r.name)+"-"+hash(r.url+"|"+r.start_date)+"/",r);
 const datesFor=r=>formatDate(r.start_date)+(r.start_date===r.end_date?"":" – "+formatDate(r.end_date));
 const place=r=>[...new Set([r.city,r.country].filter(Boolean))].join(", ");
 const years=[...new Set(active.flatMap(r=>{let a=[];for(let y=Math.max(Number(today.slice(0,4)),Number(r.start_date.slice(0,4)));y<=Number(r.end_date.slice(0,4))&&a.length<20;y++)a.push(String(y));return a}))].sort();
 function evList(rr){return `<ul class="static-records">${rr.map(r=>`<li>${sourceLink(r)}<p>${datesFor(r)} · ${esc(place(r))}</p><p>${esc(r.description)}</p></li>`).join("")}</ul>`}
 for(const y of years){const rr=active.filter(r=>r.start_date<=y+"-12-31"&&r.end_date>=y+"-01-01");put("browse/calendar/"+y+"/","Design events "+y,`Announced events with dates in ${y}. Consult organizers before making plans.`,`<p>${link("events/","Events Calendar")}</p>${evList(rr)}`)}
 const m=today.slice(0,7),monthly=active.filter(r=>r.start_date.slice(0,7)<=m&&r.end_date.slice(0,7)>=m);
 put("browse/calendar/this-month/","Design events this month",`Current and announced events during ${m}. Consult organizers for dates and access.`,evList(monthly));
 put("browse/","Browse the collection",`${all.length} resources and recurring design weeks. These pages are readable without JavaScript.`,`${sections}<h2 id="calendar">Calendar by year</h2><ul>${years.map(y=>`<li>${link("browse/calendar/"+y+"/","Design events "+y)}</li>`).join("")}<li>${link("browse/calendar/this-month/","This month")}</li></ul><h2>All resources</h2><ul>${pages.map((p,i)=>`<li>${link(p,"Page "+(i+1))}</li>`).join("")}</ul>`);
 const ical=s=>String(s||"").replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,"),date=s=>s.replace(/-/g,""),end=s=>{let d=new Date(s+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+1);return date(d.toISOString().slice(0,10))},fold=s=>{let lines=[],line="",n=0;for(const ch of s){let cp=ch.codePointAt(0),k=cp<128?1:cp<2048?2:cp<65536?3:4;if(n+k>73){lines.push(line);line=" ";n=1}line+=ch;n+=k}return [...lines,line].join("\r\n")};
 files["events/calendar.ics"]=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Design Reservoir//Events//EN","CALSCALE:GREGORIAN","X-WR-CALNAME:Design Reservoir",...active.flatMap(r=>["BEGIN:VEVENT","UID:"+hash(r.name+"|"+r.url+"|"+r.start_date)+"@design-reservoir","DTSTAMP:"+date(today)+"T000000Z","DTSTART;VALUE=DATE:"+date(r.start_date),"DTEND;VALUE=DATE:"+end(r.end_date),"SUMMARY:"+ical(r.name),"LOCATION:"+ical([r.city,r.country].filter(Boolean).join(", ")),"DESCRIPTION:"+ical("Announced dates; confirm with organizer. "+r.description),"URL:"+safe(r.url),"END:VEVENT"]),"END:VCALENDAR"].map(fold).join("\r\n")+"\r\n";
 const eventFallback=active.slice().sort((a,b)=>a.start_date.localeCompare(b.start_date)||a.name.localeCompare(b.name)).slice(0,12).map(r=>`<article class="event-entry"><div class="event-day"><span>${datesFor(r)}</span></div><div><h3 class="event-name">${sourceLink(r)}</h3><p class="event-place">${esc(place(r))}</p></div><div class="event-detail"><p class="event-type">${esc(r.category)}</p><p class="event-desc">${esc(r.description)}</p></div></article>`).join("\n");
 if(data["events/index.html"]){files["events/index.html"]=data["events/index.html"].replace(/<!-- event-fallback:start -->[\s\S]*?<!-- event-fallback:end -->/,"<!-- event-fallback:start -->\n"+eventFallback+"\n<!-- event-fallback:end -->");}
 const callsFallback=calls.map(callEntry).join("\n")||"<p>No upcoming deadlines.</p>";
 files["calls/index.html"]=data["calls/index.html"].replace(/<!-- calls-fallback:start -->[\s\S]*?<!-- calls-fallback:end -->/,()=>`<!-- calls-fallback:start -->\n${callsFallback}\n<!-- calls-fallback:end -->`);
 const jobs=currentJobs(JSON.parse(data["data/careers.json"]),today);
 put("browse/careers/","Careers","Select a position to visit the employer’s listing.",(jobs.map(jobEntry).join("\n")||"<p>There are no current listings.</p>")+`<p>${esc(careersNote)}</p>`);
 const core=["calls/","","careers/","atlas/","design-weeks/","events/","events/archive.html","research-tools/","futures/","design-ecosystems/","suggest/","research-notes/",...JSON.parse(data["research-notes/issues.json"]||"[]").map(issue=>"research-notes/"+issue+"/")],urls=[...core,...Object.keys(files).filter(x=>x.endsWith("index.html")&&x!=="events/index.html"&&x!=="calls/index.html").map(x=>x.slice(0,-10))];if(new Set(urls).size!==urls.length)throw Error("Duplicate sitemap URL");
 const categories={resources:[],weeks:[],events:[],topics:[],pages:[]};
 for(const u of urls) {
   const k=(!u||u.startsWith("browse/all/"))?"resources":
     (u==="design-weeks/"||u.startsWith("browse/region/"))?"weeks":
     (u==="calls/"||u.startsWith("events/")||u.startsWith("browse/calendar/"))?"events":
     /^browse\/(industry|type|topic|collection)\//.test(u)?"topics":"pages";
   categories[k].push(u);
 }
 for(const [k,items] of Object.entries(categories)){files["sitemap-"+k+".xml"]='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+items.map(x=>`  <url><loc>${esc(base+x)}</loc></url>`).join("\n")+"\n</urlset>\n";}
 files["sitemap.xml"]='<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(categories).map(k=>`  <sitemap><loc>${base}sitemap-${k}.xml</loc></sitemap>`).join("\n")+"\n</sitemapindex>\n";
 files["data/browse-manifest.json"]=JSON.stringify({records:all.length,resources:rs.length,weeks:ws.length,memberships:members.length,groups:gg.length,events:active.length,calls:calls.length,sitemapUrls:urls.length,paths:all.map(r=>({name:r.name,url:r.url,description:summary(r),path:r.path}))},null,2)+"\n";
 const fallback=all.slice(0,12).map(r=>`<article class="resource"><h2>${sourceLink(r.membership_url ? {...r,url:r.membership_url} : r)}</h2><p class="description">${esc(summary(r))}</p><div class="taxonomy"><span><strong>${esc(r.resource_type)}</strong></span><span>${esc(r.industries)}</span><span>Last recorded source check: ${esc(r.last_checked||"Not recorded")}</span></div></article>`).join("\n");
 // Rebuild the first page from the current source records.
 const replaceBlock=(html,key,value)=>{const re=new RegExp("<!-- "+key+":start -->[\\s\\S]*?<!-- "+key+":end -->");if(!re.test(html))throw Error("Missing homepage "+key+" markers");return html.replace(re,()=>`<!-- ${key}:start -->\n${value}\n<!-- ${key}:end -->`)};
 let home=replaceBlock(data["index.html"],"static-fallback",fallback);
 const countText=`Showing ${all.length?"1–"+Math.min(12,all.length):"0"} of ${all.length} results`;
 files["index.html"]=home.replace(/(<p id="resultCount"[^>]*>)[^<]*(<\/p>)/,(_,a,b)=>a+countText+b);

 if(data["README.md"]){const line="<!-- counts:start -->\n**"+all.length+" searchable records**: "+rs.length+" resources and "+ws.length+" recurring design weeks. The directory includes "+members.length+" memberships. "+active.length+" current or forthcoming events and "+calls.length+" calls for submissions.\n<!-- counts:end -->";files["README.md"]=data["README.md"].includes("<!-- counts:start -->")?data["README.md"].replace(/<!-- counts:start -->[\s\S]*?<!-- counts:end -->/,line):data["README.md"].replace("## Reading the resource counts","## Reading the resource counts\n\n"+line);}
 return {...files,...redirects}
}
/* GENERATOR_END */
const inputs=Object.fromEntries(['data/resources.csv','data/careers.json','data/memberships.json','memberships/index.html','data/design-weeks.csv','data/events.csv','data/events-archive.csv','index.html','README.md','events/index.html','calls/index.html','data/call-details.json','research-notes/issues.json'].map(p=>[p,fs.readFileSync(p,'utf8')]));
const outputs=generate(inputs,new Date().toISOString().slice(0,10));
fs.rmSync('browse',{recursive:true,force:true});
for(const [p,content] of Object.entries(outputs)){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,content);}
console.log('Generated '+Object.keys(outputs).length+' files');
