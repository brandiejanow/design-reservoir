# Design Reservoir

A curated reference index for design, design-related futures and foresight, STEAM and GLAM. Standalone art programming and general cultural listings are outside its scope. It includes design collections, interdisciplinary scientific and technical research, and professional resources for galleries, libraries, archives and museums.

**Design Reservoir** began circa 2020 as a collection maintained manually by [Brandie Janow](https://brandiejanow.com/) in spreadsheets and Airtable. In 2026, it moved to GitHub as a maintained, searchable and versioned public resource.

The repository is the source of truth. The human-readable master table lives in [`data/resources.csv`](data/resources.csv), and the public interface is generated from that file. Research tools are selected from the main directory using **Resource type → Research Tool**. The separate research-tools page remains available for direct links but is not part of the main navigation.

## Reading the resource counts

<!-- counts:start -->
**751 searchable records**: 668 resources and 83 recurring design weeks. The directory includes 44 memberships. 447 current or forthcoming events and 101 calls for submissions.
<!-- counts:end -->

The homepage combines resources, memberships and recurring design weeks. An association already in the directory counts once. Counts come from the current data files; the generated browse manifest records the totals for the static reference pages. Counts refer to separate collections and are not evidence of readership or institutional use.

## Careers

[Careers](careers/) links each position to the employer’s own vacancy or recruitment service. Keep these vacancies in [data/careers.json](data/careers.json), separate from calls and permanent resources. Record the official title, employer, location (country last), category (Design, GLAM or STEAM), direct HTTPS URL, deadline and date checked. Enter both dates as YYYY-MM-DD. Leave the deadline as an empty string when the employer gives none.

Check each vacancy at the source daily. Confirm the role, location, date and availability of applications before updating `checked`. Remove filled, withdrawn or expired posts. Both the searchable directory and [plain list](browse/careers/) omit past deadlines and records that have gone more than a week without verification. Run `node scripts/build_reference.mjs` to refresh the plain list and validate the data.

## Memberships

[Memberships](memberships/) lists professional associations that individuals can join. The location filter refers to the organization. Check the italic line for applicant requirements. Use [data/memberships.json](data/memberships.json) for the subject, benefits, eligibility, official membership link, sources and date checked. Include `resource_url` when the organization already has an entry in the master CSV. Use the same URL as that entry to keep it searchable once. Check both student and international options before adding a group.

## Calendar, design weeks, and monthly research notes

The [calendar](events/) shows programs people can attend, including exhibitions. [Calls & Deadlines](calls/) lists papers, proposals and applications in order of their due dates. Each title opens the source directly. Old bookmarks automatically forward to the source. Dates come from organizers. Check the venue for opening hours and admission. You can search by city, subject, month, or year. Events that span two years appear in searches for either year.

The Design Weeks index compares programs using the organizers’ own descriptions. A recurring program can also have a calendar listing for a specific year.

The [monthly research notes](https://designreservoir.design/research-notes/) explore questions about design through examples from the collection. Each edition explains how we chose those examples, names the sources in the text, and describes what the evidence can tell us. The directory is free to use. Funding for separate studies has no effect on the listings.

## Suggest a research resource

Use the [Resource suggestion form](https://github.com/brandiejanow/design-reservoir/issues/new?template=suggest-resource.yml) to recommend an official scholarly source, institution, archive, educational resource, research tool, or relevant design platform. Submissions enter an editorial review process for relevance, provenance, currency and duplication. The Academic Research filter includes scholarly journals, universities, teaching collections and academic-facing research initiatives.

## Current status

- Active reference records, including research tools classified by research workflow, are maintained in the master CSV.
- Design Atlas classification records across ten families; Furniture design and Service design each appear in two families in the searchable [Design Atlas](atlas/)
- *The Design Almanac 2026* has been reconciled section by section; changed, retired, generic, or unverified items are documented in [`data/almanac-review.csv`](data/almanac-review.csv)
- **83 active or recurring global design weeks and citywide design festivals** are maintained in the [Design Weeks Index](design-weeks/) and also appear in the main directory under **Resource type → Design Week** and in the Events Calendar as recurring platforms
- Current and forthcoming dated global events across design, futures and foresight in the [Events Calendar](events/); see the generated count above. The calendar also includes a searchable directory of recurring Design Weeks.
- ANTICIPATE's individual original research publications are indexed as separate reference resources, while its event calendar is treated as a discovery source. Dated events require confirmation from their original organizers.
- [Knowledge of Design](https://brandiejanow.github.io/Knowledge-of-Design/index.html) is a resource in the main directory, linked to its official public website
- Academic and cultural research sources from the Middle East and Gulf are included when relevant. Current events outside Saudi Arabia are assessed individually, while Saudi event listings remain restricted to eligible 2027-and-later programs. Earlier editorial decisions remain accessible through Git history.
- automated URL auditing checks resource entries, design weeks, dated events and internal page links weekly and on manual request
- a daily workflow removes dated events from the active calendar after their end date; previous records are transferred to the public historical archive and retained in Git history
- completed festival editions are excluded from the Events Calendar; their permanent listings stay in the Design Weeks Index even when next-edition dates are unannounced

## United States scan, November 24, 2026

The [state coverage record](data/us-scan-2026-11-24-coverage.csv) documents primary-source checks across all 50 states and Washington, D.C. This curated scan added **69 current or announced dated listings** and **10 continuing research and educational resources**, and updated **8 existing event or design-week records**. It covers current programs and announced 2027 dates; exhibitions with published 2028 closing dates retain their full runs. It is a source-based selection, not a census of every local activity.

The [review and evidence table](data/us-scan-2026-11-24-review.csv) records additions, source URLs, access conditions, rights notes, corrections, exclusions and unresolved cases. Recurring programs remain separate from closed application calls. No existing active record required removal in this pass: all active end dates were on or after the review date, and no confirmed cancellation of an existing listing was found. Completed and canceled discovery candidates were kept out of the active calendar. HTTP reachability was not used as proof that an event was taking place.

## Knowledge of Design research

Original research inquiries, including [Design Ecosystems](https://brandiejanow.github.io/Knowledge-of-Design/research.html#design-ecosystems), are maintained in the separate Knowledge of Design archive. Design Reservoir links to that initiative as a scholarly resource while maintaining its broader global directory.

## Research tools and scholarly workflows

The [Research Tools Index](research-tools/) is curated around scholarly discovery, assessing evidence, writing and references, qualitative/field research, data analysis and visualization, and open publication/collaboration. It includes tools used in futures, STEAM, cultural research, humanities and design; research software is not a substitute for original evidence. Source descriptions disclose scope limitations, publishing access, AI reliability and relevant commercial restrictions when known.

- The master tool records remain in [`data/resources.csv`](data/resources.csv) under resource type `Research Tool`.
- [`data/research-tool-workflows.csv`](data/research-tool-workflows.csv) holds only the workflow classifications for the separate page, avoiding duplicated descriptions and URLs.
- [`data/research-tool-review.csv`](data/research-tool-review.csv) records deliberately excluded, transitional or unresolved research tools. An inaccessible website alone does not establish that a provider is defunct.
- New candidates require review of their original provider documentation and a demonstrable research use; tools that are discontinued, unverifiable, overly narrow or duplicative should not automatically remain active.


**Browse by page or resource type**

The primary navigation focuses on Design Atlas, Design Weeks and Events Calendar. Research tools, academic journals, archives and other record types belong to the filters in the main index. The Design Atlas page is no longer counted as its own resource record.

**Browsable keyword filters**

The general and design-week directories preserve original source keywords for full-text searching but show a compact selection of recurring topics in their dropdowns. This prevents hundreds of one-off keywords from overwhelming users without hiding those topics from search.

## Design Almanac integration

The revised *Design Almanac 2026* is treated as a source for the Reservoir, not merely as inspiration. Its named organizations, museums and collections, mentorship pathways, cited research sources, global observances, and current non-design-week recurring platforms have been incorporated or explicitly logged for review.

The full import accounting is documented in [`data/almanac-import-manifest.csv`](data/almanac-import-manifest.csv).

The ten-family Design Atlas is preserved separately as structured data in [`data/design-atlas.csv`](data/design-atlas.csv). It retains the Almanac classification and records later reviewed additions with source labels.

## What belongs here

**Scope clarification (November 2026):** The collection is intended for research, education, cultural and public programs, publications, institutions, methods and documentation, not as a directory of commercial design studios, architecture firms, individual portfolios, furniture brands or retail businesses. A private organization may be retained when it offers substantial original research, a publicly useful scholarly collection, or documented learning materials. The former commercial studio and product-brand entries were removed from the active master directory and remain recoverable through Git history.


Design Reservoir is an academic-facing knowledge resource spanning **futures / foresight, STEAM, and design**, not a design-only events listing. Appropriate sources include university labs and peer-reviewed research, government and intergovernmental datasets, credible think tanks, evidence-based methods, teaching resources, interdisciplinary STEAM projects, professional associations, museums, research archives, critical publications, substantive opportunities, and ongoing conferences or biennials relevant to the research fields.

**Editorial fit and quality**

- Prefer identifiable publishers, original research or primary-source documentation, specific learning/research value, clear provenance, and working public URLs.
- Evaluate submitted links as candidates: do not add everything received. Assess academic/research relevance, current operation, and whether an existing entry already covers the same resource.
- Distinguish verified official websites from independently validated academic findings; a working website alone is not evidence of research quality.
- Treat commercial/paid directories transparently, including eligibility, membership, or editorial-selection requirements.
- Keep permanent research records distinct from date-sensitive events and expiring competitions or calls. Remove completed or canceled items from the **active events calendar**, preserving earlier states in Git history.
- Keep a recurring institution or festival only while current operation can be established; when its most recent edition has ended, do not describe that edition as upcoming.
- Do not add an inactive or superseded institution merely because its historic name appears on another index.

**Maintenance**

- [Automated full-link audit](.github/workflows/link-check.yml): weekly or manually, checks directory resources, design weeks, events and HTML page links, publishing a downloadable report as a workflow artifact; the repository JSON is a historical snapshot. HTTP status is evidence of URL reachability, **not** evidence that an institution or event is still active.
- [Daily event expiration](.github/workflows/refresh-events.yml): transfers elapsed records from [`data/events.csv`](data/events.csv) to [`data/events-archive.csv`](data/events-archive.csv) and avoids repeating exact archive entries. Elapsed dates are not confirmation that an event took place.
- Editorial checks of cancellations, replacements, new findings, classification quality, and evidence of continuing operation remain necessary: URL health alone cannot prove an event is happening.
- Preserve original references, publisher credit and licensing constraints; the dataset has no blanket open license.

## Repository files

- [`data/resources.csv`](data/resources.csv): the active directory in a spreadsheet-like table
- [`research-tools/index.html`](research-tools/index.html): dedicated research-tool directory filtered by scholarly workflow
- [`data/design-atlas.csv`](data/design-atlas.csv): the design-discipline Design Atlas
- [`data/design-weeks.csv`](data/design-weeks.csv): separate Design Weeks dataset
- [`data/events.csv`](data/events.csv): dated listings. Give standalone calls a clear deadline or application title. Keep conference dates separate.
- In each call, put the applicant requirements in `eligibility` and list the official pages in `eligibility_sources`. Use `scope` to distinguish confirmed international invitations (`worldwide`), limits on location or affiliation (`restricted`), and unconfirmed country rules (`unspecified`). Never infer citizenship from the venue. Use `submission` for shorter instructions when the description repeats these terms. Keep the original deadline with each past call.
- [`data/call-details.json`](data/call-details.json): the subject of each call and what selection means, matched by exact listing name. Check the organizer’s terms before describing a publication or payment.
- [`data/editorial-review.csv`](data/editorial-review.csv): excluded or retired entries and explicit reasons
- [`data/link-audit-latest.json`](data/link-audit-latest.json): last committed URL audit snapshot; current reports are in the GitHub Actions artifacts
- [`data/almanac-import-manifest.csv`](data/almanac-import-manifest.csv): what from the Almanac went where
- [`data/almanac-review.csv`](data/almanac-review.csv): items intentionally held from the Almanac
- [`data/curation-review.csv`](data/curation-review.csv): screened submissions and obsolete or unconfirmed resources, with reasons and next actions
- [`index.html`](index.html): public Design Reservoir webpage
- [`events/index.html`](events/index.html): date-organized Events Calendar

You do not need to edit the code files yourself to maintain the Reservoir.

## Publishing

Public site:

**https://designreservoir.design/**

## Licensing

No open license has been applied yet. Please do not republish the dataset wholesale without permission while the licensing approach is being finalized.

## Editorial writing style

Do not use em dashes in website copy, research writing, public data labels, metadata, or documentation. Use commas, colons, parentheses, or full stops as appropriate. Preserve the intended meaning and source attribution when revising historical text. Treat this as the standard for future updates.

## Classification and link review

- **Resource type** identifies what a resource provides, such as an index, archive, research source, professional organization, event or tool. Multiple accurate types use semicolons; the public filters recognize each type.
- **Industries** identifies the disciplines genuinely addressed by the resource. Use the same labels in the main directory, Design Weeks and Design Atlas. Assign research, futures, STEAM and heritage only when the publisher's content supports them.
- **Keywords** identify the topics, methods, locations and uses described by the source. Preserve specific tags instead of adding broad subjects to every entry.
- **Design Weeks** records retain their actual format (week, festival or biennial), location, subjects and next confirmed or last documented edition. Knowledge of Design is separately identified as a research initiative and directory, rather than counted as a design festival.
- **Events** use consistent subject classifications and searchable keywords. Dates must come from organizers or documented primary sources.
- The automated link audit checks source URLs and page links, distinguishes redirects and access restrictions, and retains results in `data/link-audit-latest.json`. HTTP 403/429 responses are not automatically treated as broken links. Verify the current purpose and date of each source separately from URL accessibility.

## Publication review standard

Public copy describes research, methods, participants, evidence, dates and findings in clear, direct sentences. Use American English, affirmative wording and varied sentence structures. Keep the focus on information that readers can verify or investigate. Original quotations, formal institution names, historical event titles, citations and URLs retain their source wording. Review public pages, search descriptions, data labels and publication summaries before each release.

