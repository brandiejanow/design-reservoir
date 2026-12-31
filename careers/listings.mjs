import {formatDate, sourceLink} from "../events/listings.mjs";

export const note = "Design Reservoir is an independent directory. Each title links to the employer’s listing. Employers manage applications and may change or close a vacancy at any time. Please check eligibility and deadlines on the linked page.";

function iso(value) {
  return /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}

// Do not keep a listing indefinitely when an employer has published no deadline.
export function currentJobs(records, today) {
  const seen = new Set();
  const oneWeekAgo = new Date(Date.parse(today) - 7 * 86400000).toISOString().slice(0,10);
  return records.filter(job => {
    const url = new URL(job.url);
    if (!["Design", "GLAM", "STEAM"].includes(job.category) ||
        ![job.title, job.employer, job.location].every(s => typeof s === "string" && s.trim()) ||
        url.protocol !== "https:" || url.username || url.password || url.pathname === "/" ||
        seen.has(url.href) || !iso(job.checked) ||
        (job.deadline !== "" && !iso(job.deadline))) {
      throw Error("Check career listing for " + job.title);
    }
    seen.add(url.href);
    return (!job.deadline || job.deadline >= today) && job.checked >= oneWeekAgo;
  }).sort((a,b) => (a.deadline || "z").localeCompare(b.deadline || "z") ||
    a.title.localeCompare(b.title) || a.employer.localeCompare(b.employer));
}

const esc = string => string.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const time = date => '<time datetime="'+date+'">'+formatDate(date)+'</time>';

export function jobEntry(job) {
  const title = sourceLink({ name: job.title, url: job.url });
  return `<article class="job">
    <div><p class="field">${job.category}</p><h2>${title}</h2></div>
    <div><p class="employer">${esc(job.employer)}</p><p>${esc(job.location)}</p></div>
    <div><p>${job.deadline ? 'Closes ' + time(job.deadline) : 'No closing date listed'}</p>
      <p class="checked">Checked ${time(job.checked)}</p></div>
  </article>`;
}
