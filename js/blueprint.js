/* Instant AI and the end-of-session blueprint. No model behind it: a deterministic engine over 15 problem patterns,
   priced for the owner's revenue band, honest about being built from their answers. Classic script that runs before
   js/gavs.js: it inserts two sections at load and reads window.GAVS_RT only lazily.
   window.GAVS_PROFILE = {get(), add(key, val)} merges the lead, the headaches typed here and this phone's votes. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SITE = "https://ai.builtatprequate.com";
  const claude = q => "https://claude.ai/new?q=" + encodeURIComponent(q);

  /* the gate's answer labels (js/gate.js), reused for the "sharpen it" chips */
  const REV = ["Under ₹1 crore", "₹1 to ₹10 crore", "₹10 to ₹50 crore", "Over ₹50 crore"], TGT = ["2x", "5x", "10x", "Just more profit"];
  const GOALS = ["Save time", "Cut costs", "Sell more", "Scale without hiring"];

  /* ---------- the AI team: what each agent does alone, drafts for approval, never does ---------- */
  const AG = {
    followup: ["Follow-up agent", "Flags every lead untouched for 7 days", "Follow-ups in the buyer's language", "Promises a price or a date"],
    quote: ["Quote builder", "Pulls past prices and specs into a quote", "The quote and its cover note", "Gives a discount you didn't set"],
    content: ["Content agent", "Turns one customer story into four formats", "Posts, broadcasts, reel scripts", "Publishes, or invents a claim"],
    prospect: ["Prospecting agent", "Lists look-alike buyers from public sources", "The first message to each", "Buys data or spams"],
    collect: ["Collections agent", "Sorts who owes what, by age", "Soft, firm and final reminders", "Threatens a customer or changes terms"],
    books: ["Books agent", "Matches bank lines to invoices", "The close checklist and CA queries", "Posts entries to your books"],
    margin: ["Margin watcher", "Checks each order's price against cost", "A price note to customers", "Changes a price"],
    scheme: ["Scheme scout", "Matches your profile to schemes", "The papers list for your CA", "Files anything, or sees Aadhaar, PAN or bank details"],
    comply: ["Compliance calendar", "Tracks every GST, TDS, PF and licence date", "Reminders, and notes on notices for your CA", "Replies to a tax notice"],
    hire: ["Hiring screener", "Scores CVs against the role", "Job posts, questions, a shortlist", "Rejects or hires anyone"],
    desk: ["Staff help desk", "Answers staff from your approved page", "Answers to new questions", "Makes up a policy"],
    report: ["Monday reporter", "Turns last week's figures into one page", "What to act on, red first", "Guesses a number it wasn't given"],
    stock: ["Stock watcher", "Flags low and dead stock", "Purchase orders for your OK", "Places an order"],
    support: ["Customer reply agent", "Answers routine questions from your FAQ", "Replies to complaints", "Offers a refund or blames the customer"],
    chief: ["Chief-of-staff agent", "Turns your voice notes into tasks with owners", "Your daily brief and nudges", "Decides for you"]
  };
  const FN = {sales: "Sales", mkt: "Marketing", cash: "Cash and finance", schemes: "Schemes and compliance", people: "People", monday: "Reporting", ops: "Operations", cx: "Customer service", founder: "Your own time"};

  /* ---------- 15 problem patterns. h = hours a week it eats, leak = share of revenue it quietly costs (conservative) ---------- */
  const KB = [
    {id: "cold", fn: "sales", t: "Leads go cold", h: 6, leak: .006, ag: ["followup", "prospect"],
      kw: ["lead", "enquir", "inquir", "follow", "cold", "quiet", "ghost", "prospect", "no reply", "not reply", "respond", "conver", "closing deal", "pipeline", "funnel"],
      dx: "Your leads aren't lost. They're <em>unfollowed</em>.",
      moves: [["Every open lead in one sheet", "20 minutes. Stale ones turn red.", "Build me a simple lead tracker for Google Sheets. Columns: name, company, phone, product, value in ₹, source, first contact, last touch, next step, status. Add a formula that turns any lead untouched for 7+ days red, and a top row with total open value in lakh. Then give me 5 rules that keep the sheet true."],
        ["A follow-up for every quiet lead", "Adds something new, never 'just checking'.", "I'll paste leads who went quiet (name, product, last message, days since). For each, write a WhatsApp follow-up under 50 words in a warm Indian business tone that adds one useful new thing: a delivery date, a sample, a price hold. Give English and Hindi. Ask me for the list first."],
        ["A 5-touch rhythm over 14 days", "Day, channel, exact words, when to stop.", "Design a 5-touch follow-up rhythm over 14 days for enquiries in my business: day, channel (WhatsApp, call, email), the exact message, and when to stop. Ask me 3 questions about my product and buyers first."]],
      road: ["Every open lead in one sheet; quiet ones answered", "Every enquiry answered in 5 minutes, followed up 5 times", "A follow-up agent drafts daily; you approve in 10 minutes"]},
    {id: "quotes", fn: "sales", t: "Quotes take days", h: 5, leak: .005, ag: ["quote", "followup"],
      kw: ["quote", "quotation", "estimate", "proposal", "tender", "rfq", "costing", "bid"],
      dx: "Every day a quote waits, the buyer <em>shops around</em>.",
      moves: [["One quote template, built once", "Items, GST, terms, validity.", "Build a one-page quotation template for my business: header, items table with HSN, rate, GST and totals in ₹, delivery terms, validity, payment terms. Ask me for my 10 most-quoted items and standard terms first."],
        ["Enquiry in, draft quote out", "5 minutes, with the gaps flagged.", "I'll paste a customer enquiry and my price list. Draft the quote, flag anything missing (quantity, delivery city, specs), and write a 3-line cover message for WhatsApp."],
        ["Find why quotes are lost", "Price, speed or fit: see the pattern.", "I'll paste my last 20 quotes with outcome (won or lost) and any reason. Find patterns in price, speed, size and customer type. Give me 3 changes that would win more, in plain words."]],
      road: ["One template; quotes go out the same day", "Quotes out in under 2 hours", "Win rate tracked; prices tuned by pattern"]},
    {id: "content", fn: "mkt", t: "No time for marketing", h: 4, leak: .002, ag: ["content", "prospect"],
      kw: ["post", "social", "instagram", "linkedin", "facebook", "content", "brand", "marketing", "reel", "video", "visibility", "awareness", "website", "seo", "advert"],
      dx: "Your best marketing is already happening, <em>in your customers' stories</em>.",
      moves: [["One customer story, four posts", "Broadcast, post, caption, reel script.", "Here is a true story about a customer we helped: [3 lines]. Turn it into a WhatsApp broadcast (under 60 words), a LinkedIn post (under 120 words), an Instagram caption and a 30-second reel script. My voice: plain, warm, no hype. Never invent numbers. Ask me for the story first."],
        ["Four weeks of posts in 10 minutes", "Each one answers a buyer's worry.", "Make a 4-week content calendar for my business: 3 posts a week, each with the customer problem it speaks to, the format, and a first line that stops the scroll. Ask me who my buyers are and what they worry about first."],
        ["A WhatsApp catalogue that sells", "Outcome first, one proof, the price.", "Rewrite my product descriptions for a WhatsApp Business catalogue: each under 40 words, outcome first, one proof point, price in ₹. Ask me to paste the current list."]],
      road: ["Four posts from one story", "Three posts a week without the owner's Sunday", "A content agent drafts weekly; you approve on Friday"]},
    {id: "newbiz", fn: "mkt", t: "Not enough new customers", h: 4, leak: .004, ag: ["prospect", "followup"],
      kw: ["new customer", "new client", "growth", "grow", "demand", "expand", "export", "distributor", "dealer", "new market", "few customer", "depend", "sales down", "slow sales", "sales are", "more sales", "sell more", "footfall"],
      dx: "Growth stalls when the next customer depends on <em>who you know</em>.",
      moves: [["Your best customer, on one page", "Who to target and what makes them reply.", "Help me write an ideal-customer profile. Ask me about my 5 best customers (industry, size, city, why they buy, what they pay). Then give me one page: who to target, where they gather, what they fear, and 3 lines that make them reply."],
        ["50 look-alike buyers", "Where to find them and the search words.", "Using my ideal-customer profile, tell me exactly where to find 50 similar buyers in India (IndiaMART categories, trade directories, LinkedIn searches, trade fairs, associations) and the search words to use. Give me a sheet layout to track them."],
        ["A first message that gets a reply", "Under 70 words, one reason to talk.", "Write 3 versions of a first WhatsApp and email message to a new buyer for my business. Under 70 words each, one specific reason to talk, one easy next step, no 'hope you are doing well'. Ask me what I sell first."]],
      road: ["A one-page ideal customer", "50 look-alike buyers contacted", "A pipeline that doesn't depend on referrals"]},
    {id: "pay", fn: "cash", t: "Chasing payments", h: 6, leak: .005, ag: ["collect", "books"],
      kw: ["payment", "pay ", "paid", "receivable", "debtor", "overdue", "collection", "outstanding", "credit", "dues", "chas", "invoice", "udhaar", "udhar", "vasooli", "cash flow", "cashflow", "money stuck", "working capital", "late pay"],
      dx: "Every day past due is your money funding <em>someone else's</em> business.",
      moves: [["See who owes what, by age", "One table, a call-first list.", "I'll paste my debtor list (customer, invoice, date, amount, due date). Build an ageing table (0-30, 31-60, 61-90, 90+ days) with totals in lakh, and a call-first list ranked by amount × days late. Ask me to paste it, and remind me to remove phone numbers and GSTINs first."],
        ["Soft, firm and final reminders", "Polite, clear, in two languages.", "Write three WhatsApp payment reminders for an Indian B2B customer: soft (1 day late), firm (15 days), final (45 days, polite next steps). Under 60 words each, respectful, with placeholders for invoice number, amount and payment details. Give English and Hindi."],
        ["Fix the terms before the next order", "Get paid faster, keep the customer.", "Review my payment terms and suggest 5 changes that get me paid faster without losing customers: advance share, early-payment discount, credit limits, the MSME payment rules that may apply to my buyers, and exactly how to say it. Ask me my current terms and typical customer first. Tell me what to confirm with my CA."]],
      road: ["Ageing table done; top 10 overdue chased", "Every invoice reminded on time", "Fewer days to get paid; cash visible 13 weeks ahead"]},
    {id: "close", fn: "cash", t: "Month-end takes days", h: 8, leak: .001, ag: ["books", "report"],
      kw: ["month end", "month-end", "closing", "books", "account", "reconcil", "tally", "ledger", "bank statement", "entries", "bookkeep", "hisaab", "hisab", "zoho"],
      dx: "Month-end drags because 30 days of work <em>lands in 3</em>.",
      moves: [["Match bank lines in minutes", "Unmatched items, both sides.", "I'll paste last month's bank statement lines and my invoice list. Match them, list unmatched items on both sides, and suggest the likely match for each, as a table. Remind me to remove account numbers first."],
        ["A 10-step close checklist", "Owner, day, what done looks like.", "Create a month-end close checklist for an Indian business on Tally or Zoho Books: 10 steps, owner, day of the month, and what 'done' looks like. Include GST, TDS and bank reconciliation. Ask me which software and who does what first."],
        ["All your CA questions in one go", "Numbered, with the papers for each.", "I'll paste the open items from my books. Group them and write one clear email to my CA with every question numbered, the document for each, and what I need back by when."]],
      road: ["Bank matched in an hour, not a day", "Books closed in 3 days with a checklist", "A books agent matches daily; month-end is a review"]},
    {id: "margin", fn: "cash", t: "Margins are slipping", h: 3, leak: .006, ag: ["margin", "report"],
      kw: ["margin", "profit", "cost", "expense", "price", "pricing", "raw material", "discount", "loss", "overhead", "spend", "wastage", "saving", "save money", "cut cost"],
      dx: "Margin leaks in small cuts: <em>discounts, freight, rework</em>.",
      moves: [["Profit by customer", "Rank them by real margin.", "I'll paste sales by customer with revenue, discounts, freight and cost of goods. Rank customers by real margin in ₹ and %, flag the bottom 20%, and suggest one action for each. Ask me to paste the data."],
        ["Model a price rise first", "3%, 5% and 8%, side by side.", "Model a 3%, 5% and 8% price rise for my business. Ask me for monthly sales, gross margin and how many customers I might lose. Show profit before and after in ₹ lakh, the break-even customer loss for each, and a polite 3-line note to customers."],
        ["10 costs nobody watches", "With the message to each vendor.", "I'll paste 3 months of expenses by head. Find 10 costs to cut or renegotiate, the likely saving on each in ₹, and the exact message to send each vendor."]],
      road: ["Margin by customer on one page", "Prices fixed on the bottom 20%", "A margin watcher flags any order below your floor"]},
    {id: "schemes", fn: "schemes", t: "Can't find schemes", h: 2, leak: .002, ag: ["scheme", "comply"],
      kw: ["scheme", "subsidy", "grant", "government", "govt", "msme", "udyam", "pli", "loan", "cgtmse", "mudra", "incentive", "startup india", "sidbi", "benefit", "sarkari", "yojana"],
      dx: "Schemes go to owners who <em>ask the right questions</em>, not the biggest ones.",
      moves: [["Your short list of schemes", "Seven plain questions, no ID numbers.", "Act as a scheme researcher for Indian MSMEs. Ask me 7 plain questions (state, sector, turnover band, Udyam status, women or SC/ST ownership, plans to invest, exports). Then list central and state schemes worth checking, what each gives, and the usual papers. Mark anything you're unsure of and tell me to verify on the official portal. Never ask for Aadhaar, PAN or bank numbers."],
        ["One papers checklist", "Who gets each paper, by when.", "For the schemes I'll paste, make one checklist of documents, who in my team gets each, and a date. Flag the ones my CA must sign."],
        ["Brief your CA in one page", "Eligibility, questions, deadline.", "Write a one-page brief for my CA: the 3 schemes I want to apply for, my eligibility as I understand it, the questions to confirm, and what I need from them by when."]],
      road: ["A short list of schemes to check", "Papers ready; your CA confirms one or two", "First application filed; a scout watches for new ones"]},
    {id: "comply", fn: "schemes", t: "GST and compliance stress", h: 3, leak: .001, ag: ["comply", "books"],
      kw: ["gst", "tds", "compliance", "notice", "filing", "return", "deadline", "penalt", "licence", "license", "pf ", "esi", "roc", "legal", "contract", "regulat", "audit"],
      dx: "Compliance hurts when the dates live in <em>someone's memory</em>.",
      moves: [["A 12-month compliance calendar", "Every date, an owner, a reminder.", "Build a 12-month compliance calendar for my Indian business: GST, TDS, PF/ESI, ROC, professional tax and licence renewals that may apply, with due dates, owner and a reminder 5 days before. Ask me my entity type, state and registrations first. Tell me to confirm dates with my CA."],
        ["A notice, in plain words", "What they want, by when, the risk.", "I'll paste a government notice with personal numbers removed. Explain in plain words what it says, what they want, the deadline, the risk if ignored, and the questions to ask my CA. Do not draft a reply to file."],
        ["Read a contract before you sign", "The 10 clauses that matter.", "I'll paste a supplier or customer contract. List the 10 clauses that matter most for a small Indian business (payment, liability, termination, IP, jurisdiction), the risk in each, and what to ask to change. Remind me a lawyer has the final word."]],
      road: ["Every due date on one calendar", "No late fees; notices explained in a day", "The calendar reminds, your CA reviews, you sleep"]},
    {id: "hiring", fn: "people", t: "Hiring is slow", h: 5, leak: .002, ag: ["hire", "desk"],
      kw: ["hire", "hiring", "recruit", "candidate", "cv", "resume", "interview", "talent", "vacanc", "job post", "naukri", "attrition", "people leave", "staff leave", "manpower", "naukar"],
      dx: "Hiring is slow when every step <em>waits for you</em>.",
      moves: [["A job post people finish reading", "The real day, the pay, the path.", "Write a job post for a [role] at my business: plain words, the real day-to-day, salary band in ₹ LPA, location, growth path and 5 must-haves. Make a short version for WhatsApp and one for Naukri or LinkedIn. Ask me about the role first."],
        ["Score CVs against the role", "A shortlist of 5, with questions.", "I'll paste a job description and CVs with phone numbers and addresses removed. Score each against the must-haves out of 10 with one line why, then give me a shortlist of 5 with 3 questions to ask each."],
        ["Interview questions that reveal skill", "Plus a 20-minute practical task.", "Give me 8 interview questions for a [role] that reveal real skill, not rehearsed answers, with what a good answer sounds like. Add one practical task they can do in 20 minutes."]],
      road: ["One sharp job post out", "A shortlist in 2 days, not 2 weeks", "The screener runs every opening; you meet the final 3"]},
    {id: "staff", fn: "people", t: "Same staff questions, again", h: 4, leak: .0005, ag: ["desk", "hire"],
      kw: ["staff", "team", "employee", "training", "onboard", "leave", "policy", "sop", "process", "train", "new joiner", "manager", "same question"],
      dx: "If you answer it twice, it should be <em>written once</em>.",
      moves: [["Your 10 answers, written once", "Pinned in the staff group.", "Ask me the 10 questions my staff ask most (leave, salary date, advances, timings, who to call). Then write one approved page of answers in simple English and in my team's language, ready to pin in our WhatsApp group."],
        ["Turn one job into an SOP", "Steps, checks, a 5-question quiz.", "I'll paste a transcript of me explaining how one task is done in my business. Turn it into a step-by-step SOP with checks, a proof point at each critical step, and a 5-question quiz for new staff."],
        ["A new joiner's first week", "Who they meet, what they produce.", "Make a 5-day onboarding plan for a new [role] in my business: who they meet, what they learn, what they produce each day, and how we know they're ready. Ask me about the role first."]],
      road: ["One page of answers, pinned", "SOPs for your top 5 jobs", "A staff help desk answers in their language, any hour"]},
    {id: "numbers", fn: "monday", t: "I don't see my numbers", h: 4, leak: .002, ag: ["report", "books"],
      kw: ["report", "numbers", "dashboard", "mis", "kpi", "data", "figures", "visib", "track", "excel", "spreadsheet", "decision", "forecast", "analys"],
      dx: "You can't steer by numbers that arrive <em>a month late</em>.",
      moves: [["Pick your 5 Monday numbers", "Why each matters, the red line.", "Help me pick the 5 numbers that tell me how my business did last week. Ask me what kind of business I run and what keeps me up at night. For each number: why it matters, where it comes from, and the red line."],
        ["A one-page Monday note", "Under 150 words, red first.", "Every Monday I'll paste last week's figures for my 5 numbers. Write a note under 150 words: each number against its limit, what turned red, and the one call I should make today. Ask me for the 5 numbers and limits first."],
        ["Clean up a messy sheet", "A tidy table and 3 charts.", "I'll paste a messy Excel export. Clean it into a tidy table, tell me what you changed, and suggest 3 charts worth making with the Google Sheets formula for each."]],
      road: ["Your 5 numbers chosen", "A one-page note every Monday before chai", "The reporter runs it; you only read the red"]},
    {id: "stock", fn: "ops", t: "Stock runs out or piles up", h: 5, leak: .005, ag: ["stock", "margin"],
      kw: ["stock", "inventor", "warehouse", "godown", "purchase", "procure", "vendor", "supplier", "production", "dispatch", "deliver", "logistic", "maal", "factory", "machine", "quality", "operation"],
      dx: "Stock is cash on a shelf, <em>or missing</em> when you need it.",
      moves: [["Find dead and running-out stock", "With the value in lakh.", "I'll paste my stock list (item, quantity, monthly usage, last movement date, value). Flag items below 2 weeks of cover and items not moved in 90 days, with value in ₹ lakh, and what to do with each."],
        ["Set reorder levels", "The formula, in plain words.", "For the items I'll paste with average daily usage and supplier lead time, calculate a reorder level and safety stock. Explain the formula in plain words and give me a sheet layout."],
        ["Compare suppliers fairly", "Landed cost, credit, lead time.", "I'll paste quotes from 3 suppliers. Compare landed cost, credit days, lead time and quality risk in one table, and draft a polite negotiation message to the best one."]],
      road: ["Dead stock and stock-outs listed", "Reorder levels on your top 50 items", "A stock watcher drafts purchase orders for your OK"]},
    {id: "support", fn: "cx", t: "Customers wait for answers", h: 5, leak: .003, ag: ["support", "desk"],
      kw: ["customer service", "complaint", "support", "queries", "query", "reply", "response time", "whatsapp", "review", "feedback", "return", "refund", "service", "after sales", "angry", "phone call"],
      dx: "Customers forgive a problem. They don't forgive <em>silence</em>.",
      moves: [["Your top 20 answers", "Saved as WhatsApp quick replies.", "Ask me the 20 questions customers ask most. Write short, warm replies for each in English and my customers' language, ready to save as WhatsApp Business quick replies."],
        ["Turn complaints into fixes", "The 3 fixes that remove the most.", "I'll paste last month's complaints with names removed. Group them by cause, count each, estimate the cost, and give me the 3 fixes that remove the most complaints."],
        ["Answer an angry customer well", "Own it, next step, a date.", "I'll paste an angry customer message. Write a reply under 80 words that owns the problem, gives a clear next step and date, and doesn't over-promise. Then tell me what to fix so it doesn't repeat."]],
      road: ["Top 20 answers saved as quick replies", "Every message answered the same day", "A reply agent takes routine questions; people take the hard ones"]},
    {id: "solo", fn: "founder", t: "I do everything myself", h: 10, leak: .003, ag: ["chief", "report"],
      kw: ["myself", "everything", "bandwidth", "no time", "busy", "overwhelm", "delegat", "approv", "firefight", "alone", "stress", "family time", "burn", "i do", "only me", "time", "sab kuch", "owner"],
      dx: "The business grows only as fast as <em>your calendar</em>. Free it first.",
      moves: [["Find 10 hours in your week", "Only you, a checklist, or AI.", "Ask me to list everything I did last week with rough hours. Sort it into: only I can do it, someone could do it with a checklist, AI could draft it. Show the hours in each and the first 3 things to hand off."],
        ["Voice note in, task list out", "Owners, deadlines, the messages.", "I'll paste the transcript of a voice note about my day. Turn it into a task list (task, owner, deadline) and a short WhatsApp message to each owner. Ask me who is on my team first."],
        ["Your delegation rules", "Who decides what, up to what ₹.", "Help me write a one-page decision guide for my managers: what they decide alone and up to what ₹ limit, what they decide and tell me, and what needs my OK. Ask me 5 questions about my business first."]],
      road: ["10 hours found, 3 tasks handed off", "Managers decide within clear limits", "A chief-of-staff agent runs your daily brief"]}
  ];
  const BY = Object.fromEntries(KB.map(p => [p.id, p]));
  const DEF = {sales: "cold", mkt: "content", cash: "pay", schemes: "schemes", people: "staff", monday: "numbers", ops: "stock", cx: "support", founder: "solo"};
  const CHIPS = [["Chasing payments", "pay"], ["Leads go cold", "cold"], ["Month-end takes days", "close"], ["I do everything myself", "solo"]];
  const IC = l => window.PQ_ICON ? window.PQ_ICON.html(l) : "", SAYB = {"2x": "Twice as big", "5x": "5 times bigger", "10x": "10 times bigger", "Scale without hiring": "Grow without hiring"};

  /* ---------- money: Indian format, revenue band to rupees, a team hour by size ---------- */
  const inr = n => { n = Math.max(0, n); return n >= 1e7 ? "₹" + (n / 1e7).toFixed(n >= 1e9 ? 0 : 1).replace(/\.0$/, "") + " crore" : n >= 1e5 ? "₹" + (n / 1e5).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, "") + " lakh" : "₹" + Math.round(n).toLocaleString("en-IN"); };
  const CR = 1e7;
  // shortcut: geometric middle of the band (conservative); reads only the gate's own labels plus plain "₹X Cr"
  const revOf = l => { if (!l) return null; const s = String(l).toLowerCase(), n = (s.match(/\d+(\.\d+)?/g) || []).map(Number); if (!n.length) return null;
    const u = /lakh|lac/.test(s) ? 1e5 : CR; if (/under|below|upto|up to|</.test(s)) return n[0] * u / 2; if (/\+|above|over|more/.test(s)) return n[0] * u * 1.5;
    return (n.length > 1 ? Math.sqrt(n[0] * n[1]) : n[0]) * u; };
  const rateOf = r => r < CR ? 300 : r < 10 * CR ? 450 : r < 50 * CR ? 700 : r < 250 * CR ? 1000 : 1400;
  const DEFREV = 3.2 * CR;
  // bigger business, more people losing the same hours: team-hours multiplier by revenue band
  const sizeK = r => r < CR ? 1 : r < 10 * CR ? 1.5 : r < 50 * CR ? 2.5 : r < 250 * CR ? 4 : 6;

  /* ---------- profile: lead + headaches + this phone's votes ---------- */
  const PK = "gavs-profile";
  const PROFILE = {
    get() {
      const lead = get("gavs-pledge", {}) || {}, x = get(PK, {}) || {}, votes = get("gavs-mine", {}) || {};
      const pick = k => (lead[k] && (!Array.isArray(lead[k]) || lead[k].length)) ? lead[k] : x[k];
      return {name: pick("name") || "", business: pick("business") || "", fn: lead.fn || "", rev: pick("rev") || "", target: pick("target") || "",
        goals: pick("goals") || [], heads: x.heads || [], votes};
    },
    add(k, v) { const x = get(PK, {}) || {};
      if (k === "headache" || k === "heads") { const h = (x.heads || []).filter(o => o.id !== v.id || o.text !== v.text); h.unshift(v); x.heads = h.slice(0, 5); }
      else if (k === "goal") { const g = new Set(x.goals || []); g.has(v) ? g.delete(v) : g.add(v); x.goals = [...g]; }
      else x[k] = v;
      put(PK, x); refresh(true); return PROFILE.get(); }
  };
  window.GAVS_PROFILE = PROFILE;
  window.GAVS_BLUEPRINT = () => { const B = build(PROFILE.get()); return Object.assign(B, {inr, FN, protos: protosFor(B.own.k).map(k => PROTO[k])}); }; /* the same plan, for the take-home PDF (js/plan-pdf.js) */

  const mappedOf = P => { const v = P.votes, fv = ["sales", "mkt", "cash", "schemes", "people", "monday"].filter(f => v["f-" + f]).length;
    return Math.min(100, Math.round((P.name ? 5 : 0) + (P.business ? 5 : 0) + (P.rev ? 15 : 0) + (P.target ? 10 : 0) + (P.goals.length ? 10 : 0) + (P.heads.length ? 20 : 0)
      + (v.warm ? 5 : 0) + (v.hours ? 5 : 0) + (v.first ? 5 : 0) + fv * 20 / 6)); };

  /* ---------- matching: keyword hits over the 15 patterns ---------- */
  function match(text) {
    const s = " " + String(text).toLowerCase().replace(/[^a-z0-9ऀ-෿₹ -]/g, " ").replace(/\s+/g, " ") + " ";
    let best = null, bs = 0, hits = [];
    KB.forEach(p => { const h = p.kw.filter(k => s.includes(k)); const sc = h.reduce((a, k) => a + (k.length > 6 ? 2 : 1), 0); if (sc > bs) { bs = sc; best = p; hits = h; } });
    if (!best) return {p: BY.solo, close: true, hits: []};
    return {p: best, close: bs < 2, hits};
  }

  /* ---------- cost of a problem for this owner (illustrative) ---------- */
  function cost(p, P) {
    const r = revOf(P.rev), rev = r || DEFREV, rate = rateOf(rev), k = sizeK(rev), hw = Math.round(p.h * k), hy = hw * 48, t = hy * rate, l = rev * p.leak;
    return {hy, rupees: t + l, rate, rev, assumed: !r,
      size: r ? `Sized for your ${P.rev} business` : "Sized for a typical ₹1 to ₹10 crore business (tell us yours for a sharper number)", how: `Illustrative: ${hw} hours a week (${p.h} for a small team, scaled to your size) × 48 weeks × ₹${rate.toLocaleString("en-IN")} an hour of team time = ${inr(t)}. Plus ${+(p.leak * 100).toFixed(2)}% of revenue quietly lost (${inr(rev)}${r ? "" : ", assumed"}) = ${inr(l)}. An estimate: your numbers will differ.`};
  }
  const ctx = P => { const bits = [P.business ? `I run ${P.business}, a business in India` : "I run a business in India"]; if (P.rev) bits.push(`with annual revenue of ${P.rev}`); return bits.join(" ") + "."; };
  // a move opens as a full task prompt: the shared frame (js/school.js) with a file named after the move
  const runQ = (P, q, t) => window.GAVS_FRAME ? `${ctx(P)}\n\n${window.GAVS_FRAME(q, String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))}` : `${ctx(P)} ${q} Use ₹ with lakh and crore. Keep it short and practical.`;
  const DEEP = `STEP 0 · KNOW MY BUSINESS
If this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say "Using your profile" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus "E. Other: type it"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {"sector": "", "people": 0, "turnover_band": "", "city": "", "language": "", "priorities": ["", "", ""], "tools": [""], "success_90_days": "", "updated": "DD-MM-YYYY"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.

HOW WE WORK
- Before you expand it, ask me 3 questions that would most change this plan, ONE at a time, each with lettered options A to D plus "E. Other: type it"; mark the one you recommend. Wait for each answer.
- Then do the work yourself, not advice. Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details.

RESEARCH
If you can search the web, check the facts the plan leans on (tool prices in rupees, any scheme or rule it names) and cite each as (site, date read). If you cannot, write "Not checked live" and say what to check, and where.

BUILD
A sharper 90-day plan: weekly actions, the exact prompt for each step, who owns it, the numbers to track and the risks to watch. Then plan-90-days.json: {"weeks": [{"week": 1, "action": "", "owner": "", "prompt": "", "number_to_track": "", "target": ""}], "risks": [""]} and the same rows as plan-90-days.csv, each in its own code block. Then "How to use": open the CSV in Google Sheets or Excel and tick off each week; paste the JSON into a new chat each month with "update this".

CHECK before you show me, and fix what fails
Every estimate is marked as one; every action has an owner; nothing invented about my business. Show one line: "Checked: ...".

MY NEXT 7 DAYS
A table: day, task, who, minutes, "done means". Then ask ONE question about the next step, with options A to C.

LAST STEP · SHOW ME
Build one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows my 90-day plan as a board: three 30-day columns with each action as a card (owner, the numbers to track), and my 7-day plan as a board. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa".
Then keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.

Rules: plain English; ₹ with lakh and crore (₹4.5 lakh, ₹1.2 crore); dates DD-MM-YYYY. Start now with Step 0.`;


  /* ---------- sound ---------- */
  const muted = () => { try { return localStorage.getItem("pq-sound") === "off"; } catch (e) { return false; } };
  const chime = () => { if (muted()) return; try { const a = new Audio("/audio/sfx/spark.mp3"); a.volume = .55; a.play().catch(() => {}); } catch (e) {} };
  const toast = m => { const R = window.GAVS_RT; if (R && R.toast) R.toast(m); };

  /* ---------- the two sections ---------- */
  const cover = $('[data-id="cover"]'), pledge = $('[data-id="pledge"]');
  if (!cover || !pledge) return;
  ($('[data-id="stack"]') || cover).insertAdjacentHTML("afterend", `<section class="sc t-dark bp-instant" data-id="instant" data-title="Try it now" data-seg="Welcome" data-do="Type your biggest headache.">
    <div class="in"><div class="bp-ih">
      <p class="kick"><i></i>Try it now</p>
      <h2 class="disp">What's eating your <em>week</em>?</h2>
      <form class="bp-form" id="bp-form" autocomplete="off">
        <input id="bp-q" maxlength="200" enterkeyhint="go" placeholder="e.g. customers pay late" aria-label="Your biggest headache">
        <button type="submit" class="bp-go" aria-label="Build my plan"><span>Build my plan</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form>
      <div class="bp-chips" role="group" aria-label="Common headaches">${CHIPS.map(([t, id]) => `<button type="button" data-bp-chip="${id}">${IC(t)}${esc(t)}</button>`).join("")}</div>
    </div><div class="bp-out" id="bp-out" aria-live="polite"></div></div></section>`);
  pledge.insertAdjacentHTML("beforebegin", `<section class="sc t-paper bp-sec" data-id="blueprint" data-title="Your AI blueprint" data-seg="Your AI desk" data-do="Your plan, built from tonight."><div class="in" id="bp-doc"></div></section>`);
  const out = $("#bp-out"), form = $("#bp-form"), q = $("#bp-q");

  /* ---------- count-up ---------- */
  function countUp(root) { $$("[data-n]", root).forEach(b => { const to = +b.dataset.n, f = b.hasAttribute("data-inr") ? inr : n => Math.round(n).toLocaleString("en-IN");
    if (calm) { b.textContent = f(to); return; } const t0 = performance.now(), d = 900;
    const st = now => { const k = Math.min(1, (now - t0) / d); b.textContent = f(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }); }

  /* ---------- instant: think, then the report ---------- */
  let busy = false, lastRep = null;
  function think(text, m, P) {
    const words = String(text).split(/\s+/).filter(Boolean).slice(0, 18), c = cost(m.p, P);
    out.innerHTML = `<div class="bp-think" role="status"><div class="bp-tok">${words.map((w, i) => `<span style="--i:${i}"${m.hits.some(h => w.toLowerCase().includes(h.trim().slice(0, 5))) ? ' class="hit"' : ""}>${esc(w)}</span>`).join(" ")}</div>
      <ol class="bp-steps"><li>Reading your words</li><li>Checking ${KB.length} problem patterns</li><li>Pricing it for a ${esc(inr(c.rev))} business</li><li>Writing your 90-day plan</li></ol><i class="bp-bar"></i></div>`;
    const th = $(".bp-think", out); requestAnimationFrame(() => th.classList.add("go"));
    $$(".bp-steps li", out).forEach((li, i) => setTimeout(() => li.classList.add("on"), calm ? 0 : 180 + i * 260));
  }
  function report(text, m, P, fromChip) {
    const p = m.p, c = cost(p, P), ag = p.ag.map(a => AG[a]);
    const deeper = `${ctx(P)}${P.target ? ` I want to reach ${P.target} in 3 years.` : ""}${P.goals.length ? ` I want AI to help me: ${P.goals.join(", ")}.` : ""}
My biggest headache right now: "${text}".
An AI masterclass tool gave me this first read:
- Diagnosis: ${p.dx.replace(/<[^>]+>/g, "")}
- Likely cost: about ${c.hy} hours and ${inr(c.rupees)} a year (estimate)
- This week: ${p.moves.map(x => x[0]).join("; ")}
- 90 days: Week 1, ${p.road[0]}. Month 1, ${p.road[1]}. Month 3, ${p.road[2]}.
- AI team: ${ag.map(a => a[0]).join(", ")}
${DEEP}`;
    lastRep = {p, text};
    out.innerHTML = `<article class="bp-rep${calm ? " calm" : ""}">
      <header class="bp-rh" style="--i:0"><span class="bp-badge"><i></i>Built instantly from your answers</span><span class="bp-size">${esc(c.size)}</span>${m.close && !fromChip ? `<span class="bp-close">Closest match: ${esc(p.t)}</span>` : `<span class="bp-fnl">${esc(FN[p.fn])}</span>`}</header>
      <h3 class="bp-dx" style="--i:1">${p.dx}</h3>
      <div class="bp-stats" style="--i:2"><div class="bp-stat"><b data-n="${c.hy}">0</b><span>hours a year</span></div><div class="bp-stat o"><b data-n="${Math.round(c.rupees)}" data-inr>₹0</b><span>a year, likely cost</span></div>
        <button type="button" class="bp-how" aria-expanded="false">How we got this number</button><p class="bp-formula" hidden>${esc(c.how)}</p></div>
      <h4 class="bp-k" style="--i:3">Three moves for this week</h4>
      <ol class="bp-moves">${p.moves.map(([t, s, pr], i) => `<li class="bp-move" style="--i:${4 + i}"><b>${i + 1}</b><div><strong>${esc(t)}</strong><span>${esc(s)}</span></div><a class="bp-run" target="_blank" rel="noopener" href="${esc(claude(runQ(P, pr, t)))}">Run in Claude<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></a></li>`).join("")}</ol>
      <div class="bp-two">
        <div style="--i:7"><h4 class="bp-k">Your 90 days</h4><ol class="bp-road">${["Week 1", "Month 1", "Month 3"].map((w, i) => `<li><span>${w}</span><p>${esc(p.road[i])}</p></li>`).join("")}</ol></div>
        <div style="--i:8"><h4 class="bp-k">Hire this AI team</h4><ul class="bp-team">${ag.map(a => `<li><b>${esc(a[0])}</b><span>${esc(a[1])}</span><small>Never: ${esc(a[3].charAt(0).toLowerCase() + a[3].slice(1))}</small></li>`).join("")}</ul></div></div>
      <footer class="bp-acts" style="--i:9"><a class="bp-btn main" target="_blank" rel="noopener" href="${esc(claude(deeper))}">Go deeper in Claude</a><button type="button" class="bp-btn" data-bp-again>Try another headache</button><button type="button" class="bp-btn" data-bp-goto>See my full blueprint</button></footer></article>`;
    countUp(out); chime(); navigator.vibrate?.(12);
  }
  function run(text, fromChip) {
    text = String(text || "").trim().slice(0, 200); if (!text || busy) return; busy = true;
    const P = PROFILE.get(), m = fromChip ? {p: BY[fromChip], hits: BY[fromChip].kw.slice(0, 3), close: false} : match(text);
    PROFILE.add("headache", {id: m.p.id, text, t: Date.now()});
    $$(".bp-chips button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.bpChip === fromChip)));
    think(text, m, P);
    setTimeout(() => { busy = false; report(text, m, PROFILE.get(), fromChip); }, calm ? 350 : 1350);
  }
  form.addEventListener("submit", e => { e.preventDefault(); if (!q.value.trim()) { q.focus(); toast("Type one headache, or tap a chip."); return; } q.blur(); run(q.value); });
  document.addEventListener("click", e => {
    const ch = e.target.closest("[data-bp-chip]"); if (ch) { q.value = ch.textContent; run(ch.textContent, ch.dataset.bpChip); return; }
    const how = e.target.closest(".bp-how"); if (how) { const f = how.nextElementSibling, o = how.getAttribute("aria-expanded") !== "true"; how.setAttribute("aria-expanded", String(o)); f.hidden = !o; return; }
    if (e.target.closest("[data-bp-again]")) { q.value = ""; q.focus({preventScroll: true}); $(".bp-instant").scrollIntoView({behavior: calm ? "auto" : "smooth", block: "start"}); return; }
    if (e.target.closest("[data-bp-goto]")) { toBlue(); return; }
  });
  const toBlue = () => { const R = window.GAVS_RT; if (R && R.go) R.go("blueprint"); else $('[data-id="blueprint"]').scrollIntoView({behavior: calm ? "auto" : "smooth"}); };

  /* ---------- owner type: five archetypes ---------- */
  const OWN = {
    firefighter: ["The Firefighter", "Everything runs through you. It works, and it's the ceiling.", "AI takes the repeat questions and first drafts off your desk. Win back 10 hours, then grow.", "Fixing everything at once. One problem, 30 days."],
    builder: ["The Builder", "You want more customers and a bigger name.", "AI becomes your follow-up, content and prospecting engine, in your customers' language.", "Pouring more leads into a leaky follow-up. Fix follow-up first."],
    optimiser: ["The Optimiser", "You know growth is wasted if cash leaks.", "AI watches cash, margin and your numbers every week, so month-end holds no surprises.", "Measuring forever. Act on the first red number."],
    scaler: ["The Scaler", "You want the next stage without doubling the team.", "Agents carry the volume; your people keep the judgment calls.", "Automating a messy process. Write it down first."],
    steward: ["The Steward", "You're protecting something built over years.", "Safe, steady upgrades: compliance, schemes and people first, a person signing everything.", "Waiting for certainty. Start small, but start this month."]
  };
  function classify(P) {
    const s = {firefighter: 0, builder: 0, optimiser: 0, scaler: 0, steward: 0}, v = P.votes, add = (k, n) => { s[k] += n; };
    const G = {"Save time": [["firefighter", 2]], "Cut costs": [["optimiser", 3]], "Sell more": [["builder", 3]], "Scale without hiring": [["scaler", 3]], "Run on agents": [["scaler", 2]], "Better decisions": [["optimiser", 2]]};
    P.goals.forEach(g => (G[g] || []).forEach(([k, n]) => add(k, n)));
    ({"10x": [["scaler", 2], ["builder", 1]], "5x": [["scaler", 1], ["builder", 1]], "Just more profit": [["optimiser", 2], ["steward", 1]]}[P.target] || []).forEach(([k, n]) => add(k, n));
    const HF = {solo: "firefighter", staff: "firefighter", hiring: "scaler", stock: "scaler", pay: "optimiser", close: "optimiser", margin: "optimiser", numbers: "optimiser", cold: "builder", quotes: "builder", content: "builder", newbiz: "builder", support: "builder", schemes: "steward", comply: "steward"};
    P.heads.forEach((h, i) => HF[h.id] && add(HF[h.id], i ? 2 : 3));
    if (v["f-people"] === "owner") add("firefighter", 2); if (v.hours === "h10" || v.hours === "h20") add("firefighter", 1);
    if (/^(60|90|90p)$/.test(v["f-cash"] || "")) add("optimiser", 1); if (/^(month|ca)$/.test(v["f-monday"] || "")) add("optimiser", 1);
    if (v["f-sales"] === "0-2") add("builder", 1); if (/^(paper|unknown)$/.test(v["f-schemes"] || "")) add("steward", 1); if (v.warm === "none") add("steward", 1);
    const k = Object.keys(s).sort((a, b) => s[b] - s[a])[0];
    return {k, o: OWN[k], sure: s[k] > 0};
  }

  /* ---------- top three functions, each with its problem ---------- */
  function top3(P) {
    const s = {}, prob = {}, v = P.votes, add = (f, n) => { s[f] = (s[f] || 0) + n; };
    P.heads.slice().reverse().forEach(h => { const p = BY[h.id]; if (p) { add(p.fn, 4); prob[p.fn] = p.id; } });
    const G = {"Save time": [["founder", 2], ["monday", 1]], "Cut costs": [["cash", 2]], "Sell more": [["sales", 2], ["mkt", 1]], "Scale without hiring": [["ops", 1], ["people", 1], ["founder", 1]], "Run on agents": [["founder", 1], ["cx", 1], ["monday", 1]], "Better decisions": [["monday", 2]]};
    P.goals.forEach(g => (G[g] || []).forEach(([f, n]) => add(f, n)));
    if (P.goals.includes("Cut costs") && !prob.cash) prob.cash = "margin";
    String(v.first || "").split(",").filter(Boolean).forEach(f => add(f, 2));
    if (/^(0-2|3-5)$/.test(v["f-sales"] || "")) add("sales", v["f-sales"] === "0-2" ? 2 : 1); if (v["f-mkt"] === "a") add("mkt", 1);
    if (/^(60|90|90p)$/.test(v["f-cash"] || "")) add("cash", 2); if (/^(paper|unknown|wait)$/.test(v["f-schemes"] || "")) add("schemes", 1);
    if (v["f-people"] === "owner") add("people", 2); else if (/^(near|none)$/.test(v["f-people"] || "")) add("people", 1);
    if (/^(month|ca)$/.test(v["f-monday"] || "")) add("monday", 2);
    const order = ["sales", "cash", "monday", "founder", "mkt", "ops", "people", "cx", "schemes"];
    return order.slice().sort((a, b) => (s[b] || 0) - (s[a] || 0) || order.indexOf(a) - order.indexOf(b)).slice(0, 3).map(f => ({f, p: BY[prob[f] || DEF[f]], known: !!s[f]}));
  }

  /* ---------- the protocols to install (Prequate's own words; full set lives in the Library) ---------- */
  const PROTO = {
    brain: ["Business Brain", "Every answer is about your firm."],
    second: ["Second Opinion Loop", "Drafts that survive your toughest reader."],
    self: ["Self-Improving Assistant", "Correct it once. Never again."],
    monday: ["Monday Auto-Report", "Five numbers, every Monday, unasked."],
    efficiency: ["Efficiency Protocol", "Every task ends with proof."],
    interview: ["Interview First", "First draft lands right."]
  };
  const protosFor = k => ({firefighter: ["brain", "self", "monday"], builder: ["brain", "interview", "second"], optimiser: ["monday", "efficiency", "brain"], scaler: ["self", "efficiency", "second"], steward: ["brain", "second", "efficiency"]}[k]);

  /* ---------- the blueprint ---------- */
  let sig = "", lastText = "";
  function build(P) {
    const pct = mappedOf(P), own = classify(P), T = top3(P), r = revOf(P.rev), rev = r || DEFREV;
    const costs = T.map(t => cost(t.p, P)), yearly = costs.reduce((a, c) => a + c.rupees, 0); // one basis everywhere: the headline is the sum of the three cards (and card 1 is the instant report)
    const hrsY = costs.reduce((a, c) => a + c.hy, 0), ppl = hrsY / 2000;
    const mult = (/(\d+)x/.exec(P.target || "") || [])[1], tgt = mult ? rev * +mult : null, gap = tgt ? tgt - rev : null;
    const agents = [...new Set(T.flatMap(t => t.p.ag))].slice(0, 4).map(a => AG[a]);
    const [p1, p2, p3] = T.map(t => t.p), first = (P.name || "").trim().split(/\s+/)[0];
    const plan = [["Days 1-30", "Prove it on one problem", [p1.road[0], p1.road[1], "Install the Business Brain: Claude learns your firm once"]],
      ["Days 31-60", "Add the second, hire the first agent", [p2.road[0], p2.road[1], `${AG[p1.ag[0]][0]} live: it drafts, you approve`]],
      ["Days 61-90", "Run, measure, widen", [p1.road[2], p3.road[0], "Monday: hours saved and ₹ recovered, one page"]]];
    const date = new Date().toLocaleDateString("en-IN", {day: "numeric", month: "short", year: "numeric"});
    const sum = [`AI blueprint${P.business ? " for " + P.business : ""} (${date})`, `Owner type: ${own.o[0]}. ${own.o[1]}`,
      `Fix first: ${T.map((t, i) => `${i + 1}. ${FN[t.f]}: ${t.p.t}`).join("  ")}`,
      `On the table a year (estimate): ${inr(yearly)} and about ${hrsY.toLocaleString("en-IN")} hours`,
      ...plan.map(([d, h, xs]) => `${d}, ${h}: ${xs.join("; ")}`),
      `AI team: ${agents.map(a => a[0]).join(", ")}`, `This week: ${p1.moves[0][0]}`];
    const deeper = `${ctx(P)}${P.target ? ` I want ${P.target} in 3 years.` : ""}${P.goals.length ? ` I want AI to: ${P.goals.join(", ")}.` : ""}${P.heads.length ? ` My headaches: ${P.heads.map(h => `"${h.text}"`).join(", ")}.` : ""}
An AI masterclass tool built me this first blueprint from my answers:
${sum.join("\n")}
${DEEP}`;
    return {P, pct, own, T, costs, yearly, hrsY, ppl, rev, r, tgt, gap, agents, plan, date, sum, deeper, first};
  }
  /* screen labels only: the stored values (data-v) stay the gate's own */
  const SAY = o => SAYB[o] || String(o).replace(/₹(\d+) to ₹(\d+) crore/, "₹$1–$2 crore");
  const chipRow = (k, opts, cur, multi) => `<div class="bp-srow"><span>${{rev: "Revenue a year?", target: "In 3 years?", goal: "AI should…"}[k]}</span><div>${opts.map(o => `<button type="button" data-bp-set="${k}" data-v="${esc(o)}" aria-pressed="${multi ? cur.includes(o) : cur === o}">${IC(SAYB[o] || o)}${esc(SAY(o))}</button>`).join("")}</div></div>`;
  function renderBlue() {
    const B = build(PROFILE.get()), {P, own, T} = B, miss = [];
    if (!P.rev) miss.push(chipRow("rev", REV, P.rev)); if (!P.target) miss.push(chipRow("target", TGT, P.target)); if (!P.goals.length) miss.push(chipRow("goal", GOALS, P.goals, true));
    if (!P.heads.length) miss.push(`<div class="bp-srow"><span>Biggest headache?</span><div><button type="button" data-bp-goinst>${IC("Type it")}Type it</button></div></div>`);
    const gapHTML = B.tgt ? `<p class="bp-gapl">Goal: <b>${esc(inr(B.tgt))}</b> a year by year 3. Win these hours back and that is about <b>${esc(B.ppl >= 1 ? B.ppl.toFixed(1) + " people's time" : B.hrsY.toLocaleString("en-IN") + " hours")}</b> a year to chase it, without hiring.</p>`
      : `<p class="bp-gapl">${P.target === "Just more profit" ? "Goal: more profit from the same revenue. That is exactly where these three fixes land." : "Pick a 3-year goal above to see the gap."}</p>`;
    /* 8 Dec plain pass: screen one is the name and three fixes; screen two is one question and the share buttons.
       Everything marked bp-xtra waits behind "Full plan" on screen, and always prints. */
    $("#bp-doc").innerHTML = `<div class="bp-doc">
      <div class="bp-p1"><header class="bp-dh"><p class="kick bp-xtra"><i></i>Your AI blueprint · ${esc(B.date)}</p>
        <h2 class="disp">${B.first ? esc(B.first) + ", here is your" : "Here is your"} <em>plan</em>.</h2>
        <p class="bp-sub bp-xtra">${[P.business, P.rev, P.target && "goal " + P.target].filter(Boolean).map(esc).join(" · ") || "Built from your answers tonight"}</p></header>
      <section class="bp-fix"><h3 class="bp-h">Fix these <em>first</em></h3><ol>${T.map((t, i) => `<li class="bp-t"><span class="bp-k bp-xtra">${esc(FN[t.f])}</span><strong>${esc(t.p.t)}</strong><p class="bp-xtra">${t.p.dx.replace(/<\/?em>/g, "")}</p><b class="bp-cost bp-xtra">≈ ${esc(inr(B.costs[i].rupees))} a year</b>
        <a class="bp-run" target="_blank" rel="noopener" aria-label="Start: ${esc(t.p.moves[0][0])}, in Claude" href="${esc(claude(runQ(P, t.p.moves[0][2], t.p.moves[0][0])))}"><span class="bp-xtra">${esc(t.p.moves[0][0])}</span><span class="bp-go1">Start</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></a></li>`).join("")}</ol>
        <button type="button" class="bp-btn bp-more" data-bp-more aria-expanded="false">Full plan</button></section></div>
      <div class="bp-ask"><p class="bp-map" style="--p:${B.pct}"><i></i><b>${B.pct}% mapped</b></p>
        ${miss.length ? `<div class="bp-sharp" id="bp-sharp">${miss[0]}</div>` : ""}</div>
      <div class="bp-grid bp-xtra">
        <section class="bp-arch bp-t"><span class="bp-k">Your owner type${P.heads.length ? " · updated from your headache" : own.sure ? "" : " · first read"}</span><h3>${esc(own.o[0])}</h3><p>${esc(own.o[1])}</p><p class="bp-ai">${esc(own.o[2])}</p><p class="bp-trap"><b>Watch for</b>${esc(own.o[3])}</p></section>
        <section class="bp-gap bp-t"><span class="bp-k">What your top 3 problems cost you, a year</span>
          <div class="bp-nums"><div><b data-n="${Math.round(B.yearly)}" data-inr>${esc(inr(B.yearly))}</b><span>lost a year · estimate</span></div><div><b data-n="${B.hrsY}">${B.hrsY.toLocaleString("en-IN")}</b><span>hours a year they eat</span></div>${B.ppl >= 1 ? `<div><b>${B.ppl.toFixed(1)}</b><span>people's time, without hiring</span></div>` : ""}</div>
          ${gapHTML}<button type="button" class="bp-how" aria-expanded="false">How we got this number</button>
          <p class="bp-formula" hidden>The sum of the likely yearly cost of your top three problems, the same figures as the cards below (${B.costs.map((c, i) => `${esc(T[i].p.t)}: ${esc(inr(c.rupees))}`).join("; ")}). Revenue ${B.r ? "taken as " + esc(inr(B.rev)) + ", mid-band" : "assumed " + esc(inr(B.rev))}. Hours: what these three problems eat in a week, 48 weeks. Conservative on purpose: your numbers will differ.</p></section>
      </div>
      <section class="bp-plan bp-xtra"><h3 class="bp-h">Your <em>90 days</em></h3><ol>${B.plan.map(([d, h, xs]) => `<li class="bp-t"><span class="bp-k">${d}</span><strong>${esc(h)}</strong><ul>${xs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></li>`).join("")}</ol></section>
      <section class="bp-team2 bp-xtra"><h3 class="bp-h">Your AI <em>team</em></h3><div class="bp-tbl" role="table" aria-label="Your AI team"><div class="bp-tr hd" role="row"><span role="columnheader">Agent</span><span role="columnheader">On its own</span><span role="columnheader">Drafts for your OK</span><span role="columnheader">Never</span></div>
        ${B.agents.map(a => `<div class="bp-tr" role="row"><b role="cell">${esc(a[0])}</b><span role="cell" data-l="On its own">${esc(a[1])}</span><span role="cell" data-l="Drafts for your OK">${esc(a[2])}</span><span role="cell" data-l="Never" class="nv">${esc(a[3])}</span></div>`).join("")}</div></section>
      <div class="bp-grid bp-xtra">
        <section class="bp-proto bp-t"><span class="bp-k">Install these Prequate Protocols</span><ul>${protosFor(own.k).map(k => `<li><b>${esc(PROTO[k][0])}</b><span>${esc(PROTO[k][1])}</span></li>`).join("")}</ul><a class="bp-link" href="/library#protocols">Open them in the Library</a></section>
        <section class="bp-bharat bp-t"><span class="bp-k">When an Indian model fits</span><p><b>Customers call in Kannada, Tamil or Hindi?</b> Add Sarvam for voice and translation: speech-to-text in 22 Indian languages, from ₹0.49 a minute, with ₹100 free credit to test.</p><p>Keep Claude for writing and thinking. Test on your own call recordings first: the language claims are the company's.</p><a class="bp-link" target="_blank" rel="noopener" href="https://docs.sarvam.ai/api-reference-docs/getting-started/pricing">Sarvam pricing, ex-GST</a></section>
      </div>
      <section class="bp-risk bp-t bp-xtra"><span class="bp-k">Guardrails</span><ul>
        <li>Never paste Aadhaar, PAN, bank or customer phone numbers. Remove them first.</li><li>A person approves anything that touches money, a customer or a promise.</li>
        <li>Check every number against your books before you act.</li><li>One problem at a time. Prove it in 30 days, then widen.</li><li>Check each tool's data settings and switch off training on your chats where it's offered.</li></ul></section>
      <section class="bp-next"><span class="bp-k bp-xtra">Your next step</span><h3 class="bp-xtra">This week: ${esc(p1Move(T))}.</h3><p class="bp-xtra">Ten minutes. Then come back: this page rebuilds itself every time you answer more.</p>
        <div class="bp-acts"><a class="bp-btn main" target="_blank" rel="noopener" href="${esc(claude(B.deeper))}" aria-label="Go deeper in Claude">Open in Claude</a><button type="button" class="bp-btn" data-bp-pdf aria-label="Download PDF">PDF</button>
          <a class="bp-btn" href="${esc(mailHref(B))}" aria-label="Send to my team by email">Email</a><a class="bp-btn wa" target="_blank" rel="noopener" href="${esc("https://wa.me/?text=" + encodeURIComponent(waText(B)))}" aria-label="Share on WhatsApp">WhatsApp</a></div></section>
      <p class="bp-foot bp-xtra">Built instantly from your answers on this phone · numbers are estimates from your answers · Prequate Advisory · prequateadvisory.com</p></div>`;
    lastText = B.sum.join("\n");
    const sec = $('[data-id="blueprint"]'); if (sec && sec.classList.contains("bp-seen")) countUp($("#bp-doc"));
  }
  const p1Move = T => T[0].p.moves[0][0].charAt(0).toLowerCase() + T[0].p.moves[0][0].slice(1);
  const mailHref = B => `mailto:?subject=${encodeURIComponent(`Our AI blueprint${B.P.business ? ": " + B.P.business : ""}`)}&body=${encodeURIComponent(`Team,\n\nI built this at the Prequate AI masterclass. Let's start this week.\n\n${B.sum.join("\n")}\n\nGuardrails: never paste Aadhaar, PAN or bank numbers; a person approves anything that touches money or a customer.\n\nThe tools: ${SITE}`)}`;
  const waText = B => `My AI blueprint from the Prequate AI masterclass:\n${B.own.o[0]}. Fix first: ${B.T.map(t => t.p.t).join(", ")}.\nThis week: ${p1Move(B.T)}.\nBuild yours in 20 seconds: ${SITE}`;

  document.addEventListener("click", e => {
    const s = e.target.closest("[data-bp-set]"); if (s) { const k = s.dataset.bpSet; PROFILE.add(k, s.dataset.v); navigator.vibrate?.(8); return; }
    if (e.target.closest("[data-bp-goinst]")) { const R = window.GAVS_RT; if (R && R.go) R.go("instant"); setTimeout(() => q.focus({preventScroll: true}), 700); return; }
    const more = e.target.closest("[data-bp-more]"); if (more) { const o = more.getAttribute("aria-expanded") !== "true"; more.setAttribute("aria-expanded", String(o)); more.textContent = o ? "Less" : "Full plan"; $(".bp-doc").classList.toggle("bp-open", o); return; }
    if (e.target.closest("[data-bp-pdf]")) { document.body.classList.add("bp-print"); setTimeout(() => window.print(), 60); }
  });
  addEventListener("afterprint", () => document.body.classList.remove("bp-print"));

  /* ---------- the meter: how mapped they are; tap to jump to the blueprint ---------- */
  // lives in the bottom bar's top line, next to the screen title, so it never floats over content
  const MHTML = `<button type="button" class="bp-meter" id="bp-meter" hidden aria-label="Open your plan"><i></i><span>Plan</span><b>0%</b></button>`, tnEl = $("#tn");
  if (tnEl) { const row = document.createElement("div"); row.className = "tnr"; tnEl.before(row); row.append(tnEl); row.insertAdjacentHTML("beforeend", MHTML); }
  else document.body.insertAdjacentHTML("beforeend", MHTML);
  const meter = $("#bp-meter");
  meter.onclick = toBlue;
  let onCover = true, onBlue = false;
  const vis = new IntersectionObserver(es => es.forEach(e => { if (e.target.dataset.id === "cover") onCover = e.intersectionRatio > .35; else { onBlue = e.isIntersecting; if (e.isIntersecting && !e.target.classList.contains("bp-seen")) { e.target.classList.add("bp-seen"); countUp($("#bp-doc")); } } paintMeter(); }), {threshold: [0, .35, .6]});
  vis.observe(cover); vis.observe($('[data-id="blueprint"]'));
  function paintMeter() { const pct = mappedOf(PROFILE.get()); meter.style.setProperty("--p", pct); $("b", meter).textContent = pct + "%"; meter.hidden = onCover || onBlue; }

  function refresh(force) {
    const P = PROFILE.get(), k = JSON.stringify([P.name, P.business, P.rev, P.target, P.goals, P.heads.map(h => h.id + h.text), P.votes]);
    paintMeter(); if (!force && k === sig) return; sig = k; renderBlue();
  }
  // votes live in gavs.js; re-read after any tap and when the phone comes back
  document.addEventListener("click", e => { if (e.target.closest(".opts button, #scale button, #mand button")) setTimeout(() => refresh(), 80); });
  addEventListener("gavs:lead", () => refresh(true));
  addEventListener("storage", () => refresh());
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  refresh(true);
})();
