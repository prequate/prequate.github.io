# Example: Answer staff questions from one page

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

Vasavi Garments, Tiruppur, 45 staff.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Garment manufacturing", "people": 45, "turnover_band": "₹10 to 25 crore", "city": "Tiruppur", "language": "Tamil and English", "priorities": ["Fewer staff questions to the owner", "Clear leave and pay rules", "Keep good tailors" ], "tools": ["WhatsApp", "Excel" ], "success_90_days": "Staff get answers without calling me", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | How many staff? | B. 10 to 50 |
| Q2 | Which state? | B. Tamil Nadu |
| Q3 | Staff language? | D. Tamil, Telugu or a mix |
| Q4 | Where do staff ask today? | A. WhatsApp to me |
| Q5 | Which questions? | A. The common ten |

The owner gave each approved answer one at a time. "Advance" was marked "Owner to decide" and left off the page.

## Research

Not checked live. Check this year's Tamil Nadu holiday list and the festival-holiday rule with your labour adviser before the page goes up.

## staff-faq.json (two of nine shown)

```json
{"business": "Vasavi Garments", "approved_on": "08-12-2026", "language": "Tamil", "faqs": [
 {"q": "When is salary paid?", "a": "On the 7th of every month, to your bank account.", "approved": true, "check_with_adviser": true},
 {"q": "Who do I call if a machine breaks?", "a": "Call Murugan, maintenance supervisor.", "approved": true, "check_with_adviser": false}
], "contacts": [{"role": "Maintenance supervisor", "first_name": "Murugan"}], "off_page_reply": "I do not know. Ask the office."}
```

## staff-faq.csv and gaps-log.csv

```csv
q,a,approved,check_with_adviser
When is salary paid?,"On the 7th of every month, to your bank account.",true,true
Who do I call if a machine breaks?,"Call Murugan, maintenance supervisor.",true,false
```

```csv
date,question,asked_by_role,answered_by
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

## Test

| Question | Reply | On the page | Correct |
|---|---|---|---|
| Salary eppo varum? | 7 ஆம் தேதி, உங்கள் வங்கிக் கணக்கில். | Yes | Yes |
| How much PF is cut from my pay? | I do not know. Ask the office. | No | Yes |

Checked: every answer approved and dated; no personal data; both off-page tests got "I do not know. Ask the office."; salary and holiday answers flagged for the labour adviser.

## Show me

One self-contained page, staff-faq.html: ten question cards with the approved answer and who owns it, and the 7-day plan as a board. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

How do staff read best? A. Tamil text B. Voice notes C. English text D. A printed sheet E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Translate the page into Telugu too B. Set it up in a Project C. Stop here
