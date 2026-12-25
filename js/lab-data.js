/* Generated from js/blueprint.js by the landing page builder. Do not edit by hand. */
(() => {
  const REV = ["Under ₹1 crore", "₹1 to ₹10 crore", "₹10 to ₹50 crore", "Over ₹50 crore"];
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

  function cost(p, P) {
    const r = revOf(P.rev), rev = r || DEFREV, rate = rateOf(rev), k = sizeK(rev), hw = Math.round(p.h * k), hy = hw * 48, t = hy * rate, l = rev * p.leak;
    return {hy, rupees: t + l, rate, rev, assumed: !r,
      size: r ? `Sized for your ${P.rev} business` : "Sized for a typical ₹1 to ₹10 crore business (tell us yours for a sharper number)", how: `Illustrative: ${hw} hours a week (${p.h} for a small team, scaled to your size) × 48 weeks × ₹${rate.toLocaleString("en-IN")} an hour of team time = ${inr(t)}. Plus ${+(p.leak * 100).toFixed(2)}% of revenue quietly lost (${inr(rev)}${r ? "" : ", assumed"}) = ${inr(l)}. An estimate: your numbers will differ.`};
  }
  window.GAVS_LAB = {REV, AG, FN, KB, cost, inr};
})();
