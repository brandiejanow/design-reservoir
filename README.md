# Design Reservoir

A curated academic-facing research index across design, futures and foresight, and STEAM (science, technology, engineering, arts and mathematics). It connects research, institutions, methods, education, professional pathways, opportunities and relevant recurring public platforms.

**Design Reservoir** began circa 2020 as a collection maintained manually by [Brandie Janow](https://brandiejanow.com/) in spreadsheets and Airtable. In 2026, it moved to GitHub as a maintained, searchable and versioned public resource.

The repository is the source of truth. The human-readable master table lives in [`data/resources.csv`](data/resources.csv), and the public interface is generated from that file. Research tools are selected from the main directory using **Resource type → Research Tool**. The separate research-tools page remains available for direct links but is not part of the main navigation.

## Reading the resource counts

<!-- counts:start -->
**712 searchable records**: 629 resources and 83 recurring design weeks. 517 current or forthcoming dated events.
<!-- counts:end -->

The homepage combines the master resource and recurring design-week datasets. Counts are calculated from the current CSV files; the generated browse manifest records the totals for the static reference pages. Counts refer to separate collections and are not evidence of readership or institutional use.

## Calendar, festival comparison and monthly research notes

The calendar has separate views for upcoming events, active exhibitions, and application deadlines. The active-exhibition view uses announced date ranges and program descriptions; venue hours and access are not inferred. Deadlines are identified from explicit call or deadline titles. Search accepts separate city, subject, month, and year terms; year filtering includes date ranges that cross January 1. Some recurring festival listings also have a separately dated calendar record. Counts refer to records rather than unique programs.

The Design Weeks comparison uses existing source records rather than a second dataset. Program focus and descriptions are the evidence; participation cues describe the program, not observed demographics or attendance.

The [monthly research notes](https://designreservoir.design/research-notes/) cover the collection itself, not individually authored work from other projects. Each dated edition fixes its source snapshot and denominator, links original examples, distinguishes observations from interpretation, and identifies gaps in coverage. Add each new edition to `research-notes/index.html` and `research-notes/issues.json`; rebuild the reference pages so the sitemap includes it. Keep past editions fixed. The directory remains free; any future commissioned work is disclosed separately and must not influence listings.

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
- [`data/events.csv`](data/events.csv): dated global events for the calendar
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

