// Classify the listing itself. Many actual conferences also mention proposals in their descriptions.
export function isCall(row) {
  if (row.listing_type) return row.listing_type === "call";
  return /\b(?:deadlines?|application (?:window|period)|calls? for (?:papers|proposals|entries|abstracts|submissions|applications|projects|artists)|open call|submissions? (?:due|close)|applications? (?:due|close))\b/i.test(row.name);
}

const months = "January February March April May June July August September October November December".split(" ");
const iso = (year,month,day) => year+"-"+String(month+1).padStart(2,"0")+"-"+day.padStart(2,"0");
function editionDates(edition) {
  // Only turn explicit dates into calendar entries. An announced year alone is not a date.
  const m = edition.trim().match(/^(\d{1,2})(?: ([A-Za-z]+)(?: (\d{4}))?)?\s*[–-]\s*(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  if (!m) return;
  const a=months.indexOf(m[2]||m[5]), b=months.indexOf(m[5]);
  if (a<0||b<0) return;
  return [iso(m[3]||(+m[6]-(a>b)),a,m[1]),iso(m[6],b,m[4])];
}

export function splitListings(rows, weeks, today) {
  const dated = rows.filter(r=>/^\d{4}-\d\d-\d\d$/.test(r.start_date)&&/^\d{4}-\d\d-\d\d$/.test(r.end_date)&&r.start_date<=r.end_date&&r.end_date>=today);
  const calls = dated.filter(isCall).sort((a,b)=>a.end_date.localeCompare(b.end_date)||a.name.localeCompare(b.name));
  const events = dated.filter(r=>!isCall(r));
  for(const w of weeks) {
    const dates=editionDates(w.edition);
    if(!dates || dates[1]<today) continue;
    const [start_date,end_date]=dates;
    const existing=events.find(e=>e.start_date===start_date && e.end_date===end_date &&
      (e.url===w.url || e.name.toLowerCase().startsWith(w.name.toLowerCase())));
    if(existing) {
      existing.week=true;
      existing.program_focus=w.program_focus;
    } else events.push({...w,start_date,end_date,category:"Design Week",week:true});
  }
  events.sort((a,b)=>a.start_date.localeCompare(b.start_date)||a.name.localeCompare(b.name));
  return {events,calls};
}

const esc = s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function sourceLink(r) {
  if (!/^https?:\/\//i.test(r.url)) return esc(r.name);
  return `<a class="reference-title" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)}</a>`;
}
export function formatDate(d) {
  return new Date(d+"T12:00:00Z").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
}
export function eligibilityText(r, past = false) {
  const rules = r.eligibility || "";
  const location = r.scope === "unspecified" || !rules || !r.scope
    ? (past ? "Citizenship and residency rules were unconfirmed." : "Check with the organizer about citizenship and residency.")
    : "";
  return [rules, location].filter(Boolean).join(" ");
}
export function callEntry(r) {
  const dates=r.start_date!==r.end_date?`<span>Opens ${formatDate(r.start_date)}</span>`:"";
  const focus=r.focus?`<p class="call-focus"><span>Focus</span>${esc(r.focus)}</p>`:"";
  const outcome=r.outcome?`<div class="call-outcome"><h4>What happens if selected</h4><p>${esc(r.outcome)}</p></div>`:"";
  return `<article class="call-entry">
    <div><p class="call-due">Due <time datetime="${esc(r.end_date)}">${formatDate(r.end_date)}</time>${dates}</p><h3>${sourceLink(r.submission_url ? {...r,url:r.submission_url} : r)}</h3></div>
    <div>${focus}${outcome}<details><summary>Submission details</summary>
      <p class="eligibility"><em><b>Who can apply</b> · ${esc(eligibilityText(r))}</em></p>
      <p>${esc(r.submission || r.description)}</p></details></div>
  </article>`;
}
