# Example: Find schemes worth checking

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

A food-processing unit in Dharwad district, Karnataka, making ready-to-cook mixes.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Food processing: ready-to-cook mixes", "people": 20, "turnover_band": "Under ₹10 crore", "city": "Dharwad district", "language": "Kannada and English", "priorities": ["Fund a new machine", "Get Udyam sorted", "Grow sales outside Karnataka" ], "tools": ["Tally", "WhatsApp" ], "success_90_days": "One scheme application filed with my CA", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | Main activity? | A. We make things |
| Q2 | Turnover? | A. Under ₹10 crore |
| Q3 | Plant and machinery? | A. Under ₹2.5 crore |
| Q4 | On Udyam? | C. Not sure |
| Q5 | The need? | B. Money for a machine or a new unit |

Typed: Karnataka, Dharwad. Women founder terms: yes, please check.

## Research

Not checked live in this example. The figures below are from the skill's starting list, read on official pages on 2 Dec 2026; open each official page again before acting.

## Shortlist (worth checking, not "you qualify")

| Scheme | Run by | Why it may fit | Verify | Link |
|---|---|---|---|---|
| Udyam registration | Ministry of MSME | Needed for most MSME benefits; free | Size class: likely micro (your CA confirms) | udyamregistration.gov.in |
| CGTMSE | CGTMSE trust with banks | Collateral-free loan for a machine | Bank's current fee; whether your bank uses it | cgtmse.in |
| Stand-Up India | SIDBI with banks | Woman founder, new venture | Only for a first new unit; 51% holding | standupmitra.in |

Skipped: TReDS (no large buyers yet); PMEGP (existing unit, not new).

## schemes.json

```json
{"profile": {"state": "Karnataka", "activity": "manufacturing", "turnover_band": "under 10 crore", "investment_band": "under 2.5 crore", "udyam": "not sure"}, "checked_on": "02-12-2026", "schemes": [
 {"name": "Udyam registration", "run_by": "Ministry of MSME", "why_it_may_fit": "Free; opens most MSME benefits", "verify": ["Size class with CA"], "papers": ["PAN of the firm", "GST registration"], "link": "https://udyamregistration.gov.in", "source_date": "02-12-2026", "status": "to-check"},
 {"name": "CGTMSE", "run_by": "CGTMSE with banks", "why_it_may_fit": "Collateral-free loan for a machine", "verify": ["Bank's fee", "Ceiling for our loan size"], "papers": ["Project report", "Machine quotation"], "link": "https://www.cgtmse.in", "source_date": "02-12-2026", "status": "to-check"}
]}
```

## schemes.csv

```csv
name,run_by,why_it_may_fit,link,source_date,status
Udyam registration,Ministry of MSME,Free; opens most MSME benefits,https://udyamregistration.gov.in,02-12-2026,to-check
CGTMSE,CGTMSE with banks,Collateral-free loan for a machine,https://www.cgtmse.in,02-12-2026,to-check
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

Message to the CA (under 120 words, three questions): are we micro on Udyam; would CGTMSE suit a ₹40 lakh machine loan; any Karnataka scheme for food processing this year?

Checked: every figure has an official source and date; nothing says "you qualify"; all links are official sites. Rules change. This is a draft for your CA to check.

## Show me

One self-contained page, schemes.html: scheme cards with what each gives, who runs it, the source and a papers-ready checklist, and the 7-day plan as a board. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

Who files papers for you? A. My CA B. Me C. An agent D. Nobody yet E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Draft the papers checklist in detail B. Ask about Karnataka's own schemes C. Stop here
