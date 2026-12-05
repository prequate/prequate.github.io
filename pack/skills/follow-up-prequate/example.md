# Example: Chase a quiet lead

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

Shree Annapoorna Spices, a spice wholesaler in Hubballi. Today is 08-12-2026.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Spice wholesale", "people": 12, "turnover_band": "₹10 to 25 crore", "city": "Hubballi", "language": "Hindi and Kannada", "priorities": ["Win back quiet dealers", "Faster quotes", "Collect on time" ], "tools": ["Tally", "WhatsApp Business" ], "success_90_days": "Every quote followed up within 3 days", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | What do you sell? | D. Goods to shops and dealers |
| Q2 | How long has the lead been quiet? | B. 7 to 29 days |
| Q3 | What was the last touch? | A. Quote sent, no reply |
| Q4 | Language? | B. Hindi in English letters |
| Q5 | Anything true and new to offer? | A. New stock or a delivery date |

Pasted lead: Imran, Zaika Caterers · 40 kg Byadgi chilli powder · quoted ₹15,600 plus GST · last contact 26-11-2026.

## Research

Not checked live. Check before sending: this week's Byadgi chilli rate on your supplier's list or the Byadgi APMC notice board.

## Messages (reason to talk, quiet 12 days)

1. Warm (38 words): Imran ji, Zaika Caterers ke liye 40 kg Byadgi chilli powder ka quote bheja tha, ₹15,600 plus GST. Naya stock aaj aaya hai, rang bahut accha hai. Shaadi season ke liye rakh doon? Haan ya na?
2. Direct (27 words): Imran ji, 40 kg Byadgi chilli powder, ₹15,600 plus GST. Fresh stock ready hai, Thursday delivery ho sakti hai. Order confirm karein?
3. Last try (30 words): Imran ji, Byadgi chilli powder ke quote par aapka faisla jaanna tha. Abhi zaroorat nahi hai to bata dijiye, main list update kar doon. Theek hai?

## followups.json

```json
{"leads": [{"name": "Imran", "firm": "Zaika Caterers", "product": "Byadgi chilli powder, 40 kg", "value_inr": 15600, "last_touch": "26-11-2026", "quiet_days": 12, "type": "reason", "send_on": "09-12-2026", "send_time": "11:00", "warm": "Imran ji, Zaika Caterers ke liye ...", "direct": "Imran ji, 40 kg Byadgi ...", "last_try": "Imran ji, Byadgi chilli powder ke quote ...", "status": "to-send"}]}
```

## followups.csv

```csv
name,firm,product,value_inr,last_touch,quiet_days,type,send_on,send_time,status
Imran,Zaika Caterers,"Byadgi chilli powder, 40 kg",15600,26-11-2026,12,reason,09-12-2026,11:00,to-send
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

Checked: word counts true; "plus GST" copied as said; no discount or urgency added; one follow-up this week.

## The next 7 days (first three rows)

| Day | Task | Who | Minutes | Done means |
|---|---|---|---|---|
| 1 | Send the Warm message at 11 am | Owner | 5 | Sent, status updated |
| 2 | Check stock is held for Zaika | Godown | 10 | 40 kg kept aside |
| 4 | If no reply, call instead of a second message | Owner | 10 | Call made, note added |

## Show me

One self-contained page, followups.html: each lead as a card grouped by today, this week and later, with the message and days since last contact, and the 7-day plan as a board. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

How many new leads a week? A. Under 10 B. 10 to 30 C. 30 to 100 D. Over 100 E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Run this on the whole lead sheet B. Write a call script C. Stop here
