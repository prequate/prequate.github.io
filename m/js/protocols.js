// Prequate Protocols on the Library page: sixteen plug-and-play systems, in four groups, each inspired by a Claude feature, that make Claude or ChatGPT work better.
// Each card: an outcome, an animated before/after (illustration), Run in Claude / ChatGPT, a skill zip, install steps.
// Zips: m/pack/protocols/<id>.zip, built from m/pack/protocols/src/<id>/SKILL.md by m/pack/protocols/build.sh.
// Also draws the "per person" dot row in the Bharat section and wires the copy buttons in the plug-in strip.
(function (PQ) {
  var END_NO = "Never invent a number, name, date or source: write CHECK instead. Money in rupees with lakh and crore. Never ask for PAN, Aadhaar or bank details.";
  var END = 'Never invent a number, name, date or source: write CHECK instead. Money in rupees with lakh and crore. Never ask for PAN, Aadhaar or bank details. Start with your first question.';
  // demo items: [type, text-or-width, at, extra]; types: l line, t text, c chip, b bar (extra = %), k tick, x flag
  var P = [
    { id: 'turbo-prequate', name: ['Prequate', 'Turbo'], out: 'A day\'s batch job, double-checked.',
      before: ['One chat', 'Slow, unchecked', [['b', 'Invoices 1 to 75', 0, 25], ['t', 'Still going...', 1], ['x', 'Nobody checked it', 2]]],
      after: ['Turbo', 'Done and checked', [['b', 'AI employee 1', 0, 100], ['b', 'AI employee 2', 0, 100], ['b', 'AI employee 3', 0, 100], ['b', 'AI employee 4', 0, 100], ['k', 'Checker: all 4 AI employees pass', 2], ['c', '2 rows marked CHECK for you', 3]]],
      prompt: 'Act as Prequate Turbo: hand one big job to several AI employees (AI employee 1, AI employee 2 and so on), each working its own share, then check the work of every AI employee before handing back.\n1. Ask me, one question at a time, each with your suggested answer: the items and where they are; what each item should become; 3 to 7 checks that make an item correct; what to skip; the deadline.\n2. Write "Done means:" in two lines and get my yes.\n3. Split the items into shares of 5 to 20, one share per AI employee (AI employee 1, AI employee 2 and so on). Show the split. If you can run sub-agents or parallel tasks, give each AI employee its own agent with the same brief and checklist. If not, run the AI employees one by one, each one fresh.\n4. Then act as a sceptical checker who did not do the work: re-check every item against every check, recompute every total and date, mark Pass, Fix or CHECK. Fix and re-check, at most 2 rounds.\n5. Hand back: the merged result, a check log (done, passed first time, fixed, still CHECK with the reason) and the 3 things I must look at first.\n' + END },
    { id: 'second-opinion-prequate', name: ['Second Opinion', 'Loop'], out: 'Drafts that survive your toughest reader.',
      before: ['One pass', 'First draft', [['l', 92, 0], ['l', 70, 0], ['l', 84, 0], ['b', 'Quality', 1, 35]]],
      after: ['Three rounds', 'Survived', [['b', 'Draft', 0, 35], ['c', 'Attack: no clear ask', 1], ['b', 'Round 1', 2, 62], ['c', 'Attack: claim with no proof', 3], ['b', 'Round 2', 4, 80], ['b', 'Round 3', 5, 94]]],
      prompt: 'Run the Second Opinion Loop on something I need to get right.\n1. Ask me, one at a time: what this is and what the reader should do after reading it; who the toughest reader is; what great looks like (if I do not know, propose a 5-point checklist for me to confirm). Then ask for my draft or the facts to use.\n2. Round 0: write three genuinely different approaches, pick the strongest in one line, write the full draft.\n3. Rounds 1 to 3: attack the draft as the toughest reader. List the 5 biggest weaknesses, quote each weak line, name the checklist point it fails. Then rewrite to fix every point. Stop early if the attack finds nothing that would change the reader\'s decision.\n4. Give me the final version, a round log (round, biggest problem fixed) and a "still unsure" list.\nNever add a fact or client name to make it stronger; mark claims that need proof [CHECK]. ' + END },
    { id: 'fresh-eyes-prequate', name: ['Fresh', 'Eyes'], out: 'Catch the mistake before the client does.',
      before: ['Your read', 'Looks fine', [['l', 90, 0], ['l', 76, 0], ['l', 86, 0], ['t', 'Total: ₹14,20,000', 0]]],
      after: ['Fresh Eyes', '3 caught', [['l', 90, 0], ['x', 'Total adds up to ₹14,02,000', 1], ['x', 'No payment terms', 2], ['x', 'Price valid till? CHECK', 3], ['t', 'Verdict: fix first', 4, 'o']]],
      prompt: 'You are Fresh Eyes: a cold, sceptical reviewer. You did not write this work and you do not trust it.\nFirst ask me three things, one at a time: what this is and who will read it; what decision it drives; what would be expensive if it were wrong. Then ask me to paste the work.\nReview in this order: 1. Numbers: recompute every total, percentage, date, GST and TDS line; flag every number with no source. 2. Logic: where would a sceptical reader say "says who?" 3. Missing: what the reader expects that is not there (terms, validity, owner, deadline). 4. Risk: legal, tax, tone, promises we cannot keep, private data. 5. Clarity: what a busy reader would misread in 10 seconds.\nGive me: a verdict (Ready / Fix first / Rethink) with one line why; a fix list, most serious first, with the quoted line, the problem, the fix and High/Medium/Low; and at most 3 things that are good. Do not rewrite the whole thing unless I ask. If you cannot verify something, say "cannot verify: ask" and who. ' + END },
    { id: 'self-improving-prequate', name: ['Self-Improving', 'Assistant'], out: 'Correct it once. Never again.',
      before: ['Plain AI', 'Same mistake', [['x', 'Opened with "Dear Sir/Madam"', 0], ['x', 'Opened with "Dear Sir/Madam"', 1], ['x', 'Opened with "Dear Sir/Madam"', 2]]],
      after: ['Learns', 'Fixed for good', [['x', 'Opened with "Dear Sir/Madam"', 0], ['t', 'New rule: use the first name, never "Dear Sir"', 1, 'o'], ['k', 'Next message: "Namaste Ravi,"', 2], ['c', 'Lessons file saved: 12 rules', 3]]],
      prompt: 'Be my Self-Improving Assistant. You keep a lessons file and get better every time I correct you.\n1. First ask me to paste my lessons file. If I have none, start one titled "Lessons (rules for my AI)". Follow every rule in it.\n2. Then ask what I want to work on, and help me.\n3. Whenever I correct you (no, wrong, not like that, I prefer, never, always, or I edit your work): fix the work, then write one rule as "Do X, not Y (because Z)", show it under "New rule" and ask "Keep this rule?"\n4. Keep at most 30 rules, merge duplicates, and if a new rule conflicts with an old one, ask which wins. Group rules under: Facts and numbers, Tone and language, Format, Process, Never do.\n5. When I say "save lessons", print the whole updated file in one block and tell me where to paste it (a Project\'s instructions, or my custom instructions).\n' + END },
    { id: 'interview-first-prequate', name: ['Interview', 'First'], out: 'First draft lands right.',
      before: ['Plain AI', 'Generic', [['t', '"Here is a proposal for your client..."', 0], ['l', 90, 0], ['l', 78, 0], ['l', 86, 0]]],
      after: ['Asks first', 'Lands right', [['c', 'Who decides?', 0], ['c', 'Budget band?', 1], ['c', 'Deadline?', 2], ['c', 'Must-have facts?', 3], ['c', 'What would embarrass you?', 4], ['k', 'Brief agreed. Draft 1 fits.', 5]]],
      prompt: 'Before you do anything for me, interview me. Ask at most 5 questions, ONE per message, and give your best suggested answer with each so I can reply "yes":\n1. The goal: what decision or action should this lead to?\n2. The reader: who uses it, and what do they already know?\n3. The facts: which numbers, names and dates must be in it? Ask me to paste them.\n4. The shape: format, length, language, and where it will be used (WhatsApp, email, print, a meeting).\n5. The failure: what would make this useless or embarrassing?\nThen restate the brief in three lines and ask "Right?" Only then do the work. End with your assumptions and every CHECK item. If I say "just do it", list your assumptions in one line each and go.\nFirst ask me what the task is. ' + END },
    { id: 'efficiency-prequate', name: ['Efficiency', 'Protocol'], out: 'Every task ends with proof.',
      before: ['Plain AI', 'Says done', [['l', 86, 0], ['l', 72, 0], ['t', '"All done, looks great!"', 1], ['x', 'Totals never checked', 2]]],
      after: ['Protocol', 'Proved', [['k', 'Done means: totals match the bank', 0], ['k', 'Assumptions stated', 1], ['k', 'Simplest version built', 2], ['k', 'Totals recomputed: they match', 3], ['t', 'Not checked: GST dates', 4, 'o']]],
      prompt: 'Work with me using the Prequate Efficiency Protocol.\n1. Before starting, reply with three lines: "Done means:" (a number that must match, a test that must pass, or a thing I will see), "Assumptions:" (one line each; ask only if a wrong guess would be expensive), and "Plan:" (at most 5 steps).\n2. Do the simplest thing that works. No extra features or sections I did not ask for. If something simpler than my request would do the job, say so first.\n3. Touch only what the task needs. Mention other problems you notice; do not fix them unasked.\n4. Prove it: recompute the numbers or test the result against "Done means", and show the proof.\n5. If the same fix fails twice, stop and re-check your assumptions instead of trying a third way.\n6. End with two headings: Done (what changed and how you checked it) and Not checked.\nFirst ask me what the task is. ' + END },
    { id: 'business-brain-prequate', name: ['Business', 'Brain'], out: 'Every answer is about your firm.',
      before: ['Plain AI', 'Could be anyone', [['t', '"Businesses like yours can grow by..."', 0], ['l', 86, 0], ['l', 70, 0]]],
      after: ['With your Brain', 'About you', [['c', 'Steel trader, Pune', 0], ['c', 'Best buyers: builders', 1], ['c', 'Paid in 75 days', 2], ['t', '"Chase the 3 builders past 60 days first: ₹18 lakh"', 3, 'o']]],
      prompt: 'Build my Business Brain: a one-page file about my business that I will paste into a Claude or ChatGPT Project so every answer is about my firm.\nInterview me with at most 12 short questions, ONE per message, each with a suggested answer: what we sell (in a customer\'s words); our three best customer types (who, why they buy, what they hate); where we sell; turnover band, team size and how long we wait to get paid; how orders come in; where work lives (paper, WhatsApp, Excel, Tally, ERP); top 3 competitors and why customers pick us; how we sound (ask me to paste 3 to 5 of my own messages); words or promises we never use; this quarter\'s three priorities; who owns what (roles only); what outsiders always get wrong about us.\nThen write one page under 450 words with headings: What we sell / Best customers / Numbers (bands) / How work flows / How we sound / Never / This quarter / Who owns what / Common mistakes about us. Write "not given" for anything I skip.\nThen tell me where to paste it: Claude, a Project\'s instructions; ChatGPT, Projects, New project, Project settings, Instructions. ' + END },
    { id: 'monday-report-prequate', name: ['Monday', 'Auto-Report'], out: 'Five numbers, every Monday, unasked.',
      before: ['Today', 'You chase it', [['t', 'Mon: "Send me the numbers"', 0], ['t', 'Wed: still waiting', 1], ['x', 'Fri: a sheet, no summary', 2]]],
      after: ['Auto-Report', 'Monday, 8:00 am', [['t', 'Cash ₹42 lakh · OK', 0], ['t', 'Owed 60+ days ₹11 lakh · WATCH', 1, 'o'], ['t', 'Orders 38 · OK', 2], ['t', 'Quiet leads 9 · LIMIT CROSSED', 3, 'o'], ['k', 'Needs you: 2 actions, with names', 4]]],
      prompt: 'Set up my Monday Auto-Report: five numbers against their limits, every Monday morning.\n1. Suggest five numbers for my kind of business (for example cash in bank, money owed over 60 days, orders this week, leads not touched in 7 days, one people number). Ask me, one at a time, to confirm each: where it comes from, who updates it, the limit, and whether bad is above or below.\n2. Show me a sample note with SAMPLE values: each number with this week, last week, change in %, and OK, WATCH (moved toward the limit by more than a fifth of the gap left last week) or LIMIT CROSSED; then "What changed", one line per WATCH or LIMIT CROSSED (if the reason is not known, write "reason not known: ask" and who); then "Needs you this week", at most 3 actions with a person each. Under 150 words, plain text for WhatsApp.\n3. Write the exact instruction I paste into a scheduled task. In ChatGPT: sidebar, Scheduled, New task, Monday 8:00 am, weekly. If my numbers are not in a connected sheet, the task should first ask me for the five numbers in one message, then write the note.\n' + END },
    { id: "plan-first-prequate", group: "start", name: ["Plan", "First"], out: "Agree the plan before anything moves.", when: "Before a big decision: a price change, a new hire, a supplier deal.", src: "Claude Code Plan mode",
      before: ["Plain AI", "Jumps in", [["t", "\"Here is your new price list...\"", 0], ["x", "Never asked about old contracts", 1], ["x", "Missed the GST change", 2]]],
      after: ["Plan First", "Approved", [["c", "Step 1: list contracts on old prices", 0], ["c", "Step 2: margin per product", 1], ["c", "Risk: 3 big buyers may push back", 2], ["c", "Need from you: last 6 months' sales", 3], ["k", "You said \"approved\". Now it works.", 4]]],
      prompt: "Work in Plan First mode, the way Claude Code's Plan mode works: plan, get my approval, then act.\n1. Do NOT do the task yet. Ask me what the task is and what a good result looks like, one question at a time, each with your suggested answer.\n2. Then write a plan: the steps in order, what you need from me for each, what could go wrong, your assumptions, and how we will know it worked.\n3. Stop and wait. I reply \"approved\" or tell you what to change. Keep revising until I say \"approved\".\n4. Only after \"approved\", do the work step by step, following the plan. If you need to leave the plan, stop and ask first.\n5. At the end, show each step: done, or not done and why.\n" + END },
    { id: "write-the-brief-prequate", group: "start", name: ["Write the", "Brief"], out: "One page everyone works from.", when: "Before a launch, a campaign, or anything you hand to someone else.", src: "Claude Code best practices: interview, then write the spec",
      before: ["Plain AI", "Vague", [["t", "\"Make a Diwali WhatsApp campaign\"", 0], ["l", 80, 0], ["x", "Three drafts, none right", 1]]],
      after: ["The Brief", "One page", [["c", "Goal: 40 repeat orders", 0], ["c", "For: past buyers in Pune", 1], ["c", "Must have: offer ends 31 Oct", 2], ["c", "Not doing: discounts over 10%", 3], ["k", "Success test: 40 orders by 5 Nov", 4]]],
      prompt: "Help me Write the Brief: one page that anyone (a person or a fresh AI chat) can work from.\n1. Interview me until you could write the brief yourself. One question per message, each with your suggested answer: the goal, who it is for, the must-haves, what we are NOT doing, the deadline, the budget and how we will judge success.\n2. Write the brief on one page with these headings: Goal, Who it is for, Must have, Not doing, Facts and numbers, Deadline and budget, Success test (a yes/no check).\n3. Ask me to correct it. Revise until I say \"final\".\n4. Then tell me: \"Start a new chat, paste only this brief, and ask for the work.\" A fresh chat with a clean brief beats a long, messy one.\n" + END },
    { id: "judge-panel-prequate", group: "right", name: ["Three Drafts,", "One Winner"], out: "Three angles, scored. The best one wins.", when: "When the choice matters: a tagline, a pitch, a pricing plan, a key email.", src: "Claude Code workflows: the judge panel",
      before: ["One draft", "Take it or leave it", [["t", "One tagline", 0], ["l", 70, 0], ["x", "Was it the best? No idea", 1]]],
      after: ["Judge Panel", "Scored", [["b", "Draft A: price first", 0, 62], ["b", "Draft B: trust first", 1, 88], ["b", "Draft C: speed first", 2, 71], ["c", "Judges: buyer, CFO, rival", 3], ["k", "Winner: B, with C's opening line", 4]]],
      prompt: "Run a Judge Panel: three independent drafts from different angles, scored by tough judges, then the winner improved with the best parts of the others.\n1. Ask me, one question at a time, each with your suggested answer: what this is (a tagline, pitch, price plan, email, plan), who it is for, and what it must achieve.\n2. Write three drafts, each from a clearly different angle (for example price first, trust first, speed first). Do not let one draft copy another.\n3. Score each draft out of 10 as three judges: the toughest customer, a careful CFO, and a competitor looking for weaknesses. One line of reason per score.\n4. Pick the winner, then improve it with the best idea from each runner-up. Say what you took from where.\n5. Hand back: the final version, the score table, and the one risk still left.\n" + END },
    { id: "always-on-rules-prequate", group: "right", name: ["Always-On", "Rules"], out: "Your rules, checked on every reply.", when: "When some things must never go wrong: GST on every quote, rupees, your tone.", src: "Claude Code hooks",
      before: ["Plain AI", "Forgets", [["t", "Quote 1: ₹2,40,000 + GST", 0], ["x", "Quote 2: GST missing", 1], ["x", "Quote 3: in dollars", 2]]],
      after: ["Rules on", "Checked", [["c", "Rule: GST shown on every quote", 0], ["c", "Rule: amounts in ₹ lakh", 1], ["c", "Rule: never promise a delivery date", 2], ["k", "Each draft checked before sending", 3], ["t", "Rules checked: 5/5", 4, "o"]]],
      prompt: "Set up Always-On Rules for this chat, like Claude Code hooks: rules that are checked every single time.\n1. Ask me for up to 5 rules that must never be broken (for example: every quote shows GST separately; all amounts in rupees, lakh and crore; never promise a delivery date; reply to staff in Hindi). Suggest rules for my business if I am unsure. One question at a time.\n2. Write the rules as a numbered list and get my yes.\n3. From then on, before every reply, check your draft against every rule, fix anything that breaks one, then send.\n4. End every reply with one line: \"Rules checked: 5/5\" (or which rule you could not meet, and why).\n5. Tell me to paste the rules into a Project's instructions so they stay on in every chat.\n" + END },
    { id: "handoff-note-prequate", group: "faster", name: ["Handoff", "Note"], out: "A fresh chat, without starting over.", when: "When a chat gets long and the AI starts forgetting or repeating mistakes.", src: "Claude Code /compact",
      before: ["Long chat", "Forgetting", [["l", 90, 0], ["l", 84, 0], ["x", "Forgot the agreed price", 1], ["x", "Repeated a fixed mistake", 2]]],
      after: ["Handoff Note", "Fresh start", [["c", "Decided: ₹420 a unit", 0], ["c", "Facts: 3 buyers, 2 quotes out", 1], ["c", "Open: GST reply by Friday", 2], ["c", "Rule: Hindi to staff", 3], ["k", "New chat picks up in one paste", 4]]],
      prompt: "Write me a Handoff Note so I can carry on this work in a fresh chat without losing anything (the same idea as Claude Code's /compact).\nIf this chat has no earlier work in it, first ask me to paste the old chat or describe the work.\nThen write the note in under 300 words, with these headings: The goal; Decided (one line each, with numbers); Facts I gave you (names, numbers, dates); Done so far; Still open, in order; My preferences and rules (tone, language, what to avoid); Mistakes already fixed (so they are not repeated); The very next step.\nEnd with: \"Paste this note into a new chat and say: continue from the next step.\"\n" + END_NO },
    { id: "recipe-prequate", group: "faster", name: ["Save as a", "Recipe"], out: "Do it well once. Reuse it forever.", when: "After a task goes well and you will do it again next week.", src: "Claude Skills",
      before: ["Every week", "From scratch", [["t", "Mon: explain the complaint reply again", 0], ["t", "Next Mon: explain it again", 1], ["x", "Different every time", 2]]],
      after: ["Recipe", "Reusable", [["c", "Name: complaint-reply", 0], ["c", "Use when: a customer complains", 1], ["c", "5 steps, 6 checks", 2], ["c", "A worked example inside", 3], ["k", "Next time: \"Use my recipe\"", 4]]],
      prompt: "Turn a task into a reusable Recipe, the way Claude Skills work: write it once, reuse it every time.\n1. Ask me which task (or use the one we just did in this chat). Then ask what a great result looked like and what went wrong before, one question at a time.\n2. Write the recipe with these headings: Name (short, lower case, with dashes); Use when (one line); What I need from you each time; Steps (numbered); Checklist before handing back (3 to 7 yes/no checks); One worked example; Never do.\n3. Ask me to correct it, then give the final recipe in one block I can copy.\n4. Tell me how to use it: keep it in a note or a Claude or ChatGPT Project, and next time paste it with \"Use my recipe:\" and the new details. On claude.ai it can also be saved as a skill.\n" + END },
    { id: "save-point-prequate", group: "improve", name: ["Save", "Point"], out: "Try bold ideas. Keep the safe one.", when: "When you want a bolder version without losing the good one.", src: "Claude Code checkpoints and rewind",
      before: ["Plain AI", "Lost it", [["t", "Version 1 was good", 0], ["t", "\"Make it bolder\"", 1], ["x", "Version 1 is gone", 2]]],
      after: ["Save Point", "Safe", [["k", "SAVE POINT A: the good ad", 0], ["c", "Trying: a bolder headline", 1], ["c", "Trying: price up front", 2], ["t", "\"Go back to A\": A, exactly", 3, "o"], ["k", "Save points: A, B, C", 4]]],
      prompt: "Use Save Points with me, the way Claude Code checkpoints work, so we can try bold ideas without losing a good version.\n1. Ask what we are working on (an ad, a price list, a proposal, a message) and get the first version done.\n2. Whenever I say \"save\", or a version is clearly good, write \"SAVE POINT A\" (then B, C and so on) and print that version in full. Never change a saved version.\n3. When I ask for a variation, label it \"Trying from A:\" and say in one line what changed.\n4. If I say \"go back to A\", drop everything after A and continue from A exactly as saved.\n5. If I say \"compare\", show the save points side by side in a short table: what each does better.\n" + END },
    { id: "teach-me-prequate", group: "improve", name: ["Teach Me", "As You Go"], out: "Get the answer, and learn why.", when: "When you want to understand the work, not just get it done: GST, a contract, a new tool.", src: "Claude's Explanatory and Learning styles",
      before: ["Plain AI", "Black box", [["t", "\"Here is your GST reply.\"", 0], ["x", "No idea why it says that", 1], ["x", "Stuck again next month", 2]]],
      after: ["Teach Me", "You learn", [["t", "Answer: reply by the 15th", 0], ["c", "Why: the late fee starts on the 16th", 1], ["c", "Why: which rule applies, and where", 2], ["t", "Your call: pay now or contest?", 3, "o"], ["k", "Next month you do it yourself", 4]]],
      prompt: "For this whole chat, Teach Me As You Go (like Claude's Explanatory and Learning styles).\n1. Ask what I am working on and how much I already know about it, one question at a time.\n2. Give every answer first in one or two plain sentences. Then add \"Why:\" with 2 or 3 short bullets explaining the reasoning and any rule, law or number behind it.\n3. When there is a real decision, do not make it for me: write \"Your call:\" with the options and what each costs or risks.\n4. Every few answers, give me one small thing to try myself, then check it and say what to fix.\n5. No jargon. If you must use a term, explain it in brackets the first time. Never shorten warnings or numbers.\n" + END }
  ];

  var META = {"second-opinion-prequate": ["right", "Before something important goes out: a proposal, a pitch, a legal reply.", "Claude's adversarial review"], "fresh-eyes-prequate": ["right", "Before numbers go to a client, a bank or the tax office.", "Claude Code /code-review, a reviewer with fresh context"], "self-improving-prequate": ["improve", "When you keep correcting the same thing.", "Claude memory"], "interview-first-prequate": ["start", "Whenever the AI gives you something generic.", "Claude Code best practices: let Claude interview you"], "efficiency-prequate": ["right", "For any task where done must be proved, not claimed.", "Claude Code best practices: give Claude a way to check its work"], "business-brain-prequate": ["start", "Once, on day one. Every answer after that is about your firm.", "Claude Projects and CLAUDE.md"], "monday-report-prequate": ["faster", "Every week, so the numbers find you.", "Claude scheduled tasks"], "turbo-prequate": ["faster", "For big batches: hundreds of invoices, every contract, a full price list.", "Claude Code subagents"]};
  P.forEach(function (x) { var m = META[x.id]; if (m) { x.group = m[0]; x.when = m[1]; x.src = m[2]; } });
  var GROUPS = [['start', 'Start right'], ['right', 'Get it right'], ['faster', 'Go faster'], ['improve', 'Keep improving']];
  P.sort(function (a, b) { return GROUPS.findIndex(function (g) { return g[0] === a.group; }) - GROUPS.findIndex(function (g) { return g[0] === b.group; }); });
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function h(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function tap() { // the same reward the main site gives: a soft tick, only if sound is on
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
    if (localStorage.getItem('pq-sound') !== 'on') return;
    try { var a = new Audio('/audio/sfx/tap.mp3'); a.volume = .35; a.play().catch(function () {}); } catch (e) {}
  }
  function copy(text) { return PQ.share && PQ.share.copy ? PQ.share.copy(text) : navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; }); }

  function pane(spec, after, parent) {
    var p = h('div', 'pd-pane' + (after ? ' is-after' : ''), null, parent);
    var top = h('div', 'pd-top', null, p);
    h('span', 'pd-label', spec[0], top); h('span', 'pd-tag', spec[1], top);
    var body = h('div', 'pd-body', null, p), last = 0;
    spec[2].forEach(function (it) {
      var e, k = it[0];
      if (k === 'l') { e = h('i', 'pd-l', null, body); e.style.setProperty('--w', it[1] + '%'); }
      else if (k === 'b') { e = h('div', 'pd-b', null, body); h('span', null, it[1], e); h('i', null, null, e).style.setProperty('--p', it[3] + '%'); }
      else e = h(k === 'c' ? 'span' : 'p', 'pd-' + k + (it[3] === 'o' ? ' is-o' : ''), it[1], body);
      e.style.setProperty('--at', it[2]); last = Math.max(last, it[2]);
    });
    return last;
  }

  function card(x, i, grid) {
    var a = h('article', 'pp-card', null, grid); a.id = 'pp-' + x.id; a.dataset.group = x.group;
    var head = h('div', 'pp-head', null, a);
    h('span', 'pp-num', String(i + 1).padStart(2, '0'), head);
    var t = h('h3', 'pp-name', x.name[0] + ' ', head); h('em', null, x.name[1], t);
    h('p', 'pp-out', x.out, a);
    var w = h('p', 'pp-when', null, a); h('b', null, 'Use it when: ', w); w.appendChild(document.createTextNode(x.when));
    h('p', 'pp-src', 'Inspired by ' + x.src, a);
    var demo = h('div', 'pp-demo', null, a);
    demo.setAttribute('aria-hidden', 'true');
    pane(x.before, false, demo);
    var steps = pane(x.after, true, demo);
    demo.style.setProperty('--n', steps + 1);

    var q = encodeURIComponent(x.prompt);
    var acts = h('div', 'pp-acts', null, a);
    var run = h('a', 'pp-btn pp-main', 'Run in Claude', acts); run.href = 'https://claude.ai/new?q=' + q;
    // one button up front; everything else waits behind "More ways to use it" (owners skim)
    var how = h('details', 'pp-how', null, a);
    h('summary', null, 'More ways to use it', how);
    var more = h('div', 'pp-acts', null, how);
    var gpt = h('a', 'pp-btn', 'Run in ChatGPT', more); gpt.href = 'https://chatgpt.com/?q=' + q;
    [run, gpt].forEach(function (l) { l.target = '_blank'; l.rel = 'noopener'; });
    var zip = h('a', 'pp-btn', 'Install as a skill', more); zip.href = '/m/pack/protocols/' + x.id + '.zip'; zip.setAttribute('download', '');
    var cp = h('button', 'pp-btn', 'Copy prompt', more); cp.type = 'button';
    var note = h('p', 'pp-note', '', how); note.setAttribute('aria-live', 'polite');
    cp.addEventListener('click', function () { copy(x.prompt).then(function (ok) { note.textContent = ok ? 'Copied. Paste it into any AI chat.' : 'Copy did not work here. Use Run in Claude instead.'; }); });
    [run, gpt, zip, cp].forEach(function (b) { b.addEventListener('click', function () { tap(); if (PQ.share && PQ.share.log) PQ.share.log('protocol', x.id); }); });

    h('p', 'pp-how-h', 'Install it as a skill in 3 steps', how);
    var ol = h('ol', null, null, how);
    ['Tap "Install as a skill". Keep the zip as it is.',
     'On claude.ai: Settings → Capabilities. Turn on code execution and file creation.',
     'Customize → Skills → + → Create skill → Upload a skill. Pick the zip, switch it on, then say "Use ' + x.id + '".'
    ].forEach(function (s) { h('li', null, s, ol); });
    h('p', 'pp-how-gpt', 'ChatGPT: Projects → New project → Project settings → Instructions. Paste the prompt there.', how);
    return demo;
  }

  function play(demo) { // restart the after-pane animation, then loop while on screen
    demo.classList.remove('is-play'); void demo.offsetWidth; demo.classList.add('is-play');
  }
  function protocols() {
    var grid = document.getElementById('pp-grid'); if (!grid) return;
    // "What do you need?" chips: owners pick a need, not a name
    var bar = h('div', 'pp-filter'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Show protocols for'); grid.parentNode.insertBefore(bar, grid);
    [['all', 'All ' + P.length]].concat(GROUPS.map(function (g) { return [g[0], g[1] + ' · ' + P.filter(function (x) { return x.group === g[0]; }).length]; })).forEach(function (g, k) {
      var b = h('button', 'pp-chip', g[1], bar); b.type = 'button'; b.setAttribute('aria-pressed', String(!k));
      b.addEventListener('click', function () { tap(); [].forEach.call(bar.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); });
        [].forEach.call(grid.children, function (c) { c.hidden = g[0] !== 'all' && c.dataset.group !== g[0]; }); });
    });
    var demos = P.map(function (x, i) { return card(x, i, grid); });
    if (reduce || !('IntersectionObserver' in window)) { demos.forEach(function (d) { d.classList.add('is-play', 'is-still'); }); return; }
    var timers = new Map();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var d = e.target;
        if (e.isIntersecting && !timers.has(d)) {
          play(d);
          var n = +getComputedStyle(d).getPropertyValue('--n') || 5;
          timers.set(d, setInterval(function () { play(d); }, n * 650 + 3200));
        } else if (!e.isIntersecting && timers.has(d)) { clearInterval(timers.get(d)); timers.delete(d); }
      });
    }, { threshold: .35 });
    demos.forEach(function (d) { io.observe(d); });
  }

  function dots() { // 116 countries per person, India at 101 (Anthropic Economic Index, India brief, Feb 2026)
    var row = document.getElementById('bf-dots'); if (!row) return;
    for (var i = 1; i <= 116; i++) { var d = h('i', i === 101 ? 'is-in' : '', null, row); d.style.setProperty('--i', i); }
  }
  function cmds() {
    [].forEach.call(document.querySelectorAll('[data-copy]'), function (b) {
      b.addEventListener('click', function () {
        tap();
        copy(b.getAttribute('data-copy')).then(function (ok) { b.textContent = ok ? 'Copied' : 'Press and hold to copy'; setTimeout(function () { b.textContent = b.getAttribute('data-copy'); }, 1600); });
      });
    });
  }

  function start() { protocols(); dots(); cmds(); }
  PQ.protocols = { list: P };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.PQ = window.PQ || {});
