# Example: Build my own tool

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

A machine shop in Rajkot that makes castings to order.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Castings made to order", "people": 40, "turnover_band": "₹10 to 25 crore", "city": "Rajkot", "language": "Gujarati and English", "priorities": ["On-time delivery", "Fewer missed job dates", "Less paper on the floor" ], "tools": ["Tally", "WhatsApp", "Paper job cards" ], "success_90_days": "Every job date visible on one sheet", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | Where is the irritation? | C. Stock or production |
| Q2 | Where does the information start? | B. Paper |
| Q3 | Who types each entry? | D. A supervisor on the floor |
| Q4 | What should turn red? | A. A date that has passed |
| Q5 | What form? | A. Google Sheet |

Typed: "I never know which job is late until the customer calls." Repeated back: "So the supervisor cannot see which jobs are past their promised date, which costs angry calls and lost repeat orders. Is that it?" Yes.

## Research

Not checked live. A Google Sheets project-tracker template may do part of this; check the template gallery first.

## The brief

Build: a job tracker. For: the floor supervisor. Looked at by: the owner, every morning. Typed in: under 1 minute per job. Turns red when: the promised date has passed and the job is not dispatched. Not in this version: costing, photos. Done after one week: no customer calls about a late job we did not already know.

## tool-spec.json

```json
{"tool": "Job tracker", "for": "Floor supervisor", "columns": [
 {"name": "Job no", "type": "text", "options": [], "note": ""},
 {"name": "Customer", "type": "text", "options": [], "note": ""},
 {"name": "Promised date", "type": "date", "options": [], "note": "DD-MM-YYYY"},
 {"name": "Status", "type": "dropdown", "options": ["Moulding", "Machining", "Ready", "Dispatched"], "note": ""}
], "formulas": [{"cell": "E2", "formula": "=IF(AND(D2<>\"Dispatched\", C2<TODAY()), \"LATE\", \"\")"}], "red_rule": "Custom formula =$E2=\"LATE\" on A2:E500", "summary_box": [{"label": "Late jobs", "formula": "=COUNTIF(E:E, \"LATE\")"}], "done_means": "No surprise late-job calls for one week"}
```

## tool.csv

```csv
Job no,Customer,Promised date,Status,Late?
SAMPLE-101,Sample Pumps,01-12-2026,Machining,
SAMPLE-102,Sample Valves,15-12-2026,Moulding,
SAMPLE-103,Sample Motors,28-11-2026,Dispatched,
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

Test: on 08-12-2026, SAMPLE-101 shows LATE and turns red; SAMPLE-102 is blank; SAMPLE-103 is blank because it is dispatched.

Checked: smallest tool that removes the irritation; formulas point at the right columns; it sends nothing and deletes nothing; sample rows only.

## Show me

One self-contained page, tool-spec.html: the job sheet's columns as labelled cards, one sample job row with its date turning red, who types it on the floor and when, and the 7-day plan as a board. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

Who checks the sheet each morning? A. Me B. Production head C. A supervisor D. Nobody yet E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Add a WhatsApp summary each morning B. Add a column for the machine C. Stop here
