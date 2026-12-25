# Example: Find the right tool

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

A building-material trader in Belagavi with four salespeople.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Building-material trading", "people": 15, "turnover_band": "₹10 to 25 crore", "city": "Belagavi", "language": "Kannada and English", "priorities": ["Sales follow-up", "One sheet for the team", "Faster quotes" ], "tools": ["Tally", "WhatsApp" ], "success_90_days": "Four salespeople on one daily sheet", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | Which part of the business? | A. Sales and leads |
| Q2 | What should you get at the end? | B. A sheet |
| Q3 | Who uses it? | D. The whole team |
| Q4 | How often? | C. Every day |

Typed: "my salesmen don't update anything and I find out about lost orders late".

## Research

Not checked live. A free Google Sheets template could also work; check the template gallery before building anything new.

## The answer

Job: keep every open lead and its next step in one place for the sales team, as a shared sheet. Is that the job? Yes.

| Tool | Score | Why |
|---|---|---|
| One sheet for every lead | 3 | Built for this job, with a 7-day quiet alert |
| Chase a quiet lead | 1 | Writes the messages, not the sheet |
| Build my own tool | 1 | Not needed; a tool exists |

Use: One sheet for every lead. Then: Chase a quiet lead, on the rows marked QUIET, every Monday.

## tool-match.json

```json
{"job": "Keep every open lead and its next step in one place for the sales team, as a shared sheet", "scores": [
 {"tool": "One sheet for every lead", "score": 3, "why": "Built for this job"},
 {"tool": "Chase a quiet lead", "score": 1, "why": "Messages, not the sheet"}
], "use": "One sheet for every lead", "then": "Chase a quiet lead on QUIET rows", "change_to_ask": "", "nothing_fits": false, "first_line_to_type": "Use lead-sheet-prequate"}
```

## tool-match.csv

```csv
tool,score,why
One sheet for every lead,3,Built for this job
Chase a quiet lead,1,"Messages, not the sheet"
Build my own tool,1,Not needed; a tool exists
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

Checked: no tool stretched; the scores back the answer; the first line is ready to paste.

## Show me

One self-contained page, tool-match.html: one match card (job, the tool that fits, why, the first three steps) and the 7-day plan as a board. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

What slows your salespeople most? A. Quotes B. Chasing replies C. Stock checks D. Travel E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Start One sheet for every lead now B. Show me the follow-up tool too C. Stop here
