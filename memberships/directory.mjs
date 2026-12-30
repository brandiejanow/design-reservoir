// Use the same association names and links in interactive and static results.
const industries = {
  Architecture: "Architecture & Built Environment",
  Design: "Cross-disciplinary Design",
  Galleries: "Arts & Cultural Heritage",
  Museums: "Arts & Cultural Heritage",
  Libraries: "Research, History & Education",
  Archives: "Research, History & Education",
  Arts: "Arts & Cultural Heritage",
  Technology: "Digital / UX / Product"
};
export function family(field) {
  if (["Archives","Galleries","Libraries","Museums"].includes(field)) return "GLAM";
  if (["Science","Technology","Engineering","Arts","Mathematics"].includes(field)) return "STEAM";
  return "Design";
}
export function memberName(m) {
  return m.short && !m.name.includes(m.short) ? m.name+" ("+m.short+")" : m.name;
}
export function withMemberships(resources, members) {
  const records = new Map(resources.map(r=>[r.url,r]));
  for (const m of members) {
    const url = m.resource_url || m.url;
    const r = records.get(url);
    const description = m.focus+". "+m.benefits;
    const theme = family(m.field);
    const fields = [...new Set([m.field, theme, m.country, m.short, "memberships"])];
    if (r) {
      // Keep published resource paths and their original source URLs stable.
      records.set(url, {...r, membership_url:m.url, description, eligibility:m.eligibility,
        keywords:[r.keywords,m.name,...fields].filter(Boolean).join("; "),
        resource_type:r.resource_type+"; Membership",last_checked:m.last_checked});
    } else {
      records.set(url, {name:memberName(m),description,eligibility:m.eligibility,url:m.url,
        resource_type:"Professional Organization; Membership",
        industries:[industries[m.field],theme==="STEAM"?"STEAM":""].filter(Boolean).join("; "),
        keywords:fields.filter(Boolean).join("; "),last_checked:m.last_checked});
    }
  }
  return [...records.values()];
}
