# Design Reservoir | Geographic coverage review
**Review date:** December 20, 2026. **Purpose:** editorial source discovery, not a public-facing calendar or a census of the global design sector.

## Executive finding
Design Reservoir has broad geographic reach but uneven depth. The dated file contains 411 rows, of which 326 have a geographic location label and 85 are classified Online. Of those 85, 71 are online submission deadlines and 14 are other online listings. There are 84 distinct non-online country/territory labels and 61 of them (72.6%) have only one or two records. This is a distribution of the Reservoir's listings, not evidence of actual regional activity, importance, readership or demand.

The United States has 105 rows (25.5% of all dated listings, 32.2% of geographic rows). The November 24 US sweep of 50 states and Washington, D.C. added 69 dated entries, 10 continuing records and updated eight entries. That historical editorial intervention helps explain the present concentration; the 69 cannot be assumed to remain a subset of the 105 because of subsequent expiration and changes. The next effort should extend institutional source coverage, without reducing US or other established global coverage.

The main gap is **depth of first-party publishers and continuity**, not just the number of countries. In France, both rows are Design Society meetings in Paris; Ireland has two academic events in Maynooth/Dublin; the Netherlands has a congress and a museum exhibition. These are not evidence that those national design ecosystems have little activity. They indicate that recurring museum, university, agency, research and public-program feeds need additional attention.

## Snapshot and method

- Source of truth: [events.csv](events.csv), Git blob `cbf4f77df444b29648e25893cc1e62279726a0b7`, 411 records; [resources.csv](resources.csv), Git blob `ee38f8576692e804468d3357cd0a6a307ed04966`, 619 records; [design-weeks.csv](design-weeks.csv), Git blob `ffb4d8892959b1445160f17669489513cec8760d`, 83 records. [README](../README.md) identifies these as the dated, permanent and recurring collections and confirms these totals. This review used the main branch data matching the December 20 counts, not a reconstructed historical commit. [US scan coverage](us-scan-2026-11-24-coverage.csv) documents the earlier intervention.
- Parsed complete CSV files with quoted fields, preserving source geography and classification. Each row is counted once, including eligible conferences, multi-month exhibitions, design weeks and deadlines. No date has elapsed before December 20 in the supplied active file; future dates do not independently prove the event will happen.
- Country/region counts come from the recorded country and region labels, without harmonizing political boundaries or resolving hybrid/event organizer geography. The dataset records Caribbean entries under North America. An online call associated with an overseas institution stays Online; do not count it twice. A geographic listing can include hybrid access, so 326 means non-online geography labels, not confirmed exclusively in-person attendance.
- The 619-record master has no structured country or region columns. Its descriptions, names, URLs and keywords identify examples, not a defensible full country inventory. Do not infer geography from top-level domains or publisher headquarters alone. Review source names, canonical hosts, semantic overlap and existing dated/festival references, including [editorial review](editorial-review.csv), [curation review](curation-review.csv), and [Almanac review](almanac-review.csv). No site records have been changed.
- The design-week collection is separate; it cannot be added to the dated dataset or interpreted as 83 scheduled events.

## Geography

| Region as recorded | Dated count | Share of 411 | Share of 326 geographic rows | Recurring weeks |
|---|---:|---:|---:|---:|
| North America | 127 | 30.9% | 39.0% | 17 |
| Europe | 102 | 24.8% | 31.3% | 33 |
| Online | 85 | 20.7% | Not applicable | 0 |
| Asia | 51 | 12.4% | 15.6% | 18 |
| Oceania | 15 | 3.6% | 4.6% | 2 |
| South America | 14 | 3.4% | 4.3% | 6 |
| Africa | 11 | 2.7% | 3.4% | 5 |
| Middle East | 6 | 1.5% | 1.8% | 2 |
| Total | 411 | 100% | 100% | 83 |

North America plus Europe account for 229 geographic rows, or 70.2%. The US, UK and Germany account for 136 rows, or 41.7% of the geographically classified rows. Japan has 23, more than either the UK or Germany. Africa, South America and the Middle East together account for 31 geographic rows, 9.5% of the 326. Oceania has 15, including 11 in Australia. The baseline should retain the strong US, Japan, UK, Germany and established global searches, while increasing discovery depth elsewhere.

### All recorded geographic counts (excludes Online)
- **105**: United States.
- **23**: Japan.
- **17**: United Kingdom.
- **14**: Germany.
- **12**: Canada.
- **11**: Australia.
- **8**: Italy.
- **6**: Finland; Switzerland.
- **4**: Sweden; Spain; Brazil; Denmark; Türkiye.
- **3**: Costa Rica; Qatar; Latvia; India; Portugal; Estonia; China; Singapore; Czech Republic.
- **2**: South Korea; Uzbekistan; Pakistan; Bangladesh; France; South Africa; Colombia; Norway; Uruguay; Peru; Philippines; Indonesia; Ireland; Netherlands; Bolivia; Vietnam.
- **1**: New Caledonia; Fiji; Hong Kong SAR China; Armenia; Luxembourg; Namibia; Morocco; Austria; Chile; Jamaica; Samoa; Thailand; Nepal; New Zealand; Antigua and Barbuda; Egypt; Tunisia; Bhutan; Jordan; Belgium; North Macedonia; Grenada; Iceland; Ukraine; Panama; Slovenia; United Arab Emirates; Georgia; Romania; Albania; Senegal; Lebanon; Curaçao; Nigeria; Poland; Argentina; Greece; Botswana; Ghana; Hungary; Cyprus; Puerto Rico; Tanzania; Mexico; Taiwan.

### Ranked geographic audit
| Priority | Gap | Evidence and response |
|---|---|---|
| 1 | France, Ireland, Netherlands | Two dated rows each. France's two share a Paris Design Society organizer. Reuse MAD and 4TU/Nieuwe Instituut master records; add discovery routes for Cité du design, ENSCI, NCAD, DCCI, IAF, DDF, DAE and TU Delft. |
| 1 | Africa | 11 dated entries across ten country labels, versus five recurring festivals. Kenya has no dated row despite Nairobi Design Week. Ghana and Nigeria one each; Rwanda and Ethiopia zero. Seek locally led university, architecture, public research and futures publishers, not only festival sites. |
| 1 | Latin America and Caribbean | Mexico has one dated row (World Urban Forum 14) despite three recurring weeks; Brazil four; Chile and Argentina one each. South America has 14 in total. Target UNAM, Franz Mayer, FAU-USP, Chile's universities and foresight institutions, plus Caribbean universities and craft archives. |
| 1 | South, East and Southeast Asia | Asia has 51, of which Japan contributes 23. India and China three each, South Korea two; Malaysia has a recurring listing but zero dated. Maintain Japan coverage while adding design schools, technology institutes, national agencies, regional research and public education. |
| 1 | Middle East, Oceania | Middle East six dated; Qatar three, UAE/Jordan/Lebanon one each. Australia contributes 11 of Oceania's 15. Target Gulf and Levant institutions and Pacific-led sources; preserve the existing Saudi events rule (2027 onward only). Do not infer missing dates or manufacture regional entries. |
| 2 | Central/Eastern Europe and thin recurring markets | Slovenia, Croatia, Lithuania, Venezuela and Malaysia/Kenya deserve repeat visits according to their particular gap. The five weeks-only geographic labels are illustrated below. Use original university and public institution channels in local languages rather than relisting festivals. |
| Baseline | Existing high-coverage areas and worldwide online discovery | Continue US, UK, Germany, Japan, Canada, Australia and other established work. Maintain worldwide calls in design, futures and STEAM; use institutional leads for undercovered locations without deleting or replacing valid entries. |

### Recurring platforms with no live dated record
- Venezuela: Caracas Design Week. No dated row in the snapshot. Follow original organizer; only record a new edition when announced, otherwise retain the permanent platform.
- Malaysia: Good Design Week (Swinburne Sarawak). No dated row in the snapshot. Follow original organizer; only record a new edition when announced, otherwise retain the permanent platform.
- Kenya: Nairobi Design Week. No dated row in the snapshot. Follow original organizer; only record a new edition when announced, otherwise retain the permanent platform.
- Croatia: Zagreb Design Week. No dated row in the snapshot. Follow original organizer; only record a new edition when announced, otherwise retain the permanent platform.
- Lithuania: Dizaino savaitė (Lithuanian Design Week). No dated row in the snapshot. Follow original organizer; only record a new edition when announced, otherwise retain the permanent platform.

France, Ireland and the Netherlands each have one recurring platform. The existence of a permanent platform is independent of a specific future edition. Expiration and an unannounced next edition can legitimately leave a geography with no dated rows.

## Institutional audit
A qualitative review of the master shows existing museums, research networks, scholarly publications, methods, educational programs and professional associations. The multi-valued type tags include 231 Research & Reference, 90 Education & Research, 82 Academic Resource, 81 Archive & Collection, 78 Professional Organization, and 44 Museum & Collection records. Tags overlap and are not mutually exclusive; these counts establish coverage types, not country totals.

| Institutional pattern | Evidence | Editorial response |
|---|---|---|
| Existing primary institution without a current event | Musée des Arts Décoratifs, Nieuwe Instituut, 4TU.Design United already have permanent records. | Monitor their program pages; never create another institutional record just to obtain a link. |
| Related but narrower indexed material | NID Master's program and Dsource; Irish Design Week; Dutch Design Week; RMIT Practice Research Portal; Sharjah Biennial. | Track parent or distinct department announcements without duplicating existing degrees, research resources, dates or festival records. |
| Distinct ecosystem source not found as standalone entry | ENSCI, NCAD In Public, Museo Franz Mayer, African Futures Institute, FAU-USP, ECLAC/ILPES foresight, Tongji College, Pacific research publishers. | Review as discovery channels first. A resource can later be added only after evaluation against the master and editorial criteria. |
| Overreliance on event-led discovery | Most sparse markets have only a conference, call or festival entry; online submissions are 71 records. | Look for institutional programs outside major annual events, including research seminars, graduation exhibitions, collections, field studies, public policy resources, lab work and community-facing educational programs. |
| Discipline mix | 82 Architecture & Built Environment, 48 Research, History & Education, 38 Design Education, 37 STEAM, 15 Futures & Foresight, 6 Speculative, Critical & Futures. | Retain architectural coverage; direct new institutional discovery toward futures scholarship, art-science, design science, craft/material research, socially situated design and cultural documentation. Do not pad any category. |

## Prioritized original-source directory

The companion [geographic-discovery-sources.csv](geographic-discovery-sources.csv) contains 68 source routes: 33 first-priority regional routes, 26 second-priority regional routes and 9 global baseline routes. It is an **editorial watchlist**, not an import file for the master or events calendar. It lists geographic scope, source type, suggested search languages, discovery URL, supporting evidence URL, research focus, existing-record overlap, proposed rotation, handling notes, verification status and review date.

Priority represents expected marginal discovery yield and current coverage gaps, not prestige or evidential certainty.
- P1: first regional rotation. Use one small batch (e.g., 4–6 publishers per week) in the existing discovery process. Favor the countries with few dated rows and current calendars. Continue until the first rotation is complete; do not promise that all P1 sites are checked every week.
- P2: research-led follow-up, with a small monthly rotating batch. Some are stable institutional seed pages, not proven ongoing dated feeds. Locate a current original program page before treating the source as a date feed.
- G: existing global watch routes only. Reuse Cumulus, WDO, DRS, WFSF, Science Gallery Network, Fab Foundation, World Design Weeks, UNESCO Creative Cities and UNESCO Futures Literacy. A member or aggregator listing is a lead, not primary verification of a third-party event. Use the actual host's official page.

The list intentionally gives France, Ireland and the Netherlands more depth, but **59 regional sources distribute across all seven recorded geographic regions**: Europe 15, Asia 12, Africa 10, South America 8, Middle East 6, North America 5, Oceania 3. Several source scopes encompass multiple countries. Source language is a suggested search preference, not a claim that all material is translated.

### Operating rule: improve the existing discovery process, not create another one
1. Before selecting a source, consult the existing daily review log and candidate URLs. Skip sources recently checked for the same purpose; preserve latest/timestamp and unresolved notices. Use the P1/P2 priority queue only for long-tail first-party routes not already covered. Do not run a duplicate daily search or add a second automation.
2. Search relevant native-language terms (agenda, actualités, événements; agenda, convocatorias, investigación; eventos, pesquisa; and local-language equivalents for public talks, research calls and exhibitions). Translate for comprehension, but verify dates against the original publisher.
3. Extract source URL, host, program title, date and scope; verify public access, venue/country, deadline time zone where applicable, registration, cost, cancellation or changes and relevance. Preserve source attribution and original titles. Do not infer dates from prior annual programs, HTTP health, social announcements or third-party calendars.
4. Route each item correctly: new active event or opportunity to the existing dated workflow, durable research or institutional resource to the master review, recurring design week to the existing recurring record; expired items to archive. Check canonical URL, normalized title, organizer, edition and dates across live records and review logs. Legitimate deadline plus event can coexist, with the deadline online and host geography recorded separately if future metadata supports it.
5. Within 30 days, review breadth by region, country/territory labels, distinct original publishers, source type, discipline, language, dates and reasons for rejection. Compare unique new eligible records per source, not raw scraping volume. Within 90 days, assess whether undercovered areas are producing more valid records. No country quotas, invented minimums, or deletion of existing entries for balance; the objective is more original coverage, not parity for its own sake.
6. After later approval of any schema change, consider a separate publisher source registry with source ID, publisher country/scope, content geography, canonical URL, last attempted check, last verified check, non-public review notes and status. The master has no country field today, so no fictional resource-country counts are presented. Keep global, online and country-specific dimensions distinct.

**Limits:** This is a snapshot of the three repository files and a candidate list checked against first-party web evidence on December 20. Institutional comparison by name, domain and semantic relation is not exhaustive geographic coding of every master record; alias overlap still requires item-level checks. The official Nieuwe Instituut site blocked automated retrieval, so its watch route is retained from the existing master and flagged for manual verification. Some sources have an institutional or past-program evidence page but an unconfirmed recurring feed, marked accordingly. No new dated listing, permanent resource, public page, scheduled task or current research run is created by this audit.
