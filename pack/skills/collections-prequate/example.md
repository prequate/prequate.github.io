# Example: Chase payments

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

Chamundi Electricals, Mysuru, wires, switches and lighting. Today is 08-12-2026.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Electrical goods trading", "people": 18, "turnover_band": "₹10 to 25 crore", "city": "Mysuru", "language": "Kannada and English", "priorities": ["Collect dues over 60 days", "Fewer disputes", "Steady cash for stock" ], "tools": ["Tally", "WhatsApp Business" ], "success_90_days": "Nothing over 90 days", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | Who owes you most? | A. Dealers and distributors |
| Q2 | Total overdue? | C. ₹25 lakh to ₹1 crore |
| Q3 | Where are the bills? | A. Tally age-wise outstanding |
| Q4 | Udyam micro or small? | B. Small |
| Q5 | Message language? | D. Each customer's own |

Pasted: four bills from Tally (no phone numbers or GSTIN). Mahesh Traders says 12 cartons on SE-1288 arrived damaged.

## Research

Not checked live. For your own notes only (never in a message): ask your CA how the MSME delayed-payment rule (45 days, interest at three times the RBI bank rate) applies; check samadhaan.msme.gov.in and rbi.org.in.

## Ageing and call-first list

| Customer | Overdue (₹) | Oldest days | Stage |
|---|---|---|---|
| Sri Sai Electricals | 4,12,000 | 103 | Final |
| Royal Lighting | 5,40,000 | 75 | Final |
| Kaveri Builders | 6,45,000 | 55 | Firm |
| Mahesh Traders | 1,74,000 | disputed | Settle first |

Reminder to Sri Sai Electricals (Final, 58 words, Kannada greeting): "Namaskara Venkatesh avare, invoice SE-1182 dated 28-07-2026 for ₹4,12,000 is 103 days past due. Kindly can we speak this week to agree a payment date or a written plan? ..."

## dues.json

```json
{"as_of": "08-12-2026", "customers": [
 {"customer": "Sri Sai Electricals", "overdue_inr": 412000, "oldest_days": 103, "stage": "final", "message": "Namaskara Venkatesh avare, ...", "send_on": "09-12-2026", "promised_date": "", "bills": [{"invoice_no": "SE-1182", "date": "28-07-2026", "amount_inr": 412000, "credit_days": 30, "days_overdue": 103}]},
 {"customer": "Mahesh Traders", "overdue_inr": 174000, "oldest_days": 25, "stage": "settle-first", "message": "", "send_on": "", "promised_date": "", "bills": [{"invoice_no": "SE-1288", "date": "14-10-2026", "amount_inr": 174000, "credit_days": 30, "days_overdue": 25}]}
]}
```

## dues.csv

```csv
customer,invoice_no,date,amount_inr,credit_days,due_date,days_overdue,stage
Sri Sai Electricals,SE-1182,28-07-2026,412000,30,27-08-2026,103,final
Royal Lighting,SE-1251,25-08-2026,540000,30,24-09-2026,75,final
Kaveri Builders,SE-1203,30-08-2026,645000,45,14-10-2026,55,firm
Mahesh Traders,SE-1288,14-10-2026,174000,30,13-11-2026,25,settle-first
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

Formulas: due date =C2+E2; days overdue =MAX(0, TODAY()-F2).

Checked: total ₹17,71,000 ties to the four bills; the disputed bill is out of reminders; no threat or legal notice in any message.

## Show me

One self-contained page, dues.html: an ageing bar chart (Not due to 90+) with the ₹17,71,000 total, the call-first list as cards with amount, days overdue and stage, and the 7-day plan as a board. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

How do customers pay most? A. Bank transfer B. Cheque C. UPI D. Cash E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Phone scripts for the top 3 B. Weekly update of this file C. Stop here
