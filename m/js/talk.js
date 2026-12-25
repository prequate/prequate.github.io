// owner: A
// The spoken script. Deck only: index.html loads it right after data.js. Phones never load it (budget, plan 7.6).
// It fills, on each slide in PQ.SLIDES: say (spoken lines), say_reveal (spoken at the reveal press),
// cue (presenter notes, not spoken) and hold (seconds of the stop with nobody speaking: answering, silence, a demo).
// Check it with: node scripts/check-data.mjs --time   (it times the talk at 140 words a minute and prints the chain)
//
// Writing rules used here
// - "(...)" is a stage direction, not spoken. "[...]" is a slot the owner fills; the timer counts it as 15 words.
// - {tokens} are read out as the live number (see data.js header). The notes window fills them.
// - The link word is spoken somewhere in the stop: a BUT stop says "but"; a THEREFORE stop says "so", "that is why"
//   or "which means". Not every stop opens with it: thirty stops in a row opening with "So" is a list, not a chain.
// - Picture test: every spoken line holds an object, a place, a number or a person. No jargon (check-data's list).
// - Illustrations are said as illustrations ("picture", "one customer"). Tuan Le's figures are said as his.
// - Indian number words: lakh and crore. Tuan Le's 900M+ is said as "ninety crore", 2M as "twenty lakh".
// - Undersell. The owner's line at stop 12 is the one superlative in the talk; every other line stays plain.
// - Red-team rounds (qa/A/redteam.sh): a 58-year-old rice and oil trader and his daughter, and a story editor.
(function (PQ) {
  var T = {
    // ------------------------------------------------------------ Pre-show
    'join': { hold: 0, say: [],
      cue: ['Nothing is said. Floor helpers help people scan. The QR and the address are also on the seat card.',
        'Ten minutes before the start, the desk checks that the joined count and the hall number are moving.'] },

    // ------------------------------------------------------------ ACT 1. THE LINE
    'hook-dot': { hold: 4, say: [
      '(Lights down. Let the number climb for three seconds before speaking.)',
      'Last month, orders worth this much may have walked out of the businesses in this hall.',
      'Not stolen. An enquiry nobody answered. A quote nobody chased.',
      'That number is yours. You tapped it in on your way to your seat. Orders, not profit.',
      'We are Prequate Advisory, from Bengaluru. Sixteen years.',
      'Keep your phone in your hand. A few taps at a time, then you can put it down.',
      'In ninety minutes you will see where those orders went. And before you sit back, you will send the follow-up you forgot. From your own phone.'],
      cue: ['If fewer than 50 phones have answered, the screen shows the phone count. Say instead of the third line: "I will show you this hall\'s number at the end."',
        'The notes window shows which version is on screen.'] },

    'hook-name': { hold: 6, say: [
      'But this did not begin with AI. It began with one man at a counter.',
      'Maybe your father. Maybe his. Maybe you.',
      'He knew every customer by name. Who paid late. Whose daughter was getting married. What they would order before Deepavali.',
      '(The white line goes round.) That was his line: one thread from the counter to every customer, and back home.'] },

    'hook-grew': { hold: 5, say: [
      'But then you grew. Two hundred customers. Then two thousand. More than one head can hold.',
      '(The line thins and stops.) The line got thin. Some dots went quiet, and nobody noticed.',
      'And one day Suresh, your best salesman, left.',
      '(Pause.) His diary left with him. So did his leads.'] },

    'hook-wall': { hold: 6, say: [
      'So you went looking for help. Or help came looking for you, at summits like this one. A vendor. A consultant with a proposal thicker than your ledger.',
      'Every quote was written for a company ten times your size. The big firms paid it. They built a wall round the line, and most of us stayed outside. [OWNER TO CONFIRM the wording on big firms and big consulting.]',
      'And outside the wall, every owner in this room knows the rule.',
      '(Tap two dots.) Good. Fast. Cheap. Pick two. (Tap another pair.) Always two.'] },

    'hook-line': { hold: 4, say: [
      'But the line is no longer theirs. (The orange line comes through the wall.)',
      'A food company we advised found stock that existed only on paper, and cut five hundred products nobody was buying. A thirty-year-old household brand found thirteen percent more operating profit. Sixteen years of consulting. Not AI.',
      'Yes, we are consultants too. So hear it from one: the right question now costs less than the proposal. A free app on your phone drafts the letter your clerk took an afternoon to write.',
      'And the one thing nobody can buy, you already own. Your name in the market. Your customers. Your dots.'],
      cue: ['OWNER RULING 1: only results listed on prequateadvisory.com, no client names, nothing beyond them. "Operating profit" is the site\'s "EBITDA". Never say AI produced those results.'] },

    'hook-raise': { hold: 22, say: [
      'So if the line is yours to take, let us see who is here to take it.',
      'If your business runs on WhatsApp, raise your phone and tap the orange button.',
      '(Wait for the dots to turn.) Now look around you.',
      '(Pause.) That is this hall. Every dot is a phone in this room. Not one line between them. Yet.'],
      cue: ['First photograph. If phones are down, the room simply raises phones; say the count by eye.'] },

    // ------------------------------------------------------------ ACT 2. WHAT IF
    'whatif-night': { hold: 4, say: [
      'So imagine. It is 11:07 at night. An enquiry lands on your business WhatsApp. You are asleep.',
      '(The dot fills.) Whoever opens the shop types last night\'s enquiries into one sheet. Then a free AI app drafts every reply by breakfast. Everything except today\'s rate.',
      'You put in the rate, and approve. If you trade, the rate is the reply. What you need is last night\'s orders on one loading list by six.',
      'And when your salesman is on leave, the drafts still wait for whoever opens the shop. Today we build the first step.'],
      cue: ['Tag on screen: "Build it this month". Nothing here sends by itself, and nothing quotes a rate for you. Say "approve", never "it replies for you".'] },

    'whatif-form': { hold: 4, say: [
      'But a lead, you can see. The money you never see is the kind you never asked for.',
      'Somewhere there may be a government scheme built for a business your size. Maybe there is not. We will check, honestly, later today.',
      'It sits behind a form of forty pages that nobody in your office has time for.',
      'What if that form wrote its own first draft, from your own papers? You check it. You sign it.'] },

    'whatif-monday': { hold: 6, say: [
      'But a fix on every phone is just more diaries. You need to see it whole.',
      'Monday. Nine o\'clock. One page. Five numbers that matter, and one line on what needs you this week.',
      'To be clear: none of this is running in your business this morning. Every piece can be started before lunch.',
      '(The seventh outline appears.) Six of these, we start together today. And one more that only you can do.'] },

    // ------------------------------------------------------------ ACT 3. THE COST (the owner's words, unsoftened)
    'cost-free': { hold: 12, say: [
      '(Hard stop. Three seconds of silence. Do not move.)',
      'But. This is not free.',
      '(Pause.) It will take your time. Your attention. Your energy.'],
      cue: ['No sound, no motion, no clicker for five seconds. The stillness is the surprise.',
        'Stops 10 and 11 are one beat: press on without a reset between them.'] },

    'cost-not': { hold: 11, cont: true, say: [
      'It is a significant investment from you.',
      '(One line at a time.) It is not easy. (Pause.) It is not simple. (Pause.) It is not short.'] },

    'cost-but': { hold: 10, say: [
      '(The word "But" arrives. Wait for it.)',
      'But if you go through it, and act on the actionables, it will completely transform your business.',
      'This is the single most valuable thing I can do to supercharge your business, and make you money, today.',
      'Not overnight. One fix at a time, over the next month.',
      '(The tray draws.) Look at your phone. Seven empty dots.',
      'Each time we fix something today, one fills, and the tools land on your phone. Six will fill as we go.',
      'The seventh is yours to fill. Hold that thought.'],
      cue: ['The owner\'s words. Say the second and third lines slowly and plainly, not as a pitch. Every other line in the talk undersells, so this one can stand.'] },

    // ------------------------------------------------------------ ACT 4. THE RULES
    'rules-word': { hold: 70, say: [
      'So before we fix anything, tell me what hurts.',
      'One thing in your business that irritates you. Not the big strategy. The small thing that makes you sigh every week.',
      'Stock that never matches the register. A rate that changes every morning. Tap one, or type it in three words.',
      '(Wait while the chips land.) Here is the deal. At the end, I take this hall\'s top one and ask AI to build a fix. Live, on this screen.',
      'I do not know what it will make. Neither do you. If it fails, you will see that too.'],
      cue: ['The shell is "Hey chef". Typed words show only after the desk releases them. Do not read a typed word aloud before it shows.'] },

    'rules-rings': { hold: 12, say: [
      'Some of you want software for it. Some want nothing. But every fix today climbs the same five steps.',
      'One, capture: get it off paper, into one list. Two, build: a small sheet or form. Three, automate: the sheet flags what needs a person.',
      'Four, use AI: it drafts, sorts and sums up, and you check. Five, buy: software, once the four below it work.',
      '(Tap ring one away. The rings fall.) Watch. Skip capture, and everything above it falls. Most of us want to start on step four.',
      '(Tap again. The rings return.) Software cannot fix a register nobody fills in.',
      'One page on how to talk to AI in plain words is already on your phone. Seven prompts are on the card on your seat.'] },

    // ------------------------------------------------------------ SALES
    'sales-diary': { hold: 14, say: [
      'So, sales first. Because sales is where that number walked out.',
      'Watch where your leads come from. A call at the counter. A visiting card from the trade fair. A WhatsApp from a cousin\'s friend. A form on the website.',
      'Each lead lands with whoever picked up. One salesman keeps his list in his phone. The new one keeps his in a diary, the way Suresh did. Your son or daughter keeps theirs in their head.',
      '(Dots go hollow.) Seven days pass. Nobody calls back. The lead does not complain. It just walks to the shop down the road.',
      'Now a question many owners cannot answer. How many quotes is your business waiting on today? If you trade: which regular shops have not ordered for three weeks?',
      'If your answer is "let me ask the salesman", this part is for you.'] },

    'sales-predict': { hold: 85, say: [
      '(Open.) Every owner here believes the team follows up. But let us check.',
      'Out of every ten leads your business gets, how many get a second follow-up? Not the first call. The second one.',
      'If you trade, read it as: of your last ten shops that slowed down, how many got a second call? Answer for your own business. Your name is not on it. Then guess this hall. Lock your answer.'],
      reveal: [
        '(Reveal.) This hall says {x}. You guessed {y}.',
        '(Pause.) Some of the other {10-x} were done after one call: a yes, or a clear no. But some were not. Which ones? Nobody in the business knows.',
        'That is the gap a sheet closes.'],
      cue: ['Two presses: open, then reveal. With fewer than 10 answers, ask by show of hands and the desk types the count.'] },

    'sales-sheet': { hold: 20, say: [
      'So, steps one and two: get it off paper, into one shared sheet. And you do not need to know a single formula.',
      '(The chat types.) Watch. One plain sentence. "I sell packaging. Make me a lead sheet with source, customer first name, product, value, stage and next action date. Add a total by stage."',
      '(Columns appear.) That is all I typed. The AI writes the columns and the formulas.',
      'Paste your leads in as they are, even messy. But take the phone numbers out first. A first name or a code, the product and the value are enough. If something is unclear, it asks you.',
      'Then copy the table into a Google Sheet, and put the phone numbers back there. Never in the chat.',
      'If you trade, start from Tally instead: ask your accountant for each party\'s last bill date. The quiet shops show themselves.',
      'This works in the free version of ChatGPT or Claude. The prompt lands on your phone in a few minutes.',
      'One warning. Before you build, agree the stages with your team. New. Contacted. Quote sent. Negotiating. Won. Lost. If you trade, yours may be: regular, slowing, quiet, gone.',
      'Because if one man\'s hot is another man\'s warm, your total means nothing.'],
      cue: ['Badge: "Live" or "Recorded this morning", whichever is true. Say which.'] },

    'sales-red': { hold: 16, say: [
      'So, step three. The sheet turns a lead red if nobody touches it for seven days. Pick your own number: two, if your rates move daily. (Dots turn red.)',
      'Red means money waiting. But nobody in your office has time to write to twenty red leads.',
      'So I paste the sheet back in and add one sentence: write a follow-up for every red lead. (Drafts appear.)',
      'One message each. Under sixty words. The customer\'s name and the product in the first line. It ends with one easy question they can answer in one word: "Shall I send the new rate?"',
      'No fake hurry. No discount you never gave. You read each one, you tick approve, you send.',
      'For a regular shop that went quiet, ask for a call script instead. You make that call.',
      'Remember eleven at night? Paste last night\'s new enquiries in too. Same sentence: write a first reply. Every morning, a batch of drafts, waiting for your approval.'],
      cue: ['A person always presses send. Never say it sends by itself. Do not say "Suresh leaves" here: that is saved for stop 38.'] },

    'sales-send': { hold: 175, say: [
      'So now, do it. Not tonight. Now.',
      'Think of one real customer who asked your price, then went quiet. You know the one.',
      'Your phone has three boxes. Their first name. What they asked for. How long ago. Pick English, Kannada, Telugu or Hindi.',
      'Press "Write it for me". No AI needed. Read it. Change one word so it sounds like you.',
      'Send it from your own WhatsApp, or forward it to the counter phone. Then tap "I sent it".',
      'If today is the wrong day to message a customer, tap "Send it Monday 9:00". It waits on your phone. That counts too.',
      'If your leads live in your salesman\'s phone, send the task to him instead.',
      'Four minutes. Helpers are in the aisles. Hands up if you are stuck. Go.',
      '(At two minutes.) Look at the counter. Every orange dot is a follow-up that did not exist five minutes ago.'],
      cue: ['The peak. Never cut. Walk the aisles. Never promise a reply on screen.',
        'At stop 23, ask once for a show of hands from anyone who has had a reply.'] },

    'sales-drop': { hold: 6, say: [
      '(The first tray dot fills.) One of seven. The follow-up prompt and the lead sheet just landed on your phone.',
      '{done.sales-send} follow-ups, sent or saved for Monday, from this hall, in four minutes.',
      'Now the move you will make six times today. The owner does not have to be the one who builds it.',
      'One tap sends this to your sales person, in your words, with a deadline: by Friday. He opens three steps, the ready prompt, and a Done button. When he taps Done, your phone knows.',
      'You go back with a task for your team, not a brochure.',
      '(Pause.) You just chased money in your old leads. But old leads run out. You still have to bring new people to your door.'] },

    // ------------------------------------------------------------ VOICE
    'voice-forward': { hold: 23, say: [
      'So, new people. They need a reason to come, and a broker in another town needs a reason to pass your name on.',
      'Two messages from the same rice mill. A: "Our rice goes through 12 quality checks." B: "A customer needed ten tonnes by 6 am. Here is what we did."',
      'Which one would you forward? Tap it.'],
      reveal: ['(Reveal, if B wins.) There it is. Nobody forwards a claim. People forward proof.', '(If A is close.) Close. What do your customers forward to you? A claim, or a story?'],
      cue: ['Cut order 2: after the reveal, say the reveal line only.'] },

    'voice-shape': { hold: 6, say: [
      'But proof alone is not enough. It has to arrive in something people already open.',
      'Two cases, as the strategist Tuan Le reports them. A Korean noodle brand stopped talking about noodles, and joined spicy challenges people already watched. (First figure.) Ninety crore views in twelve months, by his figures.',
      'A Japanese restaurant had about three hundred views a video. Then it copied one question people already loved: "Hey chef, can you make me something gourmet out of this?" (Second figure.) Eighteen lakh views. Then twenty lakh. Same food. Same chef.',
      'Views are not orders. But both borrowed something people already open. In your trade, every shop already opens one message: your morning rate list.',
      'Keep it. Add one line on top about one real delivery. "Our lorry reached Tumkur at five in the morning, in the rain."',
      'Remember the chef. We will need him later.'],
      cue: ['Never cut: it sets up the chef line at stop 39. No food is drawn on screen.'] },

    'voice-drop': { hold: 16, say: [
      'So tonight, type three lines about one job you did well. The problem. The deadline. How it ended. No customer\'s name unless they say yes.',
      'It comes back in four forms: a broadcast, a post, an email and a video script. If you trade, use one: the line for the top of tomorrow\'s rate list.',
      'Check every price, every name, every claim. If a customer asks, say AI helped draft it and you checked it.',
      'Two of seven. Send it to whoever sends your rate list.',
      'Old leads chased. New ones on their way. But are the ones you have paying you?'],
      cue: ['Floor helpers note any replies quietly. Hands go up only at stop 43.'] },

    // ------------------------------------------------------------ CASH
    'cash-paper': { hold: 12, say: [
      'So, the money. Here is a month many of you know.',
      '(Invoices flow.) Sales are good. The books say profit. Every bill goes out on time.',
      'Thirty days pass. Some bills turn amber. Sixty days. Some go hollow. Ninety. They pile up against the wall.',
      '(The day dots empty.) And by the twentieth, the GST payment is due, salaries are ten days away, and the account is nearly empty.',
      'Profitable on paper. Out of cash by the third week.',
      'The money is not lost. It is sitting with your customers. Often your best customers. The ones you do not want to upset.',
      'Now ask yourself: how much of it is past sixty days? In Tally, that takes two minutes. A notebook works while you are in the shop. It fails the week you are in hospital.'],
      cue: ['GSTR-3B for monthly filers falls due on the 20th of the next month [VERIFY before print]. If unsure, say "by the twentieth, the account is nearly empty".'] },

    'cash-predict': { hold: 85, say: [
      '(Open.) So let us find out. How many days do your customers really take to pay you?',
      'Not the terms printed on the bill. The real number. Your own business. Then guess this hall.'],
      reveal: [
        '(Reveal.) This hall waits {x} days. You guessed {y}.',
        '(Pause.) Makers can build credit into the price. In trading you cannot: credit is how you win the order. So if your bill says thirty, every day after that is not credit. It is your money, running his business.',
        'Picture a CC limit at about eleven percent. Every thirty days past the terms costs close to one percent of the bill. On a two percent margin, that is half the profit.'],
      cue: ['If the owner wants prizes, the closest guess here and at stop 16 wins. [OWNER TO CONFIRM]'] },

    'cash-ladder': { hold: 15, say: [
      'So what do you do? Picture one customer. A good one. Twelve years of business.',
      '(The large dot.) He owes you eight lakh. It is now seventy-five days. Hands up if you have a customer like him. (Let the hall look.)',
      'You do not want to call. If you call, you might lose him. If you wait, you might lose the eight lakh. So you do neither, and it becomes ninety days.',
      'Here is the fix. Take your debtor list from Tally. If it lives in a notebook, do not type the history. Type today\'s balance for each party and the date of its oldest unpaid bill, the forty biggest first. One evening. That is step one. Use a copy, and replace names with codes, C01, C02. Keep the key yourself. If your receipts are on account, tell it to set each payment against the oldest bills first.',
      '(The dots sort.) Ask the AI to sort it by age. Under thirty days. Thirty to sixty. Sixty to ninety. Over ninety.',
      'It ranks who to call first: the biggest amount past sixty days. For your oldest customers, it writes a short phone script, because some people need a call, not a message.',
      '(Three cards rise.) For the rest, three steps. Set them by each customer\'s normal days, not the calendar. If you keep a running account, remind on the balance, not the bill.',
      'Soft, at thirty: "Hope all is well. A small reminder that the balance of two lakh is due this week."',
      'Firm, at sixty: "The balance is now sixty days old. Could you confirm a payment date?"',
      'At ninety, no message. A visit, with the statement in hand.',
      'Polite. Clear. In your language. When he promises a date, write it in the sheet. If the money has not come by that date, the row turns red.',
      'He may grumble. He still calls you before Deepavali. And you have a far better chance at the eight lakh.'] },

    'cash-drop': { hold: 18, say: [
      'But collecting fixes last month. You also need to see next month coming.',
      'Thirteen weeks of cash on one line. Start with the cash in the bank today. Add what customers will really pay, and when.',
      'Plan with your own number, the one you tapped. Not the terms on the bill.',
      'Take away salaries, rent, GST, TDS, loan EMIs and your big supplier payments. Tell it the lowest balance you are comfortable with. If you run on a CC limit, plan against the limit left, not zero.',
      '(Drag "customers pay 30 days late".) Now watch. If your customers pay thirty days late, the line dips below zero in week six.',
      'You see it two months before it happens. Time to call the bank, hold back a purchase, or chase the next big balance. Not two days before salaries.',
      '(Two totals, one digit different.) And here is the trap. AI can add up wrong. It can drop a row. It can read 1,80,000 as 18,000.',
      'Always check the AI\'s total against your books. If they do not match, your books win. And never give any AI your bank login or an OTP. Ever.',
      '(The third tray dot fills.) Three of seven. The collections prompt and the thirteen-week sheet are on your phone. Send this one to your accountant tonight.'] },

    // ------------------------------------------------------------ HALF-TIME
    'half-sign': { hold: 50, say: [
      'So. Three of seven. Half-time. Leaving early? The pledge button is on your phone. Everyone else, we pledge together at the end.',
      'Three lines: your first name, your WhatsApp number, your business. Then one short pledge, signed with your own mark. It is on the Sign button.',
      'The seven prompts on your card are yours, pledge or not. The pledge sends the full pack to your WhatsApp, saves your own answers, and puts your business on our early list.',
      'Your number is used to send you your tools and our follow-up. Never shared, never sold. Kept for [OWNER TO CONFIRM: how many months]. Reply STOP and it is deleted [OWNER TO CONFIRM].',
      '(Point at the screen.) Every business that pledges joins the line. It has not come home yet. If you are staying, we read it together at the end.'],
      cue: ['Never cut. The line stops open: do not let anyone call it finished.',
        'OWNER RULING 3: it is the Bharat AI Pledge, signed with a pledge mark. Never name a floor-drawing tradition.'] },

    // ------------------------------------------------------------ SCHEMES
    'schemes-drawer': { hold: 12, say: [
      'That was money you earned. But there may be money set aside for businesses your size, and you never asked for it. Traders, stay with me: the last part of this is yours.',
      'Loans without collateral. Help with a new machine. For makers and service firms, a route for when a buyer pays late.',
      'Think of the last time someone at a meeting said, "There is a scheme for this." You nodded. You meant to look.',
      'Remember the forty pages? (The form unrolls.) The rules changed last year and may change again. And the one person who understood it has left.',
      'So it goes in the drawer. With all the others.',
      '[One dated fact. VERIFY before the show, or leave it out.]'] },

    'schemes-match': { hold: 85, say: [
      'So let us find yours. Four taps. Your turnover. What you do: make, trade or serve. Your state. What you need most.',
      '(Wait.) Your phone now shows schemes worth checking. A starting list to take to your CA.',
      '(Point at the largest group.) And this is what the hall needs most. [Read the label.]'],
      cue: ['Never promise that anyone qualifies. Turnover alone does not decide the MSME class; investment does too, and the phone says so.'] },

    'schemes-honest': { hold: 10, say: [
      'But I will be straight with you. Traders, hands up. (Flip the switch to "trader".)',
      'Many schemes are written for people who make things. If you are a trader, watch what happens. (Dots go hollow.)',
      'Your list is shorter. That is the truth, and your CA will tell you the same.',
      'I would rather you hear it from me today than from a bank manager in March.',
      'Here are two things every business in this room can do, maker or trader. Ask your CA one question: are we on Udyam, and would it help us?',
      'And keep one folder: two years of GST returns, bank statements and income tax returns. Many applications ask for papers like these.',
      '[If verified by 18 December: what is still worth checking for a trading business. VERIFY each item with a CA, for trading firms specifically.]'],
      cue: ['If the trader list is not verified by 18 December, drop the last line. The screen promises only "two things every business can do".',
        'Cut order 3: say the detail in one line.'] },

    'schemes-drop': { hold: 14, say: [
      'But a list is not money. Applications die on one missing paper. So the AI does three jobs.',
      'First, it shortlists. Second, it lists every document each scheme asks for.',
      '(It goes through.) Third, it writes the first draft from a one-page summary of your papers, which your CA can give you. Never paste raw bank statements. Fill in PAN, GST and account numbers yourself, on the official form.',
      '(The old rule goes hollow.) But an AI can be confidently wrong about a rule, and schemes change. So your CA checks before you file anything.',
      '(The fourth tray dot fills.) Four of seven. The list on your phone links each official site. If an AI gives you a link, check it. Send the list to your CA and ask: is any of this worth a look for us?',
      'Money in the old leads. Money with customers. Money set aside for businesses like yours. But your people still come to you for everything. Who to call when a lorry breaks down. When the salary comes.'] },

    // ------------------------------------------------------------ PEOPLE
    'people-who': { hold: 28, say: [
      'So, your people. A new joiner asks about leave. Who answers in your business? One tap.'],
      reveal: ['(Reveal.) Every one of those answers takes someone\'s time. And the answer changes with who you ask.'] },

    'people-lie': { hold: 50, say: [
      'But you expect a chatbot to make things up. So I gave this one a single rule: answer only from this page. If it is not on the page, say so.',
      '(Ask the three prepared questions.) It answers from the page. And when it is not there: "I do not know. Ask the office."',
      'Now you. Somebody, give me a question. Try to make it lie.',
      '(If it holds.) "I do not know. Ask the office." That is the answer you want from a new joiner too.',
      '(If it ever answers off the page.) And that is why, for the first month, someone reads what it answered.'],
      cue: ['Sample page: Kaveri Millet Foods (fictional). Badge "Live" or "Recorded this morning", whichever is true. First stop to cut.'] },

    'people-drop': { hold: 8, say: [
      'So write the ten answers once. Leave. Holidays. Working hours. Who to call when a lorry breaks down. One page. Advances stay with you.',
      'Even if nobody ever types into a bot, your accounts person can read the page aloud, the same way every time, instead of you.',
      'The assistant is only as good as that page. For the first month, read what it answered. Once a month, add the questions it could not answer.',
      '(The salaries dot stops at the red line.) And one rule. Never upload salaries or personal records to a public AI tool.',
      '(The fifth tray dot fills.) Five of seven. Send this one to your office manager.',
      'Five tools are on your phone now. But you still cannot see them all at once.'] },

    // ------------------------------------------------------------ MONDAY
    'monday-late': { hold: 8, say: [
      'So where is it all? Today, the monthly report takes a week to build from five sheets.',
      'Sales from one. Collections from another. Stock from a third. Someone spends the first week of every month copying numbers from one sheet to another.',
      'By the time it reaches your desk, it is the fifteenth. You are using last month\'s numbers to make this month\'s decisions.',
      'Or there is no report at all, and the month lives in one head. Whose?',
      'Either way, it is quoting today\'s price from last month\'s rate list.'] },

    'monday-five': { hold: 75, say: [
      'So pick five numbers you want every Monday morning. Only five. Tap them.',
      '(Wait.) This is what the hall picked. Some come from tools you already saw: the lead sheet, the debtor list, the thirteen weeks. The rest, your accountant already keeps.',
      'Someone exports three files on Monday morning and pastes them in. Ten minutes, not a week.',
      '(The note types.) The AI marks what has crossed its limit and drafts three lines on what needs you.',
      'Look at the second line: three leads from the trade-fair cards have gone quiet.',
      'Monday, nine o\'clock. One page. Build this one last. It can only show what the tools under it capture. And if you buy software one day, these small tools are your brief for it.'],
      cue: ['The note\'s second line is fixed to "Leads gone quiet", whatever the hall picks.'] },

    'monday-holds': { hold: 22, say: [
      'But the real test is not today. It is eight weeks from now, the day your next Suresh leaves. (The ring slides away.)',
      '(Hold.) If the sheet was filled for eight weeks, nothing falls. The leads are in the sheet. The reminders go by date. The week you are in hospital, the Monday page still lands.',
      'You know every customer by name. Now the business does too. This time, his leads stay. And you spend Monday on the one call only you can make: the twelve-year customer.',
      '(The tray.) Six of seven. But the seventh is not a tool. It is a promise. Only your name goes on it.'] },

    // ------------------------------------------------------------ YOURS
    'build-word': { hold: 8, say: [
      'So before you promise anything, build the thing you would keep.',
      'Less than an hour ago, you told me what irritates you most. (The word grows.) This won. [Read it aloud, with its count.]',
      'Remember the chef? Someone hands him odd ingredients and asks: can you make me something gourmet out of this?',
      '(Turn to the screen.) So. Hey AI. Can you make me something useful out of this?'],
      cue: ['If stop 22 was skipped, say first: "A chef was handed odd ingredients and asked: can you make me something gourmet out of this?"'] },

    'build-live': { hold: 70, say: [
      '(Typing.) I describe it the way you described it to me. Who uses it. What they type in. What I want to see at the end of the week. Nothing technical.',
      '(When it lands.) First version. Not perfect. About ninety seconds.',
      'Now one change. (Ask for one change.) So, watch it change.',
      '(Only if it stalls past ninety seconds.) It is slow today. That happens on Monday too. Here is one I built last week for a similar word. Same sentence, same steps.',
      '(If the word is about stock.) The AI cannot count bags. Who counts, how often, and what do they write down? That goes in first.',
      '(If a typed word won.) This one I have never seen. So you are watching me as cold as you will be on Monday.'],
      cue: ['Say the badge aloud: "Live", or "This one was recorded on 22 December, on this laptop, from this prompt."',
        'L opens the live AI window. Esc or the next clicker press returns to the deck. If a typed word won, go live or play the nearest chip\'s twin and say which.',
        'Cut order 6: play the recorded twin at double speed.'] },

    'build-turn': { hold: 180, say: [
      'So now, you. Your own irritation, in your own words. Four minutes.',
      'Look at your phone. Your word is already in the first line of the prompt. Press "Open in my AI".',
      'No AI app? Sit with someone who has one, or hand your phone to whoever in your family or team will build it. It is also the last prompt on your card.',
      'When you have started, tap "I started mine". Hands up if you are stuck. Go.',
      '(At two minutes.) Look at the counter. Those are builds started that did not exist this morning.'],
      cue: ['Never cut. Walk the aisles. No typed text reaches the screen.'] },

    'build-three': { hold: 6, say: [
      'Remember the rule behind the wall? Good, fast, cheap. Pick two.',
      '(The third dot fills.) So: fast, cheap, and good enough to use on Monday. Started in four minutes, on a phone you already own.',
      'Making it great is the part I warned you about. Use it for one real week. Change one thing. Then one more.',
      'That is the part that is not free and not short. And it is yours. A person still checks it. That person is you.'] },

    // ------------------------------------------------------------ ONE LINE
    'close-number': { hold: 18, say: [
      'One tool fixes one irritation. So, look at the whole hall. Your own estimates, capped, not audited. (The number, full screen.) This is the number. I did not bring it. You tapped it in.',
      'It is the orders this hall believes it may have missed last month. Orders, not profit. At a thin margin the profit in it is far smaller. The customers are real.',
      '(The orange number rises.) And this is what you already did about it, sitting in your chairs.',
      '{done.sales-send} follow-ups, sent or saved for Monday. {done.build-turn} tools started.',
      'Some of those are on a customer\'s phone right now. Some will get a reply before you reach your car. The rest go on Monday at nine.'],
      cue: ['If phones failed: ask the three questions by hand, one band at a time. The desk reads the printed lookup card and types the figure with the freeze switch. The label reads "By show of hands. Not audited."'] },

    'close-open': { hold: 6, say: [
      'But a prompt on your phone sends nothing by itself. On Monday, someone has to open it. (The wall opens. The hall\'s dots are inside.)',
      '[OWNER TO CONFIRM: On Monday at nine, we ask you one question on WhatsApp: did you send it?] That nudge is what the network is for. Be a part of Prequate\'s network. You get every tool and prompt from today, and our notes on what is working for businesses like yours.',
      'What do we get? We are building tools for businesses like yours. Some will be paid. The pledge means you see them first, with the price, and you can say no.',
      '[OWNER TO CONFIRM: one concrete example of what the network gives a business like this, and the price range of what will be paid.]',
      'The seven prompts on your card stay yours either way. The pledge sends you the rest: the full pack, and the early list.',
      'No fee to join. Leave any time with one message.'] },

    'close-sign': { hold: 95, say: [
      'So, the pledge. Three lines. Your first name. Your WhatsApp number. Your business.',
      'Then one sentence. Read it with me. "I pledge to put AI to work in my business within seven days, teach one person in my team, and help build a stronger Bharat."',
      'Seven days is not a slogan. It is one prompt from your card, sent to one person, by next week.',
      'Now sign it. Not with a pen. Place your dots. Touch five or more, and one line finds its way round them, without lifting. It cannot go wrong.',
      'Then one green button sends us the word PACK, so your tools reach your WhatsApp.'],
      cue: ['Read the pledge once, slowly, while people fill the form. Watch the count. Helpers collect paper strips from anyone without a phone, and point to "Draw it for me" for anyone who would rather not draw.',
        'OWNER RULING 3: never name a floor-drawing tradition. The mark is a pledge mark.'] },

    'close-line': { hold: 50, say: [
      '(Let the line finish in silence. Ten seconds at least.)',
      '{signed} pledges. One line. Bharat\'s line. (Pause.) It came home.',
      '(Pause.) Take a picture.'],
      cue: ['Before this stop the desk keys in the paper count. If pledged is under half of joined, the desk presses the hide-loose-dots switch.',
        'The second photograph. Do not speak over the line.'] },

    'close-above': { hold: 8, say: [
      '(The camera lifts.) So look. One man at a counter held this line in his head. Suresh walked out with part of it.',
      'Today you put it in a sheet your team opens every Monday. Your children will not have to hold it in their heads. It never lifted.'] },

    'close-last': { hold: 6, say: [
      'So, before you put your phone down: send one task to one person in your team.',
      'If you sent PACK, you will hear from us on Monday at nine. [OWNER TO CONFIRM the follow-up and the funding masterclass line.]',
      'The dots were always yours. Now draw the line.',
      '(Stop. Say nothing more. Thank the hall after a breath.)'],
      cue: ['The Library and the pledge card are on the phone; do not ask for them aloud. One ask only.'] },

    // ------------------------------------------------------------ Free scroll only
    'sources': { hold: 0, say: [] }
  };

  (PQ.SLIDES || []).forEach(function (s) {
    var t = T[s.id];
    if (!t) return;
    s.say = t.say;
    s.say_reveal = t.reveal || [];
    s.cue = t.cue || [];
    s.hold = t.hold || 0;
  });
  PQ.TALK = T;

  // Recorded twins (plan 4.4, 7.6). kit.js plays PQ.TWINS[slideId] = [{ chip, src, label }].
  // A label is never written before the recording exists, so this list starts empty.
  // After recording, add one line per file, e.g.
  //   { chip: 'Stock mismatch', src: '/twins/40-stock-mismatch.mp4', label: 'Recorded on 22 December' }
  // The file list and naming are in site/twins/README.md.
  PQ.TWINS = PQ.TWINS || {};
  ['sales-sheet', 'sales-red', 'people-lie', 'build-live'].forEach(function (id) { PQ.TWINS[id] = PQ.TWINS[id] || []; });
})(window.PQ = window.PQ || {});
