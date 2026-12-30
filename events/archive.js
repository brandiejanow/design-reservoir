import { isCall, eligibilityText } from './listings.mjs?v=20261230eligibility';
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  
  const PAGE_SIZE = 8;
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', quote = false;
    for (let i=0;i<text.length;i++) {
      const c=text[i];
      if(c==='"') { if(quote && text[i+1]==='"') {cell+='"';i++;} else quote=!quote; }
      else if(c===','&&!quote) {row.push(cell);cell='';}
      else if((c==='\n'||c==='\r')&&!quote) {if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell='';}
      else cell+=c;
    }
    row.push(cell);if(row.some(Boolean))rows.push(row);
    if(quote) throw new Error('Incomplete CSV');
    const headers=(rows.shift()||[]).map(s=>s.trim().replace(/^\uFEFF/,''));
    if(!headers.includes('name')||!headers.includes('end_date')) throw new Error('Missing archive columns');
    return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,(r[i]||'').trim()]))).filter(r=>r.name);
  }
  const params=new URLSearchParams(location.search);
  const calls=params.get('kind')==='calls';
  const noun=calls?'call':'event';
  let rows=[],first='',other='',extra={},comparing=false;
  const panels=new Map();
  let buttons=[];
  const search=$('search');
  const label=key=>key.replace(/^(Country|City): /,'');
  const count=n=>n+' '+noun+(n===1?'':'s');
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const fmt=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const dates=r=>fmt.formatRange(new Date(r.start_date),new Date(r.end_date));
  const cities=r=>r.city.replace(/, Texas$/,'').replace('Lambaréné, Koula-Moutou, Mouila and Oyem','Lambaréné / Koula-Moutou / Mouila / Oyem').split(/\s+[&/]\s+/).filter(c=>c && !/^(online|nationwide|across .*|ukraine)$/i.test(c));
  const country=r=>'Country: '+r.country;
  const city=(c,r)=>'City: '+c+', '+r.country;
  function entry(r){
    const item=el('article'),when=el('div',null,'when'),title=el('h3');
    const location=[...new Set([r.city,r.country].filter(Boolean))].join(', ');
    when.append(el('strong',dates(r)),el('span',location));
    if(/^https?:\/\//i.test(r.url)){
      const a=el('a',r.name);
      a.href=r.submission_url || r.url;a.target='_blank';a.rel='noopener noreferrer';
      title.append(a);
    }else title.textContent=r.name;
    item.append(when,title);
    if(calls){
      const detail=el('div',null,'call-summary');
      if(r.focus)detail.append(el('strong',r.focus));
      if(r.outcome)detail.append(el('p',r.outcome));
      const info=el('details');
      const line=el('p',null,'eligibility'), emphasis=el('em');
      emphasis.append(el('b','Who could apply'),el('span',' · '+eligibilityText(r,true)));
      line.append(emphasis);
      info.append(el('summary','Original submission details'),line,el('p',r.submission || r.description));
      detail.append(info);
      item.append(detail);
    }else item.append(el('p',r.description));
    return item;
  }
  function section(place,matches){
    const block=el('section'),more=el('button','Show more','show-more');
    if(other)block.append(el('h2',label(place)+' · '+count(matches.length)));
    if(!matches.length)block.append(el('p','No matches. Try another place or a shorter search.','no-results'));
    let shown=0;
    function append(){
      const next=matches.slice(shown,shown+PAGE_SIZE);
      more.remove();
      const start=shown;
      for(const r of next)block.append(entry(r));
      shown+=next.length;
      if(shown<matches.length)block.append(more);
      if(start)block.querySelectorAll('h3 a')[start]?.focus({preventScroll:true});
    }
    more.onclick=append;
    append();
    return block;
  }
  function updateURL(){
    const url=new URL(location.href);
    for(const [key,val] of Object.entries({q:search.value.trim(),place:first,other,year:'',month:'',discipline:'',...extra})){
      if(val)url.searchParams.set(key,val);else url.searchParams.delete(key);
    }
    history.replaceState(null,'',url);
  }
  function caption(){
    $('mapCaption').textContent=!buttons.length?'No places match this search.':comparing?'Select another country in blue.':'Select a country in blue to see its past events.';
  }
  function select(key){
    if(comparing&&first!==key)other=key;
    else if(first===key&&comparing)return;
    else{first=first===key?'':key;other=''}
    comparing=false;
    render();
  }
  // One tab stop for the map, with alphabetical navigation for small countries.
  function initMap(world){
    const svg=$('world');
    svg.setAttribute('viewBox',world.viewBox);

    for(const [name,d] of Object.entries(world.places)){
      const point=Array.isArray(d);
      const part=document.createElementNS('http://www.w3.org/2000/svg',point?'circle':'path');
      const attrs=point?{cx:d[0],cy:d[1],r:8}:{d};
      for(const [attribute,value] of Object.entries(attrs))part.setAttribute(attribute,value);
      svg.append(part);
      const key='Country: '+name;
      if(!rows.some(r=>r.country===name))continue;
      panels.set(key,part);
      part.onmouseenter=part.onfocus=()=>{$('mapCaption').textContent=(comparing?'Compare with ':'')+part.getAttribute('aria-label')};
      part.onmouseleave=part.onblur=caption;
      part.onclick=()=>select(key);
      part.onkeydown=e=>{
        const i=buttons.indexOf(part);
        if(e.key==='Enter'||e.key===' '){e.preventDefault();select(key);return}
        const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
        if(!step)return;
        e.preventDefault();
        const next=buttons[(i+step+buttons.length)%buttons.length];
        part.setAttribute('tabindex','-1');next.setAttribute('tabindex','0');next.focus();
      };
    }
    $('mapPanel').hidden=!panels.size;
    render();
  }
  function updateMap(filtered){
    const counts=new Map();
    for(const row of filtered)counts.set(country(row),(counts.get(country(row))||0)+1);
    buttons=[];
    for(const [key,part] of panels){
      const matches=counts.get(key)||0;
      const active=key===first||key===other;
      part.setAttribute('aria-label',label(key)+' · '+count(matches));
      part.setAttribute('aria-pressed',String(active));
      part.setAttribute('tabindex','-1');
      if(!matches&&!active){
        part.setAttribute('role','presentation');
        continue;
      }
      part.setAttribute('role','button');
      buttons.push(part);
    }
    buttons.sort((a,b)=>a.getAttribute('aria-label').localeCompare(b.getAttribute('aria-label')));
    const current=buttons.includes(document.activeElement)?document.activeElement:buttons[0];
    current?.setAttribute('tabindex','0');
    if(buttons.length<2)comparing=false;
    caption();
  }
  function render(){
    const tokens=norm(search.value.trim()).split(/\s+/);
    const filtered=rows.filter(r=>tokens.every(t=>r.text.includes(t))&&(!extra.discipline||r.category===extra.discipline)
      &&r.months.some(m=>(!extra.year||m.startsWith(extra.year))&&(!extra.month||m.endsWith(extra.month))));
    const list=$('archiveList');list.replaceChildren();list.classList.toggle('pair',Boolean(other));
    const counts=[];
    for(const place of other?[first,other]:[first]){
      const matches=filtered.filter(r=>!place||r.places.includes(place));
      counts.push([label(place),count(matches.length)].filter(Boolean).join(' · '));
      list.append(section(place,matches));
    }
    const summary=other?'Comparing two places':counts[0];
    $('count').textContent=[summary,extra.discipline,[extra.year,extra.month].filter(Boolean).join('-')].filter(Boolean).join(' · ');
    $('clear').hidden=!first&&!search.value&&!Object.keys(extra).length;
    updateMap(filtered);
    $('compare').hidden=!other&&(!first||buttons.length<2);
    $('compare').textContent=other?'End comparison':comparing?'Cancel comparison':'Compare places';
    updateURL();
  }
  async function load(){
    if(calls){
      $('intro').textContent='See what organizers asked for and where they planned to present or publish the work.';
      $('switchKind').href='archive.html';
      $('switchKind').textContent='Past events';
    }
    const response=await fetch('../data/events-archive.csv',{cache:'no-cache'});
    if(!response.ok)throw Error();
    rows=parseCSV(await response.text()).filter(r=>isCall(r)===calls).sort((a,b)=>b.end_date.localeCompare(a.end_date)||a.name.localeCompare(b.name));
    if(calls){
      // Keep the stated purpose when a call closes. A call alone does not confirm publication.
      const readNotes=async file=>{
        try{
          const result=await fetch('../data/'+file+'.json',{cache:'no-cache'});
          const values=result.ok?await result.json():[];
          return Array.isArray(values)?values:[];
        }catch{return []}
      };
      const [recent,archive]=await Promise.all([readNotes('call-details'),readNotes('past-call-details')]);
      const details=new Map(recent.map(n=>[n.name,n]));
      const dated=new Map(archive.map(n=>[n.name+'|'+n.end_date,n]));
      for(const r of rows){
        const note=dated.get(r.name+'|'+r.end_date)||details.get(r.name);
        if(note){Object.assign(r,note)}
      }
    }
    for(const r of rows){
      r.places=[country(r),...cities(r).map(c=>city(c,r))];
      r.months=[];
      const d=new Date(r.start_date.slice(0,7)+'-01T00:00:00Z'),months=[];
      while(d<=new Date(r.end_date)){
        r.months.push(d.toISOString().slice(0,7));
        months.push(d.toLocaleString('en-US',{month:'long',timeZone:'UTC'}));
        d.setUTCMonth(d.getUTCMonth()+1);
      }
      const state=r.country==='United States'&&cities(r).some(c=>['Dallas','Fort Worth','Austin','Houston'].includes(c))?'Texas':'';
      r.text=norm([r.name,r.city,r.country,state,r.region,r.category,r.description,r.keywords,r.focus,r.outcome,r.eligibility,...r.months,...months].join(' '));
    }
    // Preserve earlier links to cities, subjects, months and side-by-side comparisons.
    const place=id=>rows.some(r=>r.places.includes(params.get(id)))?params.get(id):'';
    first=place('place');other=first&&first!==place('other')?place('other'):'';
    for(const id of ['discipline','year','month'])if(params.get(id))extra[id]=params.get(id);
    search.value=params.get('q')||'';
    search.disabled=false;
    search.oninput=render;
    $('compare').onclick=()=>{
      if(other)other='';
      else comparing=!comparing;
      render();
      if(comparing){
        $('mapPanel').scrollIntoView({block:'nearest'});
        buttons.find(b=>b.getAttribute('aria-pressed')==='false')?.focus({preventScroll:true});
      }
    };
    $('clear').onclick=()=>{search.value=first=other='';extra={};comparing=false;render();search.focus()};
    render();
    // Search and direct source links remain available even if the map fails.
    if(!calls)fetch('./world.json').then(r=>r.json()).then(initMap).catch(()=>{$('mapPanel').hidden=true});
  }
  load().catch(()=>{$('count').textContent='Unable to load the archive. Please reload the page.'});
})();
