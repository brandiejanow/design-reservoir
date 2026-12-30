/* Archive explorer: no external dependencies; all views derive from the same CSV. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  
  const PAGE_SIZE = 15;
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
  let rows=[], pages=[0,0];
  const controls=['search','place','other','discipline','year','month'];
  const val=id=>$(id).value;
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const fmt=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const dates=r=>fmt.formatRange(new Date(r.start_date),new Date(r.end_date));
  const cities=r=>r.city.replace(/, Texas$/,'').replace('Lambaréné, Koula-Moutou, Mouila and Oyem','Lambaréné / Koula-Moutou / Mouila / Oyem').split(/\s+[&/]\s+/).filter(c=>c && !/^(online|nationwide|across .*|ukraine)$/i.test(c));
  const country=r=>'Country: '+r.country;
  const city=(c,r)=>'City: '+c+', '+r.country;
  function options(id,arr,label){
    const target=label?el('optgroup'):$(id);
    if(label){target.label=label;$(id).append(target)}
    for(const v of new Set(arr))target.append(new Option(v.replace(/^(Country|City): /,''),v));
  }
  function entry(r){
    const item=el('article'),meta=el('div',null,'when'),body=el('div'),title=el('h3');
    meta.append(el('strong',dates(r)),el('span',[...new Set([r.city,r.country].filter(Boolean))].join(', ')));
    if(/^https?:\/\//i.test(r.url)){
      const a=el('a',r.name);a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';title.append(a);
    }else title.textContent=r.name;
    body.append(title,el('p',r.description),el('small',r.category));
    if(r.source||r.archive_url){
      const details=el('details');details.append(el('summary','Source'));
      if(r.source)details.append(el('p',r.source));
      if(/^https?:\/\//i.test(r.archive_url)){const a=el('a','Listing history');a.href=r.archive_url;details.append(a)}
      body.append(details);
    }
    item.append(meta,body);return item;
  }
  function render(){
    const first=val('place');
    if(!first||first===val('other'))$('other').value='';
    $('other').disabled=!first;
    for(const o of $('other').options)o.disabled=!!first&&first===o.value;
    const places=val('other')?[first,val('other')]:[first];
    const tokens=norm(val('search').trim()).split(/\s+/);
    const filtered=rows.filter(r=>tokens.every(t=>r.text.includes(t))&&(!val('discipline')||r.category===val('discipline'))&&r.months.some(m=>(!val('year')||m.startsWith(val('year')))&&(!val('month')||m.endsWith(val('month')))));
    const list=$('archiveList');list.replaceChildren();list.classList.toggle('pair',places.length===2);
    const counts=[];
    places.forEach((place,i)=>{
      const matches=filtered.filter(r=>!place||r.places.includes(place));
      const block=el('section'),name=place.replace(/^(Country|City): /,'');
      const count=matches.length+' '+(matches.length===1?'listing':'listings');
      counts.push((name?name+' · ':'')+count);
      if(places.length===2)block.append(el('h2',name+' · '+count));
      block.tabIndex=-1;
      const start=pages[i]*PAGE_SIZE;
      if(!matches.length)block.append(el('p','No listings match these filters.'));
      matches.slice(start,start+PAGE_SIZE).forEach(r=>block.append(entry(r)));
      if(matches.length>PAGE_SIZE){
        const nav=el('nav',null,'pagination');nav.setAttribute('aria-label',name||'Archive pages');
        const step=(text,delta,disabled)=>{const b=el('button',text);b.disabled=disabled;b.onclick=()=>{pages[i]+=delta;render();list.children[i].focus();list.children[i].scrollIntoView()};return b};
        nav.append(step('Previous',-1,!start),el('span',(pages[i]+1)+' / '+Math.ceil(matches.length/PAGE_SIZE)),step('Next',1,start+PAGE_SIZE>=matches.length));block.append(nav);
      }
      list.append(block);
    });
    $('count').textContent=places.length===1?counts[0]:'Comparing two places';
    const url=new URL(location.href);
    for(const id of controls){const key=id==='search'?'q':id;if(val(id))url.searchParams.set(key,val(id));else url.searchParams.delete(key)}
    history.replaceState(null,'',url);
  }
  function reset(){pages=[0,0];render()}
  async function load(){
    const response=await fetch('../data/events-archive.csv',{cache:'no-cache'});
    if(!response.ok)throw Error();
    rows=parseCSV(await response.text()).sort((a,b)=>b.start_date.localeCompare(a.start_date)||a.name.localeCompare(b.name));
    for(const r of rows){
      r.places=[country(r),...cities(r).map(c=>city(c,r))];
      r.months=[];
      const d=new Date(r.start_date.slice(0,7)+'-01T00:00:00Z');
      while(d<=new Date(r.end_date)){r.months.push(d.toISOString().slice(0,7));d.setUTCMonth(d.getUTCMonth()+1)}
      const state=r.country==='United States'&&cities(r).some(c=>['Dallas','Fort Worth','Austin','Houston'].includes(c))?'Texas':'';
      r.text=norm([r.name,r.city,r.country,state,r.region,r.category,r.description,r.keywords,r.months.join(' ')].join(' '));
    }
    for(const id of ['place','other']){
      options(id,rows.map(country).sort((a,b)=>a.localeCompare(b)),'Countries and territories');
      options(id,rows.flatMap(r=>r.places.slice(1)).sort((a,b)=>a.localeCompare(b)),'Cities');
    }
    options('discipline',rows.map(r=>r.category).sort());
    options('year',rows.flatMap(r=>r.months.map(m=>m.slice(0,4))).sort().reverse());
    for(let m=0;m<12;m++)$('month').append(new Option(new Date(2026,m,1).toLocaleString('en-US',{month:'long'}),String(m+1).padStart(2,'0')));
    const params=new URLSearchParams(location.search);
    for(const id of controls){
      const value=params.get(id==='search'?'q':id);
      if(value&&(id==='search'||[...$(id).options].some(o=>o.value===value)))$(id).value=value;
      $(id).addEventListener(id==='search'?'input':'change',reset);
    }
    $('clear').onclick=()=>{controls.forEach(id=>$(id).value='');reset();$('search').focus()};
    render();
  }
  load().catch(()=>{$('count').textContent='Unable to load past events. Please reload the page.'});
})();
