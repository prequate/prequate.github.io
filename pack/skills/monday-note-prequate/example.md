# Example: One page every Monday

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

Sahyadri Packaging, Nashik, corrugated boxes. Monday 07-12-2026.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Corrugated box manufacturing", "people": 60, "turnover_band": "₹25 to 100 crore", "city": "Nashik", "language": "English and Marathi", "priorities": ["Cash in the bank", "Collections on time", "Steady margins" ], "tools": ["Tally", "WhatsApp", "Excel" ], "success_90_days": "A Monday note every week, read by both partners", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | Your business? | A. Manufacturing |
| Q2 | Which five numbers? | A. The recommended five |
| Q3 | Where do they come from? | A. Tally |
| Q4 | Who reads the note? | B. Me and my partners |

Pasted: open pipeline 62 lakh / 55 lakh / limit 50 lakh, below is bad; overdue over 60 days 18 lakh / 14 lakh / limit 20 lakh, above is bad; and three more.

## Research

Not checked live. Due this week to check with your CA: GST payment for November (around the 20th) and PF and ESI by the 15th.

## The note (three of the five lines shown)

Monday note, 07-12-2026
Open pipeline: ₹62 lakh (last week ₹55 lakh, +13%) OK
Overdue over 60 days: ₹18 lakh (last week ₹14 lakh, +29%) WATCH
Cash in bank: ₹24 lakh (last week ₹31 lakh, -23%) WATCH
What changed
- Overdue: reason not known: ask accounts head.
- Cash: November salaries and a ₹5 lakh board purchase (from the owner).
Needs you this week
1. Call Ganga Foods about ₹6 lakh overdue.
2. Ask the accounts head for the overdue list by Wednesday.

## weekly-numbers.json

```json
{"week_of": "07-12-2026", "numbers": [
 {"name": "Open pipeline", "this_week": 6200000, "last_week": 5500000, "limit": 5000000, "bad_if": "below", "change_pct": 13, "status": "OK", "reason": "", "owner": "Sales head"},
 {"name": "Overdue over 60 days", "this_week": 1800000, "last_week": 1400000, "limit": 2000000, "bad_if": "above", "change_pct": 29, "status": "WATCH", "reason": "not known: ask accounts head", "owner": "Accounts head"}
], "needs_you": [{"action": "Call Ganga Foods about ₹6 lakh", "person": "Owner"}], "due_this_week": ["GST payment for November: check date with CA"]}
```

## weekly-numbers.csv

```csv
week_of,name,this_week,last_week,limit,bad_if,change_pct,status,owner
07-12-2026,Open pipeline,6200000,5500000,5000000,below,13,OK,Sales head
07-12-2026,Overdue over 60 days,1800000,1400000,2000000,above,29,WATCH,Accounts head
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

Overdue is WATCH because it moved ₹4 lakh toward the limit when only ₹6 lakh was left (more than a fifth of the gap).

Checked: each status follows the rule; under 150 words; every reason came from the owner or says "not known".

## Show me

One self-contained page, weekly-numbers.html: five number tiles, each green, amber or red against its limit with the change from last week, and the Monday note beside them. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

Which number worries you most? A. Cash B. Dues C. Stock D. Margin E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Save this setup for next Monday B. Add a chart in the sheet C. Stop here
