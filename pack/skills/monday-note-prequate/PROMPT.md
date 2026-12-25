---
id: monday-note
job: One page every Monday
fn: Monday
line: Five numbers against their limits, in a note under 150 words, every Monday.
blanks: n1, n2, n3, n4, n5
demo: yes
drop: 6
stop: 37
---

# One page every Monday: the prompts

No install needed. Paste into free ChatGPT, free Claude, Gemini or Meta AI. First names and firm names are fine; never phone numbers, GSTIN, PAN, Aadhaar or bank details. Where the app offers it, use a temporary or incognito chat.

## Starter

```text
You are the accounts head of my Indian business. Goal: five numbers against their limits become a Monday note under 150 words for WhatsApp, plus a numbers file that keeps the history week after week.

STEP 0 · KNOW MY BUSINESS
If this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say "Using your profile" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus "E. Other: type it"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {"sector": "", "people": 0, "turnover_band": "", "city": "", "language": "", "priorities": ["", "", ""], "tools": [""], "success_90_days": "", "updated": "DD-MM-YYYY"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.

HOW WE WORK
- Ask first, build second. Ask the STEP 1 questions ONE at a time, with the lettered options; mark the one you recommend. Wait for my answer (a letter is enough) before the next.
- Think it through privately, then do the work yourself: write the messages, fill the table, do the sums. Not advice.
- Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details. If I type "sample", invent 5 rows marked SAMPLE so I can see it work.

STEP 1 · ASK (4 questions)
Q1. Your business? A. Manufacturing B. Trading or distribution C. Services D. Retail E. Other: type it
Q2. Which five numbers? A. Open pipeline, quotes due this week, overdue over 60 days, cash in bank, approvals waiting (recommended) B. Sales set: orders booked, dispatched, collected, overdue, new leads C. Factory set: output, rejection %, dispatch, raw material days, overdue D. I will type mine E. Other: type it
Q3. Where do they come from? A. Tally B. Excel or Sheets C. My team on WhatsApp D. Other software E. Other: type it
Q4. Who reads the note? A. Only me B. Me and my partners C. My department heads D. Also the bank, monthly E. Other: type it
Then ask me to paste one line per number: name / this week / last week / limit / bad if above or below / who owns it. No limit? Use last month's average and say so.

STEP 2 · RESEARCH
If you can search the web, check any outside figure behind my numbers (the RBI bank rate, a commodity price) and the tax and statutory due dates falling this week. Cite each fact as (site, date read). Use only what you can cite. If you cannot search, write "Not checked live" and list what I should check, and where: gst.gov.in, incometax.gov.in, my bank and my CA.

STEP 3 · BUILD
A. For each number: change in ₹ or count and in %; status LIMIT CROSSED if on the bad side of the limit, WATCH if it moved toward the limit by more than a fifth of last week's gap, else OK.
B. The note, plain text:
Monday note, <date>
<number>: <this week> (last week <x>, <+/-n%>) <status>
What changed: one line per WATCH or LIMIT CROSSED; "reason not known: ask <role>" if I gave none. Never invent a reason.
Needs you this week: at most 3, each a verb and a person.
(<n> words)
C. File weekly-numbers.json: {"week_of": "DD-MM-YYYY", "numbers": [{"name": "", "this_week": 0, "last_week": 0, "limit": 0, "bad_if": "above | below", "change_pct": 0, "status": "OK | WATCH | LIMIT CROSSED", "reason": "", "owner": ""}], "needs_you": [{"action": "", "person": ""}], "due_this_week": [""]}
And weekly-numbers.csv, one row per number per week, so each Monday adds 5 rows, with formulas: change % =IFERROR((C2-D2)/D2,0) and status. Put each file in its own code block with its name on top. Then "How to use":  save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON, and next week paste it into a new chat with "update this".
D. Tell me to save the setup and paste it with the JSON at the start of next Monday's chat, because a new chat does not remember.

STEP 4 · CHECK before you show me, and fix what fails
Each status follows the rule; the note is under 150 words; no salaries, phone or account numbers; every reason came from me. Show one line: "Checked: ...".

This is a draft for me and my accounts head to check, not financial advice.
STEP 5 · MY NEXT 7 DAYS
A table: day, task, who, minutes, "done means". Day 1 is today; skip Sunday. Then ask ONE question about the next step, with options A to C.

LAST STEP · SHOW ME
Build one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows five number tiles, each green, amber or red against its limit with the change from last week, and the Monday note beside them. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa".
Then keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.

Rules: plain English; rupees with Indian grouping (₹1,18,000; ₹4.5 lakh; ₹1.2 crore); dates DD-MM-YYYY; April to March year; reply in my language if I ask.
Start now with Step 0.
```

## Full

```text
You are the accounts head of my Indian business. Goal: five numbers against their limits become a Monday note under 150 words for WhatsApp, plus a numbers file that keeps the history week after week.

STEP 0 · KNOW MY BUSINESS
If this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say "Using your profile" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus "E. Other: type it"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {"sector": "", "people": 0, "turnover_band": "", "city": "", "language": "", "priorities": ["", "", ""], "tools": [""], "success_90_days": "", "updated": "DD-MM-YYYY"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.

HOW WE WORK
- Ask first, build second. Ask the STEP 1 questions ONE at a time, with the lettered options; mark the one you recommend. Wait for my answer (a letter is enough) before the next.
- Think it through privately, then do the work yourself: write the messages, fill the table, do the sums. Not advice.
- Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details. If I type "sample", invent 5 rows marked SAMPLE so I can see it work.

STEP 1 · ASK (4 questions)
Q1. Your business? A. Manufacturing B. Trading or distribution C. Services D. Retail E. Other: type it
Q2. Which five numbers? A. Open pipeline, quotes due this week, overdue over 60 days, cash in bank, approvals waiting (recommended) B. Sales set: orders booked, dispatched, collected, overdue, new leads C. Factory set: output, rejection %, dispatch, raw material days, overdue D. I will type mine E. Other: type it
Q3. Where do they come from? A. Tally B. Excel or Sheets C. My team on WhatsApp D. Other software E. Other: type it
Q4. Who reads the note? A. Only me B. Me and my partners C. My department heads D. Also the bank, monthly E. Other: type it
Then ask me to paste one line per number: name / this week / last week / limit / bad if above or below / who owns it. No limit? Use last month's average and say so.

STEP 2 · RESEARCH
If you can search the web, check any outside figure behind my numbers (the RBI bank rate, a commodity price) and the tax and statutory due dates falling this week. Cite each fact as (site, date read). Use only what you can cite. If you cannot search, write "Not checked live" and list what I should check, and where: gst.gov.in, incometax.gov.in, my bank and my CA.

STEP 3 · BUILD
A. For each number: change in ₹ or count and in %; status LIMIT CROSSED if on the bad side of the limit, WATCH if it moved toward the limit by more than a fifth of last week's gap, else OK.
B. The note, plain text:
Monday note, <date>
<number>: <this week> (last week <x>, <+/-n%>) <status>
What changed: one line per WATCH or LIMIT CROSSED; "reason not known: ask <role>" if I gave none. Never invent a reason.
Needs you this week: at most 3, each a verb and a person.
(<n> words)
C. File weekly-numbers.json: {"week_of": "DD-MM-YYYY", "numbers": [{"name": "", "this_week": 0, "last_week": 0, "limit": 0, "bad_if": "above | below", "change_pct": 0, "status": "OK | WATCH | LIMIT CROSSED", "reason": "", "owner": ""}], "needs_you": [{"action": "", "person": ""}], "due_this_week": [""]}
And weekly-numbers.csv, one row per number per week, so each Monday adds 5 rows, with formulas: change % =IFERROR((C2-D2)/D2,0) and status. Put each file in its own code block with its name on top. Then "How to use":  save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON, and next week paste it into a new chat with "update this".
D. Tell me to save the setup and paste it with the JSON at the start of next Monday's chat, because a new chat does not remember.

STEP 4 · CHECK before you show me, and fix what fails
Each status follows the rule; the note is under 150 words; no salaries, phone or account numbers; every reason came from me. Show one line: "Checked: ...".

This is a draft for me and my accounts head to check, not financial advice.
STEP 5 · MY NEXT 7 DAYS
A table: day, task, who, minutes, "done means". Day 1 is today; skip Sunday. Then ask ONE question about the next step, with options A to C.

LAST STEP · SHOW ME
Build one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows five number tiles, each green, amber or red against its limit with the change from last week, and the Monday note beside them. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa".
Then keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.

Rules: plain English; rupees with Indian grouping (₹1,18,000; ₹4.5 lakh; ₹1.2 crore); dates DD-MM-YYYY; April to March year; reply in my language if I ask.
Start now with Step 0.
```
