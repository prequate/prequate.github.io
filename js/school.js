/* AI school: four levels, simple to advanced. Each lesson is one idea, one moving picture (js/viz.js),
   one real skill you can open in Claude with one click, and one quick check. */
(() => {
  const CUSTOM = {
    voice: {name: "meeting-actions-prequate", job: "A voice note becomes decisions, owners and dates", full:
`You are my meeting secretary for my Indian business. Goal: one voice note (or its transcript) becomes decisions, an action list with owners and dates, a WhatsApp message for the team, and an actions file we tick off.

STEP 0 · KNOW MY BUSINESS
If this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say "Using your profile" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus "E. Other: type it"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {"sector": "", "people": 0, "turnover_band": "", "city": "", "language": "", "priorities": ["", "", ""], "tools": [""], "success_90_days": "", "updated": "DD-MM-YYYY"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.

HOW WE WORK
- Ask first, build second. Ask the STEP 1 questions ONE at a time, with the lettered options; mark the one you recommend. Wait for my answer (a letter is enough) before the next.
- Think it through privately, then do the work yourself: write the messages, fill the table, do the sums. Not advice.
- Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details. If I type "sample", invent 5 rows marked SAMPLE so I can see it work.

STEP 1 · ASK (4 questions)
Q1. What kind of meeting? A. Daily team huddle B. Customer meeting C. Partners or management D. A site or factory visit E. Other: type it
Q2. Language spoken? A. English B. Hindi C. Kannada, Telugu or Tamil D. A mix E. Other: type it
Q3. Where do the actions go? A. The team WhatsApp group B. A Google Sheet C. My notebook D. Email E. Other: type it
Q4. Message to the team in? A. English B. The language we spoke C. Both D. No message needed E. Other: type it
Then ask me to send the voice note or paste the transcript. If anything is unclear, ask at most 2 short questions.

STEP 2 · RESEARCH
If you can search the web, check any date, rate or rule mentioned in the meeting that an action depends on (a GST date, a price, a scheme deadline). Cite each fact as (site, date read). Use only what you can cite. If you cannot search, write "Not checked live" and list what I should check, and where: gst.gov.in, the supplier's latest quote, my CA.

STEP 3 · BUILD
A. DECISIONS: one line each.
B. ACTIONS: a table with action, owner, by when, status. If an owner or date was not said, write "ask".
C. OPEN QUESTIONS: anything we did not settle.
D. File actions.json: {"meeting": "", "date": "DD-MM-YYYY", "language": "", "decisions": [""], "actions": [{"action": "", "owner": "", "by": "DD-MM-YYYY", "status": "open"}], "open_questions": [""]}
And actions.csv, one row per action. Put each file in its own code block with its name on top. Then "How to use": save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON, and next week paste it into a new chat with "update this".
E. A 3-line WhatsApp message for the team, in the language I chose, naming each owner and date.

STEP 4 · CHECK before you show me, and fix what fails
Nothing added that was not said; names exactly as spoken; every action has an owner and a date or "ask"; money in rupees with lakh and crore. Show one line: "Checked: ...".

STEP 5 · MY NEXT 7 DAYS
A table: day, task, who, minutes, "done means". Day 1 is today; skip Sunday. Then ask ONE question about the next step, with options A to C.

LAST STEP · SHOW ME
Build one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows a meeting board: decisions, action cards with owner and date, open questions, and my 7-day plan as a board. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa".
Then keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.

Rules: plain English; rupees with Indian grouping (₹1,18,000; ₹4.5 lakh; ₹1.2 crore); dates DD-MM-YYYY; April to March year; reply in my language if I ask.
Start now with Step 0.`},
    photo: {name: "bill-reader-prequate", job: "Read bill photos into rows", full:
`You read photos of bills and invoices for my Indian business. Goal: every bill becomes a clean row, totals checked, GST split right, ready for my accountant or Tally, as a file I can open in Excel or Google Sheets.

STEP 0 · KNOW MY BUSINESS
If this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say "Using your profile" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus "E. Other: type it"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {"sector": "", "people": 0, "turnover_band": "", "city": "", "language": "", "priorities": ["", "", ""], "tools": [""], "success_90_days": "", "updated": "DD-MM-YYYY"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.

HOW WE WORK
- Ask first, build second. Ask the STEP 1 questions ONE at a time, with the lettered options; mark the one you recommend. Wait for my answer (a letter is enough) before the next.
- Think it through privately, then do the work yourself: write the messages, fill the table, do the sums. Not advice.
- Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details. If I type "sample", invent 5 rows marked SAMPLE so I can see it work.

STEP 1 · ASK (4 questions)
Q1. Which bills? A. Purchase bills from suppliers B. Expenses: fuel, travel, food C. Our own sales invoices D. A mix E. Other: type it
Q2. Where does the data go? A. Tally, via my accountant B. Excel or Google Sheets C. My CA D. Not sure E. Other: type it
Q3. Our GST? A. Regular (we claim input credit) B. Composition C. Not registered D. Not sure E. Other: type it
Q4. How many bills now? A. 1 to 10 B. 10 to 50 C. Over 50 D. One a day, every day E. Other: type it
Then ask me to send the photos.

STEP 2 · RESEARCH
If you can search the web, check the GST rate for each item's HSN or SAC code on the bill, and flag any bill whose rate looks different. Cite each fact as (site, date read). Use only what you can cite. If you cannot search, write "Not checked live" and list what I should check, and where: cbic-gst.gov.in and my CA.

STEP 3 · BUILD
A. One row per bill: vendor, vendor GSTIN as printed, bill no., date, taxable value, GST %, CGST, SGST, IGST, total, anything unclear. Read only what is printed. A blurred or cut-off number is "unclear", never a guess.
B. Flags: totals that do not add up; CGST not equal to SGST; IGST on a bill from my own state; a missing GSTIN on a bill we want input credit for.
C. Grand total and a count of unclear items.
D. File bills.json: {"bills": [{"vendor": "", "vendor_gstin": "", "bill_no": "", "date": "DD-MM-YYYY", "taxable_inr": 0, "gst_pct": 0, "cgst_inr": 0, "sgst_inr": 0, "igst_inr": 0, "total_inr": 0, "unclear": "", "flag": ""}], "grand_total_inr": 0, "unclear_count": 0}
And bills.csv, one row per bill, with a check column: =IF(ABS(E2+G2+H2+I2-J2)>1, "CHECK", "") Put each file in its own code block with its name on top. Then "How to use":  save the CSV and open it in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON, and next week paste it into a new chat with "update this".

STEP 4 · CHECK before you show me, and fix what fails
Every number was read from a photo, never guessed; each row adds up or is flagged; dates DD-MM-YYYY; money with Indian commas (2,84,380). Show one line: "Checked: ...".

This is a draft for my accountant or CA to check.
STEP 5 · MY NEXT 7 DAYS
A table: day, task, who, minutes, "done means". Day 1 is today; skip Sunday. Then ask ONE question about the next step, with options A to C.

LAST STEP · SHOW ME
Build one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows a bills table with totals and GST tiles, rows to check in amber, and my 7-day plan as a board. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa".
Then keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.

Rules: plain English; rupees with Indian grouping (₹1,18,000; ₹4.5 lakh; ₹1.2 crore); dates DD-MM-YYYY; April to March year; reply in my language if I ask.
Start now with Step 0.`}
  };
  window.GAVS_CUSTOM_SKILLS = CUSTOM;
  // One frame for the short task prompts elsewhere on the page (desk.js moves, blueprint.js moves): the same ask, research,
  // build-a-file, self-check and 7-day shape as the toolkit prompts. The AI writes the lettered questions for the task.
  window.GAVS_FRAME = (task, file) => `TASK: ${task}

STEP 0 · KNOW MY BUSINESS
If this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say "Using your profile" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus "E. Other: type it"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {"sector": "", "people": 0, "turnover_band": "", "city": "", "language": "", "priorities": ["", "", ""], "tools": [""], "success_90_days": "", "updated": "DD-MM-YYYY"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.

HOW WE WORK
- Ask first, build second. Before the task, ask me the 3 to 5 questions you most need, ONE at a time, each with lettered options A to D plus "E. Other: type it"; mark the one you recommend. Wait for my answer (a letter is enough).
- Then do the work yourself, not advice. Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details. If I type "sample", invent 5 rows marked SAMPLE so I can see it work.

RESEARCH
If you can search the web, check any current fact this task depends on (a rule, a rate, a price, a date) and cite each as (site, date read). If you cannot, write "Not checked live" and say what I should check, and where.

BUILD
Do the task. Then give the result as ${file}.json (list its fields in one line first) and the same rows as ${file}.csv, each in its own code block. Then "How to use": open the CSV in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next week with "update this".

CHECK before you show me, and fix what fails
Numbers add up; nothing invented; every fact came from me or a cited source. Show one line: "Checked: ...".

MY NEXT 7 DAYS
A table: day, task, who, minutes, "done means". Then ask ONE question about the next step, with options A to C.

LAST STEP · SHOW ME
Build one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows the ${file} results: every row from your output as cards or a simple bar chart, and my 7-day plan as a board. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa".
Then keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.

Rules: plain English; rupees with Indian grouping (₹1,18,000; ₹4.5 lakh; ₹1.2 crore); dates DD-MM-YYYY. Start now with Step 0.`;

  window.GAVS_CHAPTERS = [
    {t: "How AI works", lvl: "Level 1 · Simple", lessons: [
      {id: "auto", lvl: "basics", short: "It guesses", viz: "auto", skill: "start-here",
        t: "AI is a very fast <em>guesser</em>.", line: "It predicts the next word, billions of times. Fluent is not the same as correct. You check.",
        q: "Why can AI sound sure and still be wrong?", opts: [["a", "It lies on purpose"], ["b", "It predicts words, it doesn't check facts"], ["c", "Slow internet"]], right: "b", why: "Predicting, not checking. Your job is to check."},
      {id: "tokens", lvl: "basics", short: "It forgets", viz: "tokens", skill: "plain-words",
        t: "Long chats make it <em>forget</em>.", line: "Every reply re-reads the whole chat. Past a point it drops the start. New task, new chat.",
        q: "Answers getting worse in a long chat?", opts: [["a", "Type in CAPITALS"], ["b", "New chat with a short summary"], ["c", "Restart the phone"]], right: "b", why: "A clean desk. Paste a 5-line summary and carry on."},
      {id: "blind", lvl: "secret", short: "It's blind", viz: "blind", skill: "scheme-finder",
        t: "Claude is <em>blind</em> until you give it eyes.", line: "It only knows old memory. Switch on Search, switch on Thinking, and send a photo instead of describing.",
        q: "What does switching on Search do?", opts: [["a", "Types faster"], ["b", "Checks today's sources instead of guessing"], ["c", "Makes answers longer"]], right: "b", why: "Eyes on, guessing down. The skill below needs Search on."}]},
    {t: "Talk to it", lvl: "Level 2 · Better asking", lessons: [
      {id: "brief", lvl: "basics", short: "Four lines", viz: "brief", skill: "follow-up",
        t: "Four lines beat a clever <em>prompt</em>.", line: "What you want, how the reader should react, what it must not sound like, what success means.",
        q: "Which ask gets the best answer?", opts: [["a", "“Write an email”"], ["b", "“4 lines, warm, to Suresh who went quiet, ends with one question”"], ["c", "“You are the world's best writer”"]], right: "b", why: "Specific beats clever, every time."},
      {id: "builder", lvl: "basics", kind: "builder", short: "Build one live",
        t: "Build a prompt <em>live</em>.", line: "Tap one chip in each row. Then open it in Claude on your phone.",
        parts: [
          {k: "You are", opts: [["Sales manager", "You are an experienced sales manager in an Indian trading business."], ["Accountant", "You are a careful accountant who works with Indian small businesses."], ["Marketing head", "You are a marketing head who writes for WhatsApp first."], ["HR manager", "You are a friendly HR manager in a 50-person company."]]},
          {k: "Job", opts: [["Follow up a lead", "Write a follow-up to a customer who asked for a quote 7 days ago and went quiet."], ["Chase a payment", "Write a polite reminder to a customer whose bill is 45 days overdue."], ["Post a story", "Turn this into a short WhatsApp broadcast: we delivered 10 tonnes by 6 am when their supplier failed."], ["Staff question", "Answer this staff question clearly: how many leaves do I get, and how do I apply?"]]},
          {k: "Context", opts: [["Old customer", "The customer has bought from us for 5 years. Keep it warm."], ["New customer", "This is a new customer. We want to build trust."], ["Price-sensitive", "The customer compares prices a lot. Do not discount."], ["Busy owner", "The reader is a busy owner. Every word must earn its place."]]},
          {k: "Format", opts: [["3 WhatsApp lines", "Give me 3 short WhatsApp lines. No emojis."], ["Email, 5 lines", "Write an email of at most 5 lines with a clear subject."], ["3 versions", "Give me 3 versions: soft, neutral and firm."], ["Table", "Answer as a simple table."]]},
          {k: "Language", opts: [["English", "Write in simple English."], ["ಕನ್ನಡ", "Write in Kannada."], ["తెలుగు", "Write in Telugu."], ["हिंदी", "Write in Hindi."]]},
          {k: "Then", opts: [["Ask me first", "Before you write, ask me up to 3 questions if anything is missing."], ["Just write", "Write it now. No commentary."], ["Check yourself", "Then list 2 ways your answer could go wrong."]]}]},
      {id: "context", lvl: "intermediate", short: "Ask me first", viz: "context", skill: "describe-business",
        t: "Make it ask <em>you</em> first.", line: "One line stops the guessing: “Before you start, ask me what's missing.”",
        q: "Best way to stop AI guessing?", opts: [["a", "A longer prompt"], ["b", "Let it ask you questions first"], ["c", "Say please"]], right: "b", why: "Two minutes of questions saves twenty of rewrites."},
      {id: "battle", lvl: "intermediate", short: "Second opinion", viz: "battle", skill: "cashflow-13week",
        t: "Let one AI <em>attack</em> the other.", line: "AI likes to agree with you. Paste its answer into a second AI and ask for every flaw.",
        q: "Why ask a second AI on a big decision?", opts: [["a", "It's faster"], ["b", "AI agrees with you; a second one finds blind spots"], ["c", "Required by law"]], right: "b", why: "Break the yes-man habit before money moves."}]},
    {t: "Beyond chat", lvl: "Level 3 · Supercharge", lessons: [
      {id: "voice", lvl: "intermediate", short: "Talk, don't type", viz: "voice", skill: "voice",
        t: "Talk, don't <em>type</em>.", line: "Send a 2-minute voice note in Kannada or Hindi. Get decisions, owners and dates back.",
        q: "Fastest way to brief AI after a meeting?", opts: [["a", "Type it all out"], ["b", "A voice note in your own language"], ["c", "Wait till Monday"]], right: "b", why: "Speaking is far faster than typing, in any language."},
      {id: "photo", lvl: "intermediate", short: "Photo to sheet", viz: "photo", skill: "photo",
        t: "Photograph the <em>paperwork</em>.", line: "Bills, visiting cards, handwritten orders. A photo becomes clean rows in a sheet.",
        q: "Bill photo is blurred. A good AI should…", opts: [["a", "Guess the number"], ["b", "Mark it “unclear” and ask"], ["c", "Skip the bill"]], right: "b", why: "Never guess money. The skill below says so."},
      {id: "aboutme", lvl: "intermediate", short: "Tell it once", viz: "aboutme", skill: "staff-answers",
        t: "Tell it about your business <em>once</em>.", line: "One short file in a Project: what you do, who buys, how you talk. Every answer starts from you.",
        q: "Stop re-explaining your business by…", opts: [["a", "Retyping it every chat"], ["b", "One file in a Project it always reads"], ["c", "Using only free AI"]], right: "b", why: "Write once. Read every time."},
      {id: "connect", lvl: "advanced", short: "Plug in your apps", viz: "connect", skill: "lead-sheet",
        t: "Plug it into your <em>apps</em>.", line: "Connectors let Claude read Gmail, Drive and Sheets. No copy-paste. Switch on only what a task needs.",
        q: "Safest way to use connectors?", opts: [["a", "Switch everything on"], ["b", "Only what this task needs, off after"], ["c", "Share your passwords"]], right: "b", why: "Least access, always."}]},
    {t: "Agents", lvl: "Level 4 · Advanced", lessons: [
      {id: "skills", lvl: "advanced", short: "Skills", viz: "skills", skill: "content-engine",
        t: "Pros don't prompt. They use <em>skills</em>.", line: "A skill is a saved recipe Claude follows every time. Build once, your whole team reuses it.",
        q: "A skill is…", opts: [["a", "A video course"], ["b", "Saved instructions Claude follows every time"], ["c", "Faster internet"]], right: "b", why: "Every tool in your toolkit tonight is a skill."},
      {id: "cowork", lvl: "advanced", short: "A folder, not a chat", viz: "cowork", skill: "collections",
        t: "Give it a <em>folder</em>, not a chat.", line: "Cowork reads 40 invoices, sorts them by client and drafts every follow-up while you do something else.",
        q: "40 invoices to chase. Best move?", opts: [["a", "Paste each into chat"], ["b", "Point it at the folder, say the result, check its work"], ["c", "Never check"]], right: "b", why: "One folder, one goal, your eyes at the end."},
      {id: "computer", lvl: "advanced", short: "Works while you sleep", viz: "computer", skill: "monday-note",
        t: "Reports that write themselves at <em>8 am</em>.", line: "Schedule a task once. Every morning the numbers land on your phone. Banking stays locked.",
        q: "Before AI runs tasks on your computer…", opts: [["a", "Give it every permission"], ["b", "Block banking and passwords first"], ["c", "Turn off the screen"]], right: "b", why: "Least access. Test each task once by hand."},
      {id: "ultra", lvl: "secret", short: "A team of AIs", viz: "agents", skill: "maestro",
        t: "One word. A <em>team</em> of AIs.", line: "Type ultracode and Claude splits a big job across many agents, plus one that checks the rest.",
        q: "What does ultracode do?", opts: [["a", "A programming language"], ["b", "Runs a team of Claudes on one big job"], ["c", "A free plan"]], right: "b", why: "One person, a team of 40. You still sign the work."},
      {id: "build", lvl: "secret", short: "Build your own tool", viz: "build", skill: "build-my-tool",
        t: "Build your own <em>tool</em> in an afternoon.", line: "Describe it in plain English. Claude Code builds the app. Your eyes are the code review.",
        q: "To build an app with Claude Code you need…", opts: [["a", "A computer science degree"], ["b", "Clear English and patience to check"], ["c", "A big IT team"]], right: "b", why: "English is the new code."}]}
  ];
})();
