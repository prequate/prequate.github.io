# Example: Which three first

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

Kaveri Steels, Mysuru, TMT bars and structural steel to contractors, about ₹40 crore a year, 35 people.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "TMT bars and structural steel to contractors", "people": 35, "turnover_band": "₹25 to 100 crore", "city": "Mysuru", "language": "Kannada and English", "priorities": ["Collect dues faster", "Follow up every quote", "One weekly numbers note" ], "tools": ["Tally", "WhatsApp", "Paper for sales" ], "success_90_days": "Three AI tools in daily use", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | What do you do? | B. Trading or distribution |
| Q2 | Turnover? | B. ₹10 to 100 crore |
| Q3 | Where does most of the work live? | D. Tally, plus paper for sales |
| Q4 | Team size? | B. 10 to 50 |
| Q5 | How far this week? | B. Medium |

Typed: the irritation is "₹30 to 40 lakh stuck with customers"; owner of the work: Divya, accounts.

## Research

Not checked live. Check the current price in rupees of the AI app you choose on its pricing page; WhatsApp Business is free on the phone.

## Three first (estimates, assumptions shown)

1. Chase payments: ₹30 to 40 lakh outstanding; collecting even a fifth early frees about ₹6 lakh (estimate).
2. One sheet for every lead: sales is on paper, so this is the "write it down" step.
3. Chase a quiet lead: once leads are in one sheet.

## ai-plan.json

```json
{"business": {"activity": "trading", "turnover_band": "10-100 crore", "team": "35", "work_lives_in": "Tally and paper"}, "level": "Medium", "picks": [
 {"tool": "Chase payments", "why": "Money stuck with customers", "rupees_30_days_estimate": 600000, "owner": "Divya"},
 {"tool": "One sheet for every lead", "why": "Sales on paper", "rupees_30_days_estimate": 0, "owner": "Owner"},
 {"tool": "Chase a quiet lead", "why": "Quotes go unanswered", "rupees_30_days_estimate": 0, "owner": "Divya"}
], "days": [{"day": 1, "task": "Export receivables from Tally; run Chase payments", "who": "Divya", "minutes": 30, "done_means": "Ageing table and call-first list", "done": false}]}
```

## ai-plan.csv

```csv
day,task,who,minutes,done_means,done
1,Export receivables from Tally; run Chase payments,Divya,30,Ageing table and call-first list,no
2,Owner checks and sends the first 5 reminders,Owner,20,5 sent,no
3,Write every open lead into the sheet,Owner,30,All leads in one sheet,no
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

Checked: each pick matches the irritation; every task has a person; paper starts with "write it down"; no result promised.

## Show me

One self-contained page, ai-plan.html: the three first AI tools as cards with hours and rupees saved, and the 7-day plan as a board with names on it. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

Who on your team is most comfortable with phones and apps? A. Accounts B. Sales C. My son or daughter D. Nobody yet E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Start Chase payments now B. Make the lead sheet first C. Stop here
