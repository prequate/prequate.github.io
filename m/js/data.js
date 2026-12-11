// owner: A
// THE content contract (plan 7.2), typed from plan section 3. Everyone else reads it. Ids never change after 3 December.
// Check it with: node scripts/check-data.mjs   (add --time for the timing table and the BUT/THEREFORE chain)
//
// The spoken script is NOT in this file. It lives in site/js/talk.js, which only the deck loads, right after this file.
// talk.js fills each slide's say, say_reveal, cue and hold. Phones never download it (the 25 KB phone share, plan 7.6).
//
// Conventions
// - An option is referred to by its position, starting at 0.
// - `words` is the stage headline: 10 words at most, one <em> phrase at most (the serif italic). This file is ours,
//   so `words`, `lines` and `small` may hold <em>. Nothing typed by an attendee ever goes through innerHTML (7.3).
// - {tokens} in words, lines and small are filled by the stage from counters and results:
//   {joined} {signed} {leak} {shared} {done.sales-send} {done.build-turn} (counters, 5.3)
//   {x} the hall's middle answer, {y} the hall's guess, {top} the hall's top word, {twin} the stop 40 label.
//   In free scroll they come from PQ.RESULTS; if that is null the slide shows its question only (4.1).
// - `phone` is what the companion shows on this stop. '' means quiet: the stop's words and the tray.
// - `when` is the what-if honesty tag (stops 7 to 9). `tag` is 'Illustration' where 3.1 says, else ''.
// - `twin`: 'morning' = a recorded twin made that morning exists for this live demo (17, 18, 34); 'chip' = twelve
//   twins, one per chip (40). The badge ('Live' / 'Recorded this morning' / 'Recorded on 22 December') is set at show
//   time, never written before the recording exists (4.4).
// - `then`: a second transition inside the same stop (stop 12: weave, then sweep to the page). `theme` is the surface
//   the stop settles on.
// - `edge`: where the thread line enters and leaves, as [x, y] fractions of the slide. One stop's `out` meets the
//   next stop's `in` on the opposite edge. Stop 47 draws a prepared path through these 48 points.
// - `loop`: data for the shared `loop` scene (2.10): {state: loose|stopped|looped, count, label, steps, ink}.
//   steps use fill, hollow, half, move, loop, retract, count. ink is 'flour' (the human line) or 'line' (the new line).
//
// Attention mechanisms (brief, plan 1.5), where each is used:
//   ME join,1,13,16,19,25,30,37,41,43  UNX 10,16,19,25  FAM all  LOVE drops,45,46  TRI 4,42  BUL 22,45
//   AUTH 1,5,31,40  GAP 1,16,25,drops,38  TRANS 2,3,7,8,15,24,29  COUP 6,19,30,37,41,45  MEC 18,27,38,48
//   GUN the ledger (PQ.LEDGER)  B/T every link  ARC 2,3,20,27,32  CUR 20,32,48  HAE 1,16,19,25,43,46
//   SSFFS every job  HRR 15 to 38, 48

window.PQ = window.PQ || {};

PQ.META = {
  session: 'gavs26-ai',                       // overridden by ?s=
  title: 'AI for Your Business',
  event: 'GAVS 2026',
  date: '26 December 2026',                   // [OWNER TO CONFIRM 26 or 27 December]
  base: 'https://ai.builtatprequate.com',  // the printed address (live, 2 Dec 2026)
  sb: { url: 'https://lfdkqrnmvjxulmnsqgya.supabase.co', key: '<publishable key>' },   // [OWNER TO CONFIRM project]
  wa: '<Prequate WhatsApp Business number>',  // [OWNER TO CONFIRM]
  word: 'pledge mark',                        // the on-screen word for the drawn signature (OWNER RULING 3, 2 Dec: never lattice, rangoli or muggu)
  pledge: 'The Bharat AI Pledge',
  pledgeText: 'I pledge to put AI to work in my business within 7 days, teach one person in my team, and help build a stronger Bharat.',
  consentVersion: 'v1',
  latticeSeed: 26,
  thinLeak: 50,                               // fewer answers than this by stop 1: show phones, not rupees
  knJoin: ''                                  // one Kannada line on the join card and sign form [OWNER TO CONFIRM wording and a native check]
};

PQ.ACTS = [                                   // in order; from/to are minutes for the notes clock
  { id: 'join',    word: 'PREQUATE', title: 'Pre-show',  from: 0,  to: 0,   surface: 'floor' },
  { id: 'hook',    word: 'PREQUATE', title: 'The line',  from: 0,  to: 4.5, surface: 'floor' },
  { id: 'whatif',  word: 'PREQUATE', title: 'What if',   from: 4.5, to: 7,  surface: 'floor' },
  { id: 'cost',    word: 'PREQUATE', title: 'The cost',  from: 7,  to: 9.5, surface: 'floor to page' },
  { id: 'rules',   word: 'PREQUATE', title: 'The rules', from: 9.5, to: 13, surface: 'page' },
  { id: 'sales',   word: 'SALES',    title: 'Sales',     from: 13, to: 27,  surface: 'floor, page' },
  { id: 'voice',   word: 'VOICE',    title: 'Voice',     from: 27, to: 31,  surface: 'page' },
  { id: 'cash',    word: 'CASH',     title: 'Cash',      from: 31, to: 42,  surface: 'floor, page' },
  { id: 'half',    word: 'PREQUATE', title: 'Half-time', from: 42, to: 44,  surface: 'floor' },
  { id: 'schemes', word: 'SCHEMES',  title: 'Schemes',   from: 44, to: 54,  surface: 'page' },
  { id: 'people',  word: 'PEOPLE',   title: 'People',    from: 54, to: 58,  surface: 'floor, page' },
  { id: 'monday',  word: 'MONDAY',   title: 'Monday',    from: 58, to: 63,  surface: 'floor, page' },
  { id: 'build',   word: 'YOURS',    title: 'Yours',     from: 63, to: 72,  surface: 'floor' },
  { id: 'close',   word: 'PREQUATE', title: 'One line',  from: 72, to: 80,  surface: 'floor' },
  { id: 'sources', word: 'PREQUATE', title: 'Sources',   from: 80, to: 80,  surface: 'page' }
];

// Cut order if the clock runs late (section 3). First to cut first. Never cut: 10 to 12, 19, 22, 28, 41, 43 to 48.
PQ.CUTS = [
  { id: 'people-lie',     how: 'Cut the stop.' },
  { id: 'voice-forward',  how: 'After the reveal, one sentence instead of the talk.' },
  { id: 'schemes-honest', how: 'Say the detail in one line.' },
  { id: 'whatif-monday',  how: 'Cut the stop. At stop 8 say: "Monday, nine o\'clock. Six of these, and one more that only you can do."' },
  { id: 'monday-late',    how: 'Cut the stop.' },
  { id: 'build-live',     how: 'Play the recorded twin at double speed.' }
];

PQ.TRADES = ['Trading', 'Manufacturing', 'Retail', 'Services', 'Textiles and jewellery', 'Food',
  'Real estate and construction', 'Other'];   // gavs_devices.trade 0 to 7

// The five steps (stop 14). Each ring is tappable on the phone for one line.
PQ.LADDER = [
  { id: 'capture',  label: 'Capture',  picture: 'dots only',         line: 'Write it down. One sheet, one list, one place.' },
  { id: 'build',    label: 'Build',    picture: 'the first loop',    line: 'Make the sheet or form that holds it.' },
  { id: 'automate', label: 'Automate', picture: 'the loop repeats',  line: 'Let the sheet flag what needs a person.' },
  { id: 'ai',       label: 'Use AI',   picture: 'the line crosses',  line: 'Ask AI to draft, sort and summarise. You check.' },
  { id: 'buy',      label: 'Buy',      picture: 'the full line',     line: 'Buy software only once the steps below work.' }
];

PQ.SLIDES = [
  // ---------------------------------------------------------------- Pre-show
  { id: 'join', n: 0, act: 'join', theme: 'floor', fx: 'cut', job: 'Stop',
    scene: 'hallFloor', state: 'join',
    words: 'Scan. <em>Place your dot.</em>', lines: [], small: 'One phone per business is fine.',
    edge: { in: [0, 0.58], out: [1, 0.62] }, tag: '',
    free: 'Open this page on your phone to take part.',
    phone: 'Join: pick your trade (8 chips), three taps for the hall\'s number, then "Your dot is on the floor. Dot {dot}." Drop 0 lands.',
    min: 0, link: 'OPEN', sp: ['S1', 'S3'], mech: ['ME', 'GAP', 'COUP'],
    moment: 'leak', drop: 'd0', live: ['joined', 'leak'], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- ACT 1. THE LINE (0:00 to 4:30)
  { id: 'hook-dot', n: 1, act: 'hook', theme: 'floor', fx: 'cut', job: 'Stop',
    scene: 'hallFloor', state: 'one',
    words: 'One customer.', lines: [],
    small: 'Orders this hall may have missed last month. Your own estimates. Each answer is capped. Not audited.',
    thin: '{joined} phones in this hall.',
    edge: { in: [0, 0.62], out: [1, 0.65] }, tag: '',
    free: 'One dot is one customer. This hall tapped in its own number.',
    phone: 'Watch the big screen.',
    min: 0.75, link: 'OPEN', sp: ['S1', 'S11'], mech: ['GAP', 'HAE', 'AUTH', 'ME'],
    moment: null, drop: null, live: ['leak', 'joined'], never_cut: false, stage_only: false, free_only: false },

  { id: 'hook-name', n: 2, act: 'hook', theme: 'floor', fx: 'thread', job: 'Feel',
    scene: 'loop', state: 'grid40',
    loop: { state: 'looped', count: 40, label: '', steps: ['loop'], ink: 'flour' },
    words: 'He knew every customer <em>by name.</em>', lines: [], small: '',
    edge: { in: [0, 0.65], out: [1, 0.34] }, tag: '',
    free: 'It began with one man at a counter who knew every customer.',
    phone: '',
    min: 0.75, link: 'BUT', sp: ['S14'], mech: ['TRANS', 'ARC', 'MEC', 'FAM'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'hook-grew', n: 3, act: 'hook', theme: 'floor', fx: 'thread', job: 'Feel',
    scene: 'hookGrew', state: null,
    words: 'Then you grew.', lines: [], small: '',
    edge: { in: [0, 0.34], out: [1, 0.31] }, tag: '',
    free: 'The business grew past one head. When the best salesman left, his leads left too.',
    phone: '',
    min: 0.5, link: 'BUT', sp: ['S2'], mech: ['TRANS', 'ARC', 'GUN'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'hook-wall', n: 4, act: 'hook', theme: 'floor', fx: 'thread', job: 'Feel',
    scene: 'hookWall', state: 'wall',
    words: 'Good. Fast. Cheap. <em>Pick two.</em>', lines: [], small: '',
    edge: { in: [0, 0.31], out: [1, 0.59] }, tag: '',
    free: 'Big firms paid programmers and consultants. Everyone else lived with good, fast, cheap: pick two.',
    phone: '',
    min: 0.75, link: 'THEREFORE', sp: ['S5', 'S6'], mech: ['TRI', 'HAE', 'GUN'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'hook-line', n: 5, act: 'hook', theme: 'floor', fx: 'thread', job: 'Feel',
    scene: 'hookWall', state: 'through',
    words: 'Same dots. <em>A better line.</em>', lines: [],
    small: 'Prequate Advisory. 16 years. 2,000+ engagements, 800+ organisations.',   // OWNER RULING 1 (prequateadvisory.com, 2 Dec 2026)
    edge: { in: [0, 0.59], out: [1, 0.63] }, tag: '',
    free: 'AI is intelligence on tap. What nobody can copy is your name in the market and your customers.',
    phone: '',
    min: 1, link: 'BUT', sp: ['S3'], mech: ['MEC', 'AUTH', 'GAP'],
    moment: null, drop: null, live: ['joined'], never_cut: false, stage_only: false, free_only: false },

  { id: 'hook-raise', n: 6, act: 'hook', theme: 'floor', fx: 'cut', job: 'Act',
    scene: 'hallFloor', state: 'raise',
    words: '{joined} phones. One room. <em>Not one line. Yet.</em>', lines: [], small: '',
    edge: { in: [0, 0.63], out: [1, 0.64] }, tag: '',
    free: 'Every dot was one phone in the hall.',
    phone: 'The whole screen turns orange with one button: "I am here". After it: "You are dot {dot}."',
    min: 0.75, link: 'THEREFORE', sp: ['S12'], mech: ['COUP', 'ME', 'LOVE'],
    moment: 'raise', drop: null, live: ['joined'], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- ACT 2. WHAT IF (4:30 to 7:00)
  { id: 'whatif-night', n: 7, act: 'whatif', theme: 'floor', fx: 'morph', job: 'Feel',
    scene: 'loop', state: 'night',
    loop: { state: 'loose', count: 12, label: '11:07 pm', steps: ['move', 'loop', 'fill'], ink: 'line' },
    words: 'What if every enquiry got a reply <em>by breakfast?</em>', lines: [], small: '',
    edge: { in: [0, 0.64], out: [1, 0.26] }, tag: '', when: 'Build it this month',
    free: 'An enquiry at 11:07 pm. The reply is drafted before you wake. You approve it.',
    phone: '',
    min: 0.75, link: 'THEREFORE', sp: ['S13'], mech: ['TRANS', 'MEC'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'whatif-form', n: 8, act: 'whatif', theme: 'floor', fx: 'morph', job: 'Feel',
    scene: 'loop', state: 'form',
    loop: { state: 'loose', count: 40, label: 'Checked by me', steps: ['move', 'fill', 'count'], ink: 'line' },
    words: 'What if the forty pages <em>filled themselves?</em>', lines: [], small: '',
    edge: { in: [0, 0.26], out: [1, 0.40] }, tag: '', when: 'Start it today',
    free: 'A scheme form of forty pages, drafted from your own papers, for you to check.',
    phone: '',
    min: 0.75, link: 'BUT', sp: ['S15'], mech: ['TRANS'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'whatif-monday', n: 9, act: 'whatif', theme: 'floor', fx: 'morph', job: 'Stay',
    scene: 'loop', state: 'monday',
    loop: { state: 'stopped', count: 7, label: 'Monday, 9:00', steps: ['hollow', 'move', 'fill', 'half'], ink: 'line' },
    words: 'Monday, 9:00. <em>One page.</em>', lines: [], small: 'Six of these. Buildable. Starting today.',
    edge: { in: [0, 0.40], out: [1, 0.56] }, tag: '', when: 'Start it today',
    free: 'Every Monday at 9:00, one page: five numbers and what needs you.',
    phone: '',
    min: 1, link: 'BUT', sp: ['S9'], mech: ['GUN', 'GAP'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- ACT 3. THE COST (7:00 to 9:30)
  { id: 'cost-free', n: 10, act: 'cost', theme: 'floor', fx: 'still', job: 'Stay',
    scene: 'none', state: null,
    words: 'This is not free.', lines: [], small: '',
    edge: { in: [0, 0.56], out: [1, 0.69] }, tag: '',
    free: 'It will take your time, your attention and your energy.',
    phone: 'This is not free. (No buttons.)',
    min: 0.5, link: 'BUT', sp: [], mech: ['UNX', 'HAE'],
    moment: null, drop: null, live: [], never_cut: true, stage_only: false, free_only: false },

  { id: 'cost-not', n: 11, act: 'cost', theme: 'floor', fx: 'retract', job: 'Feel',
    scene: 'loop', state: 'hall',
    loop: { state: 'stopped', count: '{joined}', label: '', steps: ['retract', 'hollow'], ink: 'line' },
    words: 'Not easy. Not simple. Not short.', lines: [], small: '',
    edge: { in: [0, 0.69], out: [1, 0.57] }, tag: '',
    free: 'It is a significant investment from you.',
    phone: '',
    min: 0.75, link: 'BUT', sp: [], mech: ['ARC', 'HAE'],
    moment: null, drop: null, live: ['joined'], never_cut: true, stage_only: false, free_only: false },

  { id: 'cost-but', n: 12, act: 'cost', theme: 'page', fx: 'weave', then: 'sweep', job: 'Feel',
    scene: 'costBut', state: null,
    words: '<em>But</em> it will transform your business.', lines: [], small: '',
    edge: { in: [0, 0.57], out: [1, 0.25] }, tag: '',
    free: 'If you act on it, it will transform your business.',
    phone: 'The tray of seven empty dots appears for good. A small Sign button appears beside it and stays.',
    min: 1.25, link: 'BUT', sp: ['S4'], mech: ['B/T', 'GUN', 'ARC'],
    moment: null, drop: null, live: [], never_cut: true, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- ACT 4. THE RULES (9:30 to 13:00)
  { id: 'rules-word', n: 13, act: 'rules', theme: 'page', fx: 'thread', job: 'Stay',
    scene: 'wordDots', state: 'live',
    words: 'One thing that irritates you. <em>In your words.</em>', lines: [], small: '',
    edge: { in: [0, 0.25], out: [1, 0.46] }, tag: '',
    free: 'Pick the one thing in your business that irritates you most.',
    phone: 'Twelve chips, two columns, one tap. Under them a 24-character text box. The phone keeps the person\'s own word.',
    min: 2, link: 'THEREFORE', sp: ['S7'], mech: ['GAP', 'COUP', 'ME'],
    moment: 'rules-word', drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'rules-rings', n: 14, act: 'rules', theme: 'page', fx: 'thread', job: 'Stay',
    scene: 'rings', state: null,
    words: 'Five steps. <em>Most start on step four.</em>', lines: [], small: '',
    edge: { in: [0, 0.46], out: [1, 0.55] }, tag: '',
    free: 'Capture, build, automate, use AI, buy. Skip one and the one above it fails.',
    phone: 'The five rings, each tappable for one line (PQ.LADDER). Drop 0 pulses once.',
    min: 1.5, link: 'BUT', sp: ['S8'], mech: ['GUN', 'ARC'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- SALES (13:00 to 27:00)
  { id: 'sales-diary', n: 15, act: 'sales', theme: 'floor', fx: 'sweep', job: 'Feel',
    scene: 'salesLine', state: 'diary',
    words: 'How many quotes are <em>waiting today?</em>', lines: [], small: '',
    edge: { in: [0, 0.55], out: [1, 0.74] }, tag: '',
    free: 'Leads arrive by call, card, WhatsApp and website. Each salesman keeps his own list.',
    phone: '',
    min: 2, link: 'THEREFORE', sp: ['S2'], mech: ['TRANS', 'HRR'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'sales-predict', n: 16, act: 'sales', theme: 'floor', fx: 'cut', job: 'Stay',
    scene: 'bars', state: 'histogram',
    words: 'Of 10 leads, how many get a <em>second</em> follow-up?', lines: [], small: '',
    reveal: 'This hall: {x} of 10.',
    edge: { in: [0, 0.74], out: [1, 0.45] }, tag: '',
    free: 'Of every ten leads your business gets, how many get a second follow-up?',
    phone: 'Eleven number buttons, 0 to 10, for my business. Then the same for the hall\'s middle answer. Then "Locked."',
    min: 2.5, link: 'BUT', sp: [], mech: ['GAP', 'HAE', 'ME'],
    moment: 'sales-predict', drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'sales-sheet', n: 17, act: 'sales', theme: 'page', fx: 'sweep', job: 'Finish',
    scene: 'salesLine', state: 'sheet',
    words: 'One shared sheet. <em>Step one.</em>', lines: [], small: '',
    chat: 'I sell packaging. Make me a lead sheet with source, customer first name, product, value, stage and next action date. Add a total by stage.',
    edge: { in: [0, 0.45], out: [1, 0.30] }, tag: '', twin: 'morning',
    free: 'Describe the sheet in plain words. The AI writes the formulas.',
    phone: 'The lead-sheet prompt is listed as "coming in this drop".',
    min: 2, link: 'THEREFORE', sp: ['P8'], mech: ['COUP', 'ARC'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'sales-red', n: 18, act: 'sales', theme: 'page', fx: 'weave', job: 'Feel',
    scene: 'salesLine', state: 'red',
    words: 'Red means <em>money waiting.</em>', lines: [], small: 'Drafted for you. You approve.',
    chat: 'Write a follow-up for every red lead.',
    edge: { in: [0, 0.30], out: [1, 0.46] }, tag: '', twin: 'morning',
    free: 'A lead nobody touched for seven days turns red. AI drafts the follow-up. You approve it.',
    phone: '',
    min: 2, link: 'THEREFORE', sp: ['P2', 'P13', 'P8'], mech: ['GUN', 'MEC'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'sales-send', n: 19, act: 'sales', theme: 'page', fx: 'cut', job: 'Act',
    scene: 'salesLine', state: 'send',
    words: 'One quiet lead. <em>Send it now.</em>', lines: ['Follow-ups sent or ready: {done.sales-send}'], small: '',
    edge: { in: [0, 0.46], out: [1, 0.59] }, tag: '',
    free: 'Think of one customer who never heard back. Send them a message now.',
    phone: 'Three boxes (who, what, how long ago), a language, "Write it for me" and "Make it better with AI", then "I sent it" and "Send it Monday 9:00", then the delegate card.',
    min: 4, link: 'THEREFORE', sp: ['S10'], mech: ['COUP', 'HAE', 'UNX', 'HRR'],
    moment: 'sales-send', drop: null, live: ['done.sales-send'], never_cut: true, stage_only: false, free_only: false },

  { id: 'sales-drop', n: 20, act: 'sales', theme: 'page', fx: 'thread', job: 'Send',
    scene: 'salesLine', state: 'drop',
    words: 'Do not do it yourself. <em>Send it on.</em>', lines: ['Send it to the person who should.'],
    small: 'Sales: {done.sales-send} follow-ups sent or ready.',
    edge: { in: [0, 0.59], out: [1, 0.74] }, tag: '',
    free: 'The follow-up prompt and the lead sheet are free in the Library.',
    phone: 'Drop 1 lands: "Chase a quiet lead" and "One sheet for every lead", each with Open, Copy, Send to my team. The sales delegate card, deadline "by Friday".',
    min: 1.5, link: 'BUT', sp: ['S4'], mech: ['CUR', 'HRR', 'GAP'],
    moment: null, drop: 'd1', live: ['done.sales-send'], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- VOICE (27:00 to 31:00)
  { id: 'voice-forward', n: 21, act: 'voice', theme: 'page', fx: 'sweep', job: 'Stay',
    scene: 'bars', state: 'two',
    words: 'Which one would you <em>forward?</em>',
    lines: ['Our rice goes through 12 quality checks.', 'A customer needed 10 tonnes by 6 am.'], small: '',
    edge: { in: [0, 0.74], out: [1, 0.36] }, tag: '',
    free: 'Two messages from the same shop. Which one would you forward?',
    phone: 'Two large buttons, A and B, with the two messages. No swipe.',
    min: 1, link: 'THEREFORE', sp: [], mech: ['GAP', 'COUP'],
    moment: 'voice-forward', drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'voice-shape', n: 22, act: 'voice', theme: 'page', fx: 'thread', job: 'Feel',
    scene: 'loop', state: 'crowd',
    loop: { state: 'loose', count: 120, label: 'As reported by Tuan Le', steps: ['move'], ink: 'line' },
    words: 'They stopped talking <em>about noodles.</em>',
    lines: ['90 crore+ views in 12 months.', 'Chef videos: 300 views to 20 lakh.'], small: 'As reported by Tuan Le.',
    src: ['buldak', 'chef'],
    edge: { in: [0, 0.36], out: [1, 0.36] }, tag: '',
    free: 'Borrow a shape people already forward. Change one thing.',
    phone: 'Two short source cards.',
    min: 2, link: 'BUT', sp: [], mech: ['BUL', 'HAE', 'GUN'],
    moment: null, drop: null, live: [], never_cut: true, stage_only: false, free_only: false },

  { id: 'voice-drop', n: 23, act: 'voice', theme: 'page', fx: 'thread', job: 'Send',
    scene: 'loop', state: 'petals',
    loop: { state: 'looped', count: 5, label: 'One story', steps: ['loop', 'hollow', 'fill'], ink: 'line' },
    words: 'One story. <em>Four forms.</em>', lines: [], small: 'Check every price, name and claim.',
    edge: { in: [0, 0.36], out: [1, 0.43] }, tag: '',
    free: 'Three lines about one job done well come back as four ready pieces.',
    phone: 'Drop 2 lands: "One story, four forms". Delegate card for the person who posts.',
    min: 1, link: 'THEREFORE', sp: ['S4'], mech: ['CUR', 'HRR', 'GAP'],
    moment: null, drop: 'd2', live: [], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- CASH (31:00 to 42:00)
  { id: 'cash-paper', n: 24, act: 'cash', theme: 'floor', fx: 'sweep', job: 'Feel',
    scene: 'lane', state: 'flow',
    words: 'Profit on paper. <em>No cash by the 20th.</em>', lines: [], small: '',
    edge: { in: [0, 0.43], out: [1, 0.67] }, tag: '',
    free: 'The money is not lost. It is sitting with your customers.',
    phone: '',
    min: 2, link: 'THEREFORE', sp: [], mech: ['TRANS', 'HRR', 'FAM'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'cash-predict', n: 25, act: 'cash', theme: 'floor', fx: 'cut', job: 'Stay',
    scene: 'bars', state: 'histogram',
    words: 'How many days do your customers <em>really</em> take to pay?', lines: [], small: '',
    reveal: 'This hall waits {x} days.',
    edge: { in: [0, 0.67], out: [1, 0.67] }, tag: '',
    free: 'How many days do your customers really take to pay you?',
    phone: 'The number large, with big minus and plus buttons (steps of 5, 0 to 180) and five quick picks: 15, 30, 45, 60, 90. Then the same for the guess.',
    min: 2.5, link: 'THEREFORE', sp: [], mech: ['GAP', 'HAE', 'ME'],
    moment: 'cash-predict', drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'cash-ladder', n: 26, act: 'cash', theme: 'page', fx: 'sweep', job: 'Finish',
    scene: 'lane', state: 'sorted',
    words: 'Sort by age. <em>Remind by age.</em>', lines: [], small: '',
    edge: { in: [0, 0.67], out: [1, 0.33] }, tag: '',
    free: 'Sort unpaid bills by age. Soft at 30 days, firm at 60, final at 90.',
    phone: 'A note: "Use a copy of your list. Remove what you would not show a stranger."',
    min: 3.5, link: 'THEREFORE', sp: ['P8'], mech: ['MEC', 'ARC'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'cash-drop', n: 27, act: 'cash', theme: 'page', fx: 'thread', job: 'Send',
    scene: 'weeks', state: null,
    words: 'See thirteen weeks. <em>Check the sums.</em>', lines: [], small: '',
    edge: { in: [0, 0.33], out: [1, 0.39] }, tag: '',
    free: 'Thirteen weeks of cash on one line. Always check the total against your books.',
    phone: 'Drop 3 lands: "Chase payments" and "13 weeks of cash" with its sheet. Delegate card for the accountant.',
    min: 3, link: 'BUT', sp: ['S4'], mech: ['CUR', 'HRR', 'MEC'],
    moment: null, drop: 'd3', live: [], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- HALF-TIME (42:00 to 44:00)
  { id: 'half-sign', n: 28, act: 'half', theme: 'floor', fx: 'sweep', job: 'Act',
    scene: 'roomLattice', state: 'half',
    words: 'Three of seven. <em>Half-time.</em>', lines: ['Leaving early? Take the pledge now.'], small: 'Pledged: {signed} of {joined}',
    edge: { in: [0, 0.39], out: [1, 0.42] }, tag: '',
    free: 'Take the Bharat AI Pledge: three lines and your own mark. The seven prompts on the card stay free either way.',
    phone: 'The Sign button grows to a full card for these two minutes: the form and the pad.',
    min: 2, link: 'THEREFORE', sp: ['S3', 'S4'], mech: ['GAP', 'LOVE'],
    moment: null, drop: null, live: ['signed', 'joined'], never_cut: true, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- SCHEMES (44:00 to 54:00)
  { id: 'schemes-drawer', n: 29, act: 'schemes', theme: 'page', fx: 'sweep', job: 'Feel',
    scene: 'loop', state: 'form',
    loop: { state: 'loose', count: 40, label: 'Forty pages', steps: ['move', 'count', 'hollow'], ink: 'line' },
    words: 'Forty pages. <em>So nobody applies.</em>', lines: [], small: '',
    edge: { in: [0, 0.42], out: [1, 0.75] }, tag: '',
    free: 'Government schemes are built for businesses your size. The forms are long, so they wait in a drawer.',
    phone: '',
    min: 2, link: 'BUT', sp: [], mech: ['TRANS', 'HRR'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'schemes-match', n: 30, act: 'schemes', theme: 'page', fx: 'cut', job: 'Act',
    scene: 'bars', state: 'groups',
    words: 'Four taps. <em>Your starting list.</em>', lines: [], small: 'Worth checking with your CA. Not advice.',
    edge: { in: [0, 0.75], out: [1, 0.57] }, tag: '',
    free: 'Four taps give a starting list of schemes worth checking with your CA.',
    phone: 'Four questions, then "Schemes worth checking with your CA", at most six, built on the phone by PQ.schemes.match. Button: "Send this to my CA".',
    min: 3, link: 'THEREFORE', sp: [], mech: ['COUP', 'ME', 'HAE'],
    moment: 'schemes-match', drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'schemes-honest', n: 31, act: 'schemes', theme: 'page', fx: 'thread', job: 'Finish',
    scene: 'loop', state: 'schemes',
    loop: { state: 'stopped', count: '{schemes}', label: 'Worth checking', steps: ['fill', 'hollow'], ink: 'line' },
    words: 'If you trade, the list is <em>shorter.</em>', lines: ['Two things every business can do.'], small: '',
    edge: { in: [0, 0.57], out: [1, 0.36] }, tag: '',
    free: 'Many schemes are written for makers. A trader\'s list is shorter. Ask your CA.',
    phone: 'Their own list again, with the same note if they chose "trader".',
    min: 2.5, link: 'BUT', sp: [], mech: ['AUTH', 'UNX'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'schemes-drop', n: 32, act: 'schemes', theme: 'page', fx: 'thread', job: 'Send',
    scene: 'loop', state: 'slope',
    loop: { state: 'stopped', count: 6, label: 'One document missing', steps: ['move', 'retract', 'fill', 'move', 'hollow'], ink: 'line' },
    words: 'Shortlist. Checklist. <em>First draft.</em>', lines: [], small: 'AI can be confidently wrong. Check the source.',
    edge: { in: [0, 0.36], out: [1, 0.36] }, tag: '',
    free: 'AI shortlists, lists every document and writes the first draft. Check the official site and your CA.',
    phone: 'Drop 4 lands: "Find schemes worth checking" with their four answers filled in. Delegate card for the CA.',
    min: 2.5, link: 'BUT', sp: ['S4', 'P8', 'P15'], mech: ['ARC', 'CUR', 'HRR', 'GAP'],
    moment: null, drop: 'd4', live: [], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- PEOPLE (54:00 to 58:00)
  { id: 'people-who', n: 33, act: 'people', theme: 'floor', fx: 'sweep', job: 'Stay',
    scene: 'bars', state: 'four',
    words: 'A new joiner asks about leave. <em>Who answers?</em>', lines: [], small: '',
    edge: { in: [0, 0.36], out: [1, 0.48] }, tag: '',
    free: 'A new joiner asks about leave. Who answers in your business?',
    phone: 'Four buttons: The office manager. Whoever is nearby. Me, the owner. Nobody, they find out.',
    min: 1, link: 'THEREFORE', sp: [], mech: ['GAP', 'COUP', 'ME'],
    moment: 'people-who', drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  // Plan conflict: 33 is floor and 34 is page (a chat window lives on the page only), yet 34's fx is thread.
  // check-data warns; the deck runs a sweep on any change of surface.
  { id: 'people-lie', n: 34, act: 'people', theme: 'page', fx: 'thread', job: 'Feel',
    scene: 'chat', state: null,
    words: 'Try to make it <em>lie.</em>', lines: [], small: 'Sample: Kaveri Millet Foods (fictional)',
    edge: { in: [0, 0.48], out: [1, 0.78] }, tag: '', twin: 'morning',
    free: 'An assistant that answers only from one page, and says "I do not know" when it is not there.',
    phone: 'Quiet. Nobody types.',
    min: 1.5, link: 'BUT', sp: [], mech: ['HAE', 'UNX'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'people-drop', n: 35, act: 'people', theme: 'page', fx: 'weave', job: 'Send',
    scene: 'loop', state: 'ten',
    loop: { state: 'looped', count: 10, label: 'salaries', steps: ['loop', 'move'], ink: 'line' },
    words: 'Write it once. <em>Never upload salaries.</em>', lines: [], small: '',
    edge: { in: [0, 0.78], out: [1, 0.49] }, tag: '',
    free: 'Write the ten answers once. A person approves every answer.',
    phone: 'Drop 5 lands: "Answer staff questions from one page" and the ten-question template. Delegate card for the office manager.',
    min: 1.5, link: 'BUT', sp: ['S4'], mech: ['CUR', 'HRR', 'GAP'],
    moment: null, drop: 'd5', live: [], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- MONDAY (58:00 to 63:00)
  { id: 'monday-late', n: 36, act: 'monday', theme: 'floor', fx: 'sweep', job: 'Feel',
    scene: 'loop', state: 'five',
    loop: { state: 'stopped', count: 5, label: 'last month', steps: ['move', 'hollow'], ink: 'line' },
    words: 'Last month\'s numbers. <em>This month\'s decisions.</em>', lines: [], small: '',
    edge: { in: [0, 0.49], out: [1, 0.40] }, tag: '',
    free: 'The monthly report arrives halfway through the next month.',
    phone: '',
    min: 1.25, link: 'THEREFORE', sp: [], mech: ['TRANS', 'HRR'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'monday-five', n: 37, act: 'monday', theme: 'floor', fx: 'cut', job: 'Act',
    scene: 'mondayPage', state: null,
    words: 'Five numbers. <em>One note.</em>', lines: [], small: '',
    // The note's second line is fixed to "Leads gone quiet" whatever the hall picks (the presenter reads it aloud).
    note: ['Cash in bank is below its limit.', '3 leads from the trade-fair cards have gone quiet.', 'Two invoices passed 60 days.'],
    edge: { in: [0, 0.40], out: [1, 0.31] }, tag: '',
    free: 'Pick the five numbers you want every Monday at 9:00.',
    phone: 'Pick 5 of 12. Their five become their own Monday-note prompt. Drop 6 lands, with their five numbers filled in after signing.',
    min: 2.25, link: 'THEREFORE', sp: ['P9', 'P8', 'S4'], mech: ['GUN', 'MEC', 'ME'],
    moment: 'monday-five', drop: 'd6', live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'monday-holds', n: 38, act: 'monday', theme: 'page', fx: 'sweep', job: 'Stay',
    scene: 'loop', state: 'holds',
    loop: { state: 'looped', count: 6, label: 'Six of seven', steps: ['loop', 'move', 'count'], ink: 'line' },
    words: 'He leaves. <em>Nothing falls.</em>', lines: ['Six of seven. One left.'], small: '',
    edge: { in: [0, 0.31], out: [1, 0.59] }, tag: '',
    free: 'Six tools hold the business when one person leaves.',
    phone: 'The tray: "6 of 7. One left."',
    min: 1.5, link: 'BUT', sp: ['P2', 'S4'], mech: ['GAP', 'GUN', 'MEC', 'HRR'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- YOURS (63:00 to 72:00)
  { id: 'build-word', n: 39, act: 'build', theme: 'floor', fx: 'sweep', job: 'Stop',
    scene: 'wordDots', state: 'top',
    words: '{top}', lines: [], small: '',
    edge: { in: [0, 0.59], out: [1, 0.73] }, tag: '',
    free: 'This was the hall\'s top irritation.',
    phone: '"The hall said: {top}. You said: {word}."',
    min: 1.5, link: 'THEREFORE', sp: ['P7'], mech: ['GAP', 'BUL', 'COUP'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'build-live', n: 40, act: 'build', theme: 'floor', fx: 'cut', job: 'Finish',
    scene: 'twin', state: null,
    words: '{twin}', lines: [], small: '',
    edge: { in: [0, 0.73], out: [1, 0.46] }, tag: '', twin: 'chip',
    free: 'A first version, built from the hall\'s own words in ninety seconds.',
    phone: 'The exact prompt the presenter used.',
    min: 2, link: 'THEREFORE', sp: ['P7'], mech: ['AUTH', 'HAE'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  { id: 'build-turn', n: 41, act: 'build', theme: 'floor', fx: 'thread', job: 'Act',
    scene: 'loop', state: 'timer',
    loop: { state: 'looped', count: 24, label: 'Tools started in this hall: {done.build-turn}', steps: ['retract', 'count'], ink: 'line' },
    words: 'Four minutes. <em>Your irritation.</em>', lines: [], small: '',
    edge: { in: [0, 0.46], out: [1, 0.39] }, tag: '',
    free: 'Take your own irritation and open the build prompt.',
    phone: '"At minute 10 you said: {word}. Let us fix it." The build-my-tool starter prompt with that word filled in. Buttons: Open in my AI, Copy, I started mine.',
    min: 4, link: 'THEREFORE', sp: ['P7'], mech: ['COUP', 'HRR', 'ME'],
    moment: 'build-turn', drop: null, live: ['done.build-turn'], never_cut: true, stage_only: false, free_only: false },

  { id: 'build-three', n: 42, act: 'build', theme: 'floor', fx: 'thread', job: 'Finish',
    scene: 'hookWall', state: 'three',
    words: 'Fast. Cheap. <em>Good enough for Monday.</em>', lines: [], small: 'A first version. A person still checks.',
    edge: { in: [0, 0.39], out: [1, 0.30] }, tag: '',
    free: 'A first version, made fast and cheap. A person still checks it.',
    phone: '',
    min: 1.5, link: 'THEREFORE', sp: ['P5'], mech: ['TRI', 'GUN'],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- ONE LINE (72:00 to 80:00)
  { id: 'close-number', n: 43, act: 'close', theme: 'floor', fx: 'cut', job: 'Finish',
    scene: 'loop', state: 'number',
    loop: { state: 'loose', count: '{joined}', label: '', steps: ['count'], ink: 'line' },
    words: '₹{leak}', lines: ['{done.sales-send} follow-ups sent or ready.', 'Tools started: {done.build-turn}.'],
    small: 'Orders this hall may have missed last month. Your own estimates. Each answer is capped. Not audited.',
    hands: 'By show of hands. Not audited.',
    edge: { in: [0, 0.30], out: [1, 0.69] }, tag: '',
    free: 'What this hall believed it may have missed, beside what it already did about it.',
    phone: 'Their own three answers and their own figure.',
    min: 1.5, link: 'THEREFORE', sp: ['P1', 'P10'], mech: ['GAP', 'HAE', 'COUP'],
    moment: null, drop: null, live: ['leak', 'done.sales-send', 'done.build-turn'], never_cut: true, stage_only: false, free_only: false },

  { id: 'close-open', n: 44, act: 'close', theme: 'floor', fx: 'thread', job: 'Act',
    scene: 'hookWall', state: 'open',
    words: 'Be a part of Prequate\'s network.',
    lines: ['Every tool and prompt from today.', 'Early access to what we build next.', 'Our research, as it comes out.', 'Our network.'],
    small: '[OWNER TO CONFIRM each line]',
    edge: { in: [0, 0.69], out: [1, 0.64] }, tag: '',
    free: 'Be a part of Prequate\'s network: get the newest AI tools and prompts first. Free.',
    phone: 'The same four lines, each tappable for one sentence.',
    min: 1.5, link: 'BUT', sp: ['P6'], mech: ['AUTH', 'MEC'],
    moment: null, drop: null, live: [], never_cut: true, stage_only: false, free_only: false },

  { id: 'close-sign', n: 45, act: 'close', theme: 'floor', fx: 'cut', job: 'Act',
    scene: 'signGuide', state: null,
    words: 'The Bharat <em>AI Pledge.</em>', lines: ['Put AI to work within 7 days.', 'Teach one person in my team.', 'Help build a stronger Bharat.'], small: 'Pledged: {signed} of {joined}',
    edge: { in: [0, 0.64], out: [1, 0.49] }, tag: '',
    free: 'Take the pledge with three lines, then sign it with your own mark: one line round your dots.',
    phone: 'The form and the pad. Then "Signed. Your tray is full." The success screen is one large button: "Send PACK to get your tools on WhatsApp".',
    min: 2.75, link: 'THEREFORE', sp: ['P4', 'S4'], mech: ['COUP', 'MEC', 'TRANS', 'LOVE'],
    moment: null, drop: 'd7', live: ['signed', 'joined'], never_cut: true, stage_only: false, free_only: false },

  { id: 'close-line', n: 46, act: 'close', theme: 'floor', fx: 'cut', job: 'Feel',
    scene: 'roomLattice', state: 'full',
    words: '{signed} pledges. <em>Bharat\'s line.</em>', lines: [], small: 'GAVS 2026',
    edge: { in: [0, 0.49], out: [1, 0.33] }, tag: '',
    free: 'Every business that pledged, joined by one unbroken line.',
    phone: 'Their own dots with their own loop drawn in. Then "Your tray is full" and three buttons: Open the Library, Send to my WhatsApp, Share my pledge card.',
    min: 1, link: 'THEREFORE', sp: ['P3', 'P12', 'P14'], mech: ['HAE', 'GUN', 'LOVE'],
    moment: null, drop: null, live: ['signed', 'joined'], never_cut: true, stage_only: false, free_only: false },

  { id: 'close-above', n: 47, act: 'close', theme: 'floor', fx: 'rise', job: 'Feel',
    scene: 'above', state: 'rise',
    words: 'The line never lifted.', lines: [], small: '',
    edge: { in: [0, 0.33], out: [1, 0.36] }, tag: '',
    free: 'Every stop of the talk was one dot on one line.',
    phone: '',
    min: 0.5, link: 'THEREFORE', sp: ['P11'], mech: ['GUN', 'UNX', 'HAE'],
    moment: null, drop: null, live: [], never_cut: true, stage_only: false, free_only: false },

  { id: 'close-last', n: 48, act: 'close', theme: 'floor', fx: 'thread', job: 'Send',
    scene: 'above', state: 'last',
    words: 'The dots were always yours. <em>Now draw the line.</em>', lines: [], small: 'Monday, 9:00',
    edge: { in: [0, 0.36], out: [1, 0.73] }, tag: '',
    free: 'Send one task to one person in your team. Send the Library to one owner who was not here.',
    phone: 'Their pledge card. Three buttons: Send one task to my team, Send the Library to another owner, Share my pledge card. Their 7-day plan by level. This is their home screen afterwards.',
    min: 0.75, link: 'THEREFORE', sp: ['P9'], mech: ['MEC', 'CUR', 'HRR'],
    moment: null, drop: null, live: ['shared'], never_cut: true, stage_only: false, free_only: false },

  // ---------------------------------------------------------------- Free scroll only
  { id: 'sources', n: 49, act: 'sources', theme: 'page', fx: 'sweep', job: 'Finish',
    scene: 'none', state: null,
    words: 'Sources', lines: [], small: 'Every figure on these pages, and where it came from.',
    edge: { in: [0, 0.73], out: [1, 0.59] }, tag: '',
    free: 'Third-party figures are the creator\'s own. Scheme facts carry a "checked on" date.',
    phone: '',
    min: 0, link: 'THEREFORE', sp: [], mech: [],
    moment: null, drop: null, live: [], never_cut: false, stage_only: false, free_only: true }
];

PQ.MOMENTS = {
  // The hall's number. Asked once on the phone, before the talk or any time after. Exempt from the reveal lock.
  // `label` shows every time the number shows; stops 1 and 43 repeat it word for word in `small` (checked).
  leak: {
    kind: 'match',
    q: 'Three taps for the hall\'s number.',
    options: [
      { q: 'Last month, how many enquiries got no follow-up?', options: [{ label: '0 to 5' }, { label: '6 to 20' }, { label: '21 to 50' }, { label: 'More than 50' }] },
      { q: 'One average order is worth?', options: [{ label: 'Under ₹10,000' }, { label: '₹10,000 to ₹1 lakh' }, { label: '₹1 lakh to ₹10 lakh' }, { label: 'More than ₹10 lakh' }] },
      { q: 'Of 10 enquiries you do follow up, how many buy?', options: [{ label: '1' }, { label: '2' }, { label: '3' }, { label: '5' }, { label: '7' }] }
    ],
    // Each phone: enquiries x order value x its own closing rate, capped. Open bands count at their lower edge.
    spec: { fields: [4, 4, 5], w: [[3, 13, 35, 50], [5000, 50000, 500000, 1000000], [0.1, 0.2, 0.3, 0.5, 0.7]], cap: 5000000 }, // cap [OWNER TO CONFIRM]
    label: 'Orders this hall may have missed last month. Your own estimates. Each answer is capped. Not audited.',
    reveal: 'Your figure: ₹{mine}. Your enquiries × your order value × your closing rate, capped. It is added to the hall\'s number.',
    why: 'It only rises as phones answer, and no one phone can add more than ₹50 lakh.',
    fallback: 'At stop 43, ask the three questions by show of hands. The desk reads the printed lookup card.'
  },
  raise: {
    kind: 'tap',
    q: 'I am here',
    options: null,
    spec: {},
    reveal: 'You are dot {dot}.',
    why: '',
    fallback: 'Raise phones. The presenter says the count by eye.'
  },
  'rules-word': {
    kind: 'words',
    q: 'One thing in your business that irritates you.',
    q2: 'Or type it in three words.',
    options: [
      { label: 'Stock mismatch' }, { label: 'Vendor delays' }, { label: 'Pricing and quotes' },
      { label: 'Returns and complaints' }, { label: 'Delivery tracking' }, { label: 'Staff attendance' },
      { label: 'Petty cash' }, { label: 'Repeat orders' }, { label: 'Sample follow-up' },
      { label: 'Purchase approvals' }, { label: 'Daily rate changes' }, { label: 'Warranty and service' }
    ],
    spec: { chips: 12, max: 24 },
    reveal: 'The hall\'s top five: {top5}. Yours: {word}.',
    why: 'At the end, the hall\'s top one gets built live on the big screen.',
    fallback: 'The presenter reads from the 12 chips.'
  },
  'sales-predict': {
    kind: 'predict',
    q: 'Of 10 leads, how many get a second follow-up?',
    q2: 'Now guess this hall.',
    options: null,
    spec: { min: 0, max: 10, bins: 11 },
    ui: { step: 1, buttons: true, quick: null },     // eleven number buttons, no slider
    reveal: 'You said {own} of 10. The hall says {x}. You guessed {guess}.',
    why: '{10-x} of every 10 leads in this hall never got a second message. Some did not need one. Which ones did?',
    fallback: 'Ask three bands by show of hands. The desk types the count with M.'
  },
  'sales-send': {
    kind: 'do',
    q: 'One quiet lead. Send it now.',
    options: null,
    spec: {},
    ui: { fields: ['who', 'what', 'when'], langs: ['en', 'kn', 'te', 'hi'], prompt: 'follow-up',
          done: ['I sent it', 'Send it Monday 9:00'], note: 'These three boxes stay on your phone. Prequate never sees them.' },
    reveal: '',
    why: '',
    fallback: 'The printed card. The desk types the counter.'
  },
  'voice-forward': {
    kind: 'vote',
    q: 'Which one would you forward to a friend?',
    options: [
      { label: 'A', text: 'Our rice goes through 12 quality checks.' },
      { label: 'B', text: 'A customer needed 10 tonnes by 6 am. Here is what we did.' }
    ],
    spec: { n: 2 },
    reveal: 'You picked {mine}. The hall: {split}.',
    why: 'Nobody forwards a claim. People forward proof.',
    fallback: 'Show of hands. The desk types the counts with M.'
  },
  'cash-predict': {
    kind: 'predict',
    q: 'How many days do your customers really take to pay?',
    q2: 'Now guess this hall.',
    options: null,
    spec: { min: 0, max: 180, bins: 12 },
    ui: { step: 5, buttons: false, quick: [15, 30, 45, 60, 90] },  // big minus and plus, no slider
    reveal: 'You wait {own} days. The hall waits {x}. You guessed {guess}.',
    why: 'If your bill says thirty, every day after thirty is your money, running his business.',
    fallback: 'Ask three bands by show of hands.'
  },
  // Stop 30. Bands only, no personal data. The result is built on the phone by PQ.schemes.match (H).
  'schemes-match': {
    kind: 'match',
    q: 'Four taps. Your starting list.',
    options: [
      // Rupee limits are the official MSME turnover limits from memory [VERIFY on the official source; see PQ.SRC.msme].
      { q: 'Turnover last year', options: [{ label: 'Up to ₹10 crore' }, { label: '₹10 to 100 crore' }, { label: '₹100 to 500 crore' }, { label: 'Above ₹500 crore' }],
        note: 'Your class also depends on investment. Your CA will confirm it.', src: 'msme' },
      { q: 'What you do', options: [{ label: 'Maker' }, { label: 'Trader' }, { label: 'Services' }] },
      { q: 'Your state', options: [{ label: 'Karnataka' }, { label: 'Andhra Pradesh' }, { label: 'Telangana' }, { label: 'Tamil Nadu' }, { label: 'Other' }],
        note: 'State schemes: ask your CA, unless your state is verified.' },
      { q: 'What you need most', options: [{ label: 'A loan without collateral' }, { label: 'A machine or expansion' }, { label: 'Getting paid on time' },
        { label: 'Export' }, { label: 'A new unit' }, { label: 'A technology upgrade' }] }
    ],
    spec: { fields: [4, 3, 5, 6] },
    reveal: 'Schemes worth checking with your CA. A starting list. Not advice.',
    why: 'Rules change. Check the official site and your CA before you file.',
    fallback: 'The printed card has the starter prompt.'
  },
  'people-who': {
    kind: 'vote',
    q: 'A new joiner asks about leave. Who answers?',
    options: [{ label: 'The office manager' }, { label: 'Whoever is nearby' }, { label: 'Me, the owner' }, { label: 'Nobody, they find out' }],
    spec: { n: 4 },
    reveal: 'You picked {mine}. The hall: {split}.',
    why: 'Write the ten answers once, and nobody has to guess.',
    fallback: 'Show of hands. The desk types the counts with M.'
  },
  'monday-five': {
    kind: 'pick',
    q: 'Pick five numbers you want every Monday.',
    options: [
      { label: 'Cash in bank' }, { label: 'Money owed to me' }, { label: 'Money I owe' }, { label: 'Open quotes' },
      { label: 'Orders this week' }, { label: 'Stock value' }, { label: 'Leads gone quiet' }, { label: 'Staff absent' },
      { label: 'Top customer share' }, { label: 'Gross margin' }, { label: 'Overdue over 60 days' }, { label: 'GST due date' }
    ],
    spec: { n: 12, k: 5 },
    reveal: 'Your five: {mine}. The hall\'s five: {top5}.',
    why: 'Build this one last. It can only show what the tools under it capture.',
    fallback: 'The presenter reads the prepared top five.'
  },
  'build-turn': {
    kind: 'do',
    q: 'Four minutes. Your irritation.',
    options: null,
    spec: {},
    ui: { prompt: 'build-my-tool', done: ['I started mine'] },
    reveal: '',
    why: '',
    fallback: 'The starter prompt is on the printed card. The counter is typed at the desk.'
  }
};

// Drops (4.5). `at` is the stop where it lands; `on` is an event for drops that do not land on a stop.
// `land` is the one line the phone shows as the drop lands (the stage strip says "Drop N is in your tray.").
// Prompts are named by id only; the text is in prompts.js (H), generated from each skill's PROMPT.md.
PQ.DROPS = [
  { id: 'd0', land: 'Welcome. Your first gift: how to talk to AI in plain words.', at: 'join', dot: null, title: 'Welcome', prompts: ['plain-words', 'describe-business'], skills: [], task: null },
  { id: 'd1', land: 'One of seven: chase a quiet lead, and one sheet for every lead.', at: 'sales-drop', dot: 1, title: 'Sales', prompts: ['follow-up', 'lead-sheet'], skills: ['follow-up-prequate', 'lead-sheet-prequate'], task: 'sales' },
  { id: 'd2', land: 'Two of seven: one story, four forms.', at: 'voice-drop', dot: 2, title: 'Voice', prompts: ['content-engine'], skills: ['content-engine-prequate'], task: 'voice' },
  { id: 'd3', land: 'Three of seven: chase payments, and 13 weeks of cash.', at: 'cash-drop', dot: 3, title: 'Cash', prompts: ['collections', 'cashflow-13week'], skills: ['collections-prequate', 'cashflow-13week-prequate'], task: 'cash' },
  { id: 'd4', land: 'Four of seven: schemes worth checking with your CA.', at: 'schemes-drop', dot: 4, title: 'Schemes', prompts: ['scheme-finder'], skills: ['scheme-finder-prequate'], task: 'ca' },
  { id: 'd5', land: 'Five of seven: answer staff questions from one page.', at: 'people-drop', dot: 5, title: 'People', prompts: ['staff-answers'], skills: ['staff-answers-prequate'], task: 'people' },
  { id: 'd6', land: 'Six of seven: one page every Monday.', at: 'monday-five', dot: 6, title: 'Monday', prompts: ['monday-note'], skills: ['monday-note-prequate'], task: 'monday' },
  { id: 'd7', land: 'Seven of seven. Pledged. Your tray is full.', at: 'close-sign', on: 'sign', dot: 7, title: 'Yours', prompts: ['build-my-tool'], skills: ['build-my-tool-prequate'], task: 'build' },
  { id: 'd8', land: 'Which three first: your own plan.', at: null, on: 'step2', dot: null, title: 'Which three first', prompts: ['start-here', 'maestro'], skills: ['start-here-prequate', 'maestro-prequate'], task: null },
  { id: 'd9', land: 'Team edition: roll the tools out to five people.', at: null, on: 'team', dot: null, title: 'Team edition', prompts: [], skills: [], task: null }
];

// Delegate cards (4.8). Eight: one per function, plus the CA and "build a tool". Written as the boss speaking.
// msg placeholders: {name} the teammate, {deadline}, {link} (https://<domain>/t/<task>?r=<code>). Under 400 characters.
PQ.TASKS = {
  sales: { title: 'Chase every quiet lead', to: 'my sales person', minutes: 40, prompt: 'follow-up', deadline: 'Friday',
    msg: '{name}, I am at the Prequate AI masterclass. I want us to try this by {deadline}.\nTask: put every open lead in one sheet and send a follow-up to each lead we have not touched in 7 days.\nIt takes about 40 minutes. The steps and the ready prompt are here:\n{link}',
    steps: ['Put every open lead in one sheet: source, name, product, value, stage, last touch.',
      'Mark every lead nobody has touched for 7 days.',
      'Use the prompt to draft one follow-up per quiet lead. Read each one, then send it from WhatsApp.'] },
  voice: { title: 'One customer story, four ways', to: 'whoever posts for us', minutes: 30, prompt: 'content-engine', deadline: 'Friday',
    msg: '{name}, I am at the Prequate AI masterclass. I want us to try this by {deadline}.\nTask: write three lines about one happy customer and turn them into a WhatsApp broadcast, a post, an email and a short video script.\nIt takes about 30 minutes. The steps and the ready prompt are here:\n{link}',
    steps: ['Write three lines about one customer we helped: what they needed, what we did, what happened.',
      'Use the prompt to turn it into four forms.',
      'Check every price, name and claim. Show me before it goes out.'] },
  cash: { title: 'Sort what customers owe us', to: 'our accountant', minutes: 45, prompt: 'collections', deadline: 'Friday',
    msg: '{name}, I am at the Prequate AI masterclass. I want us to try this by {deadline}.\nTask: sort our unpaid invoices by age (0 to 30, 31 to 60, 61 to 90, over 90 days) and draft a reminder for each group.\nIt takes about 45 minutes. The steps and the ready prompt are here:\n{link}',
    steps: ['Export the debtor list. Use a copy, and remove anything you would not show a stranger.',
      'Use the prompt to sort it by age and draft soft, firm and final reminders.',
      'Check every total against the books. Show me the list over 60 days first.'] },
  schemes: { title: 'Gather the papers for a scheme', to: 'whoever keeps our papers', minutes: 30, prompt: 'scheme-finder', deadline: 'Friday',
    msg: '{name}, I am at the Prequate AI masterclass. I want us to try this by {deadline}.\nTask: use this prompt to list the government schemes worth checking for us, and the papers each one usually asks for.\nIt takes about 30 minutes. The steps and the ready prompt are here:\n{link}',
    steps: ['Answer the prompt\'s questions about our business. Do not paste Aadhaar, PAN or bank details.',
      'Make one list of the papers each scheme usually asks for.',
      'Mark which papers we already have. Then we take the list to our CA.'] },
  ca: { title: 'Check my scheme list', to: 'my CA', minutes: 20, prompt: 'scheme-finder', deadline: 'Friday',
    msg: '{name}, I was at the Prequate AI masterclass and made a starting list of schemes that may be worth checking for us. Could you look at it by {deadline} and tell me which apply?\nThe list and the steps are here:\n{link}',
    steps: ['Open the list of schemes worth checking.',
      'Check each one against the official site and our numbers.',
      'Tell me which apply, and which papers you need from us.'] },
  people: { title: 'Write the ten answers once', to: 'our office manager', minutes: 45, prompt: 'staff-answers', deadline: 'Friday',
    msg: '{name}, I am at the Prequate AI masterclass. I want us to try this by {deadline}.\nTask: write down the ten questions staff ask most, with our approved answers, on one page.\nIt takes about 45 minutes. The steps and the ready prompt are here:\n{link}',
    steps: ['List the ten questions staff ask you most often.',
      'Write our approved answer to each. No salaries or personal records.',
      'Use the prompt to set up an assistant that answers only from that page.'] },
  monday: { title: 'One page every Monday', to: 'our accounts head', minutes: 40, prompt: 'monday-note', deadline: 'Friday',
    msg: '{name}, I am at the Prequate AI masterclass. I want us to try this by {deadline}.\nTask: send me one page every Monday at 9:00 with our five key numbers, what crossed its limit, and what needs me.\nIt takes about 40 minutes. The steps and the ready prompt are here:\n{link}',
    steps: ['Find this week\'s and last week\'s value for the five numbers.',
      'Set a limit for each one.',
      'Use the prompt to write the page. Send it to me on WhatsApp on Monday at 9:00.'] },
  build: { title: 'Build a first version of our tool', to: 'whoever is our AI person', minutes: 60, prompt: 'build-my-tool', deadline: 'Friday',
    msg: '{name}, I am at the Prequate AI masterclass. I want us to try this by {deadline}.\nTask: use this prompt to build a first version of a tool for the problem that irritates us most.\nIt takes about an hour. The steps and the ready prompt are here:\n{link}',
    steps: ['Open the prompt. Answer its questions, one at a time.',
      'Ask it for the simplest first version: a sheet, a form or a message set.',
      'Try it on one real week. Tell me what to change.'] }
};

// Setup and payoff ledger (plan 1.4). A builder who cuts one half must cut the other.
PQ.LEDGER = [
  { id: 'S1',  setup: ['join', 'hook-dot'],                payoff: ['close-number'] },
  { id: 'S2',  setup: ['hook-grew'],                       payoff: ['sales-red', 'monday-holds'] },
  { id: 'S3',  setup: ['join', 'hook-line', 'half-sign'],  payoff: ['close-line'] },
  { id: 'S4',  setup: ['cost-but'],                        payoff: ['sales-drop', 'voice-drop', 'cash-drop', 'schemes-drop', 'people-drop', 'monday-five', 'close-sign'] },
  { id: 'S5',  setup: ['hook-wall'],                       payoff: ['build-three'] },
  { id: 'S6',  setup: ['hook-wall'],                       payoff: ['close-open'] },
  { id: 'S7',  setup: ['rules-word'],                      payoff: ['build-word', 'build-live', 'build-turn'] },
  { id: 'S8',  setup: ['rules-rings'],                     payoff: ['sales-sheet', 'sales-red', 'cash-ladder', 'schemes-drop', 'monday-five'] },
  { id: 'S9',  setup: ['whatif-monday'],                   payoff: ['monday-five', 'close-last'] },
  { id: 'S10', setup: ['sales-send'],                      payoff: ['close-number'] },
  { id: 'S11', setup: ['hook-dot'],                        payoff: ['close-above'] },
  { id: 'S12', setup: ['hook-raise'],                      payoff: ['close-line'] },
  { id: 'S13', setup: ['whatif-night'],                    payoff: ['sales-red'] },
  { id: 'S14', setup: ['hook-name'],                       payoff: ['close-line'] },
  { id: 'S15', setup: ['whatif-form'],                     payoff: ['schemes-drop'] }
];

// Sources. Every number on screen comes from the hall, from here, or its slide is tagged "Illustration".
PQ.SRC = {
  buldak: ['Tuan Le, his own reported figures: 900M+ views in 12 months for Buldak (Korean ramen) after it joined spicy-challenge and reaction formats. From the owner\'s storytelling deck (inputs/storytelling.txt).', ''],   // link [OWNER TO CONFIRM]
  chef: ['Tuan Le, his own reported figures: a Japanese restaurant went from 200 to 300 views to 1.8M, then 2M, with the "Hey chef, can you make me something gourmet?" format. From the owner\'s storytelling deck.', ''],  // link [OWNER TO CONFIRM]
  msme: ['MSME turnover limits: micro up to ₹10 crore, small up to ₹100 crore, medium up to ₹500 crore, from April 2025. From memory. [VERIFY on the official source before 18 December]', '']
};
