const byId = id => document.getElementById(id);
const fields = ["q","field","place"].map(byId);
const [search, subject, place] = fields;
const normalize = s => s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const choices = [...document.querySelectorAll(".membership")].map(el => ({
  el, field:el.dataset.field, family:el.dataset.family,
  places:el.dataset.place.split(" and "),
  words:normalize([el.textContent,el.dataset.family,el.dataset.short].join(" "))
}));
for(const [menu, values] of [
  [subject,choices.map(c=>c.field)], [place,choices.flatMap(c=>c.places)]
]){
  for (const v of [...new Set(values)].sort()) menu.add(new Option(v,v));
}
const url = new URL(location.href);
function update() {
  const query=normalize(search.value);
  const terms=query.split(" ").filter(Boolean);
  const exact=!!query && choices.some(c=>normalize(c.el.dataset.short)===query);
  let shown=0;
  for (const c of choices) {
    const match = (!subject.value || subject.value===c.field || (subject.value!=="Design" && subject.value===c.family))
      && (!place.value || c.places.includes(place.value))
      && (exact ? normalize(c.el.dataset.short)===query : terms.every(t=>c.words.includes(t)));
    c.el.hidden = !match;
    if (match) shown++;
  }
  byId("count").textContent=shown===choices.length ? shown+" memberships" : shown+" of "+choices.length+" memberships";
  byId("empty").hidden=shown>0;
  for (const el of fields) {
    const value=el.value.trim();
    if(value) url.searchParams.set(el.id,value);
    else url.searchParams.delete(el.id);
  }
  history.replaceState(null,"",url);
}
for (const el of fields) {
  el.value=url.searchParams.get(el.id)||"";
  if(el.selectedIndex===-1)el.selectedIndex=0;
  el.addEventListener("input",update);
}
byId("clear").addEventListener("click",()=>{
  for (const el of fields) el.value="";
  update();
  search.focus();
});
update();
byId("filters").hidden=false;
byId("clear").hidden=false;
