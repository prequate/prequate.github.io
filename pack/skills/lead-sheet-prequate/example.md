# Example: One sheet for every lead

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

Deccan Pumps & Motors, Pune, sells pumps to contractors and housing societies. Today is 08-12-2026.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Pumps and motors for contractors and housing societies", "people": 22, "turnover_band": "₹10 to 25 crore", "city": "Pune", "language": "Marathi and English", "priorities": ["No lead lost in WhatsApp", "Faster quotes", "More society orders" ], "tools": ["Google Sheets", "WhatsApp", "A diary" ], "success_90_days": "Every lead in one sheet, none quiet for 7 days", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | Typical order size? | B. ₹50,000 to ₹5 lakh |
| Q2 | Where do leads live today? | E. Other: WhatsApp and a diary |
| Q3 | Who updates the sheet? | B. 2 or 3 people |
| Q4 | Which sheet? | A. Google Sheets |
| Q5 | Stages? | A. New, Contacted, Quote sent, Negotiating, Won, Lost |

The owner pasted 5 leads from the diary (no phone numbers). Two lines were the same firm and product, so they were merged.

## Research

Not checked live. For the top firms by value, check their own website or IndiaMART listing before the next call.

Score rule used: value ₹2 lakh and over 40, ₹1 to 2 lakh 30, under ₹1 lakh 10, missing 0; stage Negotiating 30, Quote sent 20, Contacted 10, New 5; touched in 3 days 30, in 7 days 15, older 0.

## leads.json

```json
{"leads": [
 {"source": "Diary", "name": "Kulkarni", "firm": "Sai Residency Society", "product": "2 HP booster pump x 2", "value_inr": 186000, "stage": "Quote sent", "last_touch": "27-11-2026", "next_action": "Call on the quote", "next_action_date": "02-12-2026", "owner": "Amol", "score": 50, "quiet": true, "check": ""},
 {"source": "WhatsApp", "name": "Farhan", "firm": "Shah Builders", "product": "Submersible 5 HP", "value_inr": 240000, "stage": "Negotiating", "last_touch": "06-12-2026", "next_action": "Send revised price", "next_action_date": "08-12-2026", "owner": "Owner", "score": 100, "quiet": false, "check": ""},
 {"source": "Diary", "name": "", "firm": "Green Acres Farm", "product": "Solar pump", "value_inr": 0, "stage": "New", "last_touch": "", "next_action": "First call", "next_action_date": "08-12-2026", "owner": "Neha", "score": 5, "quiet": false, "check": "CHECK: value and contact name missing"}
]}
```

## leads.csv

```csv
Source,Name,Firm,Phone,Product,Value,Stage,Last touch,Next action,Next date,Owner,Quiet?,Score
Diary,Kulkarni,Sai Residency Society,add in sheet,2 HP booster pump x 2,186000,Quote sent,27-11-2026,Call on the quote,02-12-2026,Amol,QUIET,50
WhatsApp,Farhan,Shah Builders,add in sheet,Submersible 5 HP,240000,Negotiating,06-12-2026,Send revised price,08-12-2026,Owner,,100
Diary,,Green Acres Farm,add in sheet,Solar pump,,New,,First call,08-12-2026,Neha,,5
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

Formulas: L2 =IF(OR(G2="Won", G2="Lost", H2=""), "", IF(TODAY()-H2>=7, "QUIET", "")); red rows with =$L2="QUIET"; value by stage =SUMIFS($F:$F, $G:$G, N2).

Open value by stage: Negotiating ₹2.4 lakh; Quote sent ₹1.86 lakh; New: value missing. Call first today: Shah Builders (100), then Sai Residency Society (50, quiet 11 days).

Checked: stage totals add to ₹4.26 lakh; every open lead has an owner and a next date; one CHECK row listed; no value invented.

## Show me

One self-contained page, leads.html: a bar chart of leads by stage, the hot leads and 7-day red alerts as cards with score and owner, and the 7-day plan as a board. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

Where do most leads come from? A. Referrals B. IndiaMART C. Walk-ins and calls D. Site visits E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Write follow-ups for the QUIET leads B. Add a source report C. Stop here
