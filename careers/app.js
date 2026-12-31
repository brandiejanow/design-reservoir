import {currentJobs, jobEntry} from "./listings.mjs";

const byId = id => document.getElementById(id);
const q = byId("q"), field = byId("field"), place = byId("place"), sort = byId("sort");
const fold = value => value.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim();
const country = job => job.location.split(",").at(-1).trim();

async function loadCareers() {
  const res = await fetch("../data/careers.json", {cache: "no-cache"});
  if (!res.ok) throw Error("Career listings unavailable");
  const jobs = currentJobs(await res.json(), new Date().toISOString().slice(0,10));
  const countries = [...new Set(jobs.map(country))].sort((a,b) => a.localeCompare(b));
  for (const name of countries) place.add(new Option(name, name));

  function update() {
    const words = fold(q.value).split(/\s+/);
    const matches = jobs.filter(job => {
      const text = fold([job.title, job.employer, job.location, job.category].join(" "));
      return words.every(word => text.includes(word)) &&
        (!field.value || job.category === field.value) &&
        (!place.value || country(job) === place.value);
    });
    if (sort.value !== "deadline") {
      matches.sort((a,b) => a[sort.value].localeCompare(b[sort.value]));
    }
    byId("results").innerHTML = matches.map(jobEntry).join("");
    const count = matches.length;
    byId("resultCount").textContent = count + (count === 1 ? " position" : " positions");
    byId("empty").hidden = count !== 0;
    byId("clear").hidden = !jobs.length;
    byId("filters").hidden = !jobs.length;
    if (!jobs.length) byId("empty").textContent = "There are no current listings. Please check again soon.";
  }

  q.addEventListener("input", update);
  for (const el of [field, place, sort]) el.addEventListener("change", update);
  byId("clear").addEventListener("click", () => {
    field.value = place.value = q.value = "";
    sort.value = "deadline";
    update();
    q.focus();
  });
  update();
  byId("fallback").hidden = true;
}

loadCareers().catch(() => {
  byId("resultCount").textContent = "Unable to load current listings.";
});
