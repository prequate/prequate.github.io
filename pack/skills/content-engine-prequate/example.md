# Example: One story, four forms

**Example.** The business, the people and the numbers are invented. It shows the new flow: lettered questions one at a time, a research note, the work, the files, the self-check and the 7-day table.

## The business

Malnad Coir Works, Kundapura, makes coir mats for hotels and homes.

## Step 0: business profile

The chat had no profile yet, so it asked six lettered questions first (sector, size, city and language, priorities, tools, success) and saved the answers. The owner pastes this at the top of every new chat.

```json
{ "sector": "Coir mats for hotels and homes", "people": 25, "turnover_band": "₹1 to 10 crore", "city": "Kundapura", "language": "English and Kannada", "priorities": ["More hotel orders", "A steady posting habit", "Repeat buyers" ], "tools": ["WhatsApp Business", "Instagram", "Excel" ], "success_90_days": "Two new hotel accounts", "updated": "08-12-2026" }
```

## Questions asked, one at a time

| # | Question | Owner's answer |
|---|---|---|
| Q1 | Who buys from you? | E. Other: hotels and resorts |
| Q2 | Which kind of story? | B. Money or time we saved a customer |
| Q3 | Language? | A. English |
| Q4 | Channel that matters most? | A. WhatsApp broadcast and status |
| Q5 | Can the customer be named? | A. No, describe by trade and town |

The story: a beach resort in Udupi replaced entrance mats every 4 months; our heavy coir mats lasted 14 months; they now order once a year.

## Research

Not checked live. Check the coastal tourist season dates and any hotel trade event in Mangaluru this month before posting.

## The one idea

A mat that lasts a year turns three orders into one.

## The four pieces (shortened here)

1. WhatsApp broadcast (62 words): "4 months. That is how long a resort in Udupi got from its entrance mats..." One ask: "Reply MAT for a sample."
2. Post (118 words), 3. Email (subject: "One order a year, not three"), 4. Video script, 45 seconds, as a table.

## content-calendar.json

```json
{"pieces": [
 {"channel": "WhatsApp broadcast", "post_on": "09-12-2026", "time": "11:00", "hook": "4 months.", "body": "...", "ask": "Reply MAT for a sample", "words": 62, "check_before_posting": ["14 months figure from our own delivery records"]},
 {"channel": "LinkedIn", "post_on": "11-12-2026", "time": "09:30", "hook": "A resort in Udupi stopped buying mats three times a year.", "body": "...", "ask": "Message us for a sample", "words": 118, "check_before_posting": ["Resort not named"]}
]}
```

## content-calendar.csv

```csv
channel,post_on,time,hook,ask,words
WhatsApp broadcast,09-12-2026,11:00,4 months.,Reply MAT for a sample,62
LinkedIn,11-12-2026,09:30,A resort in Udupi stopped buying mats three times a year.,Message us for a sample,118
```

How to use: save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

| Piece | Stop | Stay | Feel | Finish | Send |
|---|---|---|---|---|---|
| Broadcast | A number | Why 4 months? | Wet sand at a door | "but" then "therefore" | "I know a mat that lasts" |

Checked: one idea per piece; word limits met; no invented customer or number. Check before posting: the 14-month figure, the resort not named.

## Show me

One self-contained page, content-calendar.html: one card per post with date, channel and first line, the story in one line on top, and the 7-day plan as a board. Every number comes from the output above. Simple fade-in and growing bars; one accent colour; "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa" at the bottom.

## Keeping the profile fresh

Who approves posts? A. Me B. My partner C. A marketing person D. Nobody yet E. Other: type it
The answer goes into business-profile.json, shown again in full with today's date.

Next step? A. Make 3 more stories into a month of posts B. Turn the video script into a shot list C. Stop here
