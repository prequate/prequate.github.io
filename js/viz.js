/* GAVS masterclass: animated "how it works" visuals (pairs with /css/viz.css).
   window.GAVS_VIZ[key](el) fills an empty div.viz with one looping CSS animation.
   All markup below is static and ours (no user input), so template strings are safe. */
(function () {
  "use strict";

  // Animation family class at s% of the loop (see the note at the top of viz.css).
  function A(f, s) { return "vza vz" + f + "-" + s + (f === "x" ? " vz-gone" : ""); }

  var I = {
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2.5h6.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
    drive: '<path d="M9 3.5h6l6.5 11.2-3 5.3h-13l-3-5.3z"/><path d="M9 3.5l6.5 11.2M2.5 14.7h13"/>',
    sheet: '<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M4.5 9h15M4.5 15h15M10 9v12"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    chat: '<path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.3-4.2a8.5 8.5 0 1 1 15.7-4.5z"/>',
    file: '<path d="M6.5 3h8l4 4v14h-12z"/><path d="M14.5 3v4h4M9 12h6M9 16h6"/>',
    play: '<path d="M7 4.8v14.4L19 12z" fill="currentColor" stroke="none"/>',
    spark: '<path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7"/>',
    star: '<path d="M12 2l2.2 7.1L21.5 12l-7.3 2.9L12 22l-2.2-7.1L2.5 12l7.3-2.9z"/>',
    flag: '<path d="M5 21V4M5 4.5h11l-2 4 2 4H5"/>',
    trend: '<path d="M3.5 17l5.5-5.5 4 3.5 7.5-8"/><path d="M15 7h5.5v5.5"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    cursor: '<path d="M5 2.5l14 8.2-6.3 1.7-3.3 5.9z" fill="#161616" stroke="#fff" stroke-width="1.6"/>'
  };
  function ic(name, cls) {
    return '<svg class="vz-ic ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + I[name] + "</svg>";
  }
  function chk(cls) { return '<span class="vz-chk ' + (cls || "") + '">' + ic("check") + "</span>"; }

  // Every box tells its own story: a plain title on top, and three numbered captions at the bottom
  // that light up in step with the motion (st = [[caption, loop % it lights at], ...]). Reduced motion shows all lit.
  var STORY = {
    auto: ["How AI writes: it guesses the next word", [["You start a message", 0], ["AI rates each next word", 4], ["Top guess wins, again", 36]]],
    tokens: ["Why a long chat starts to forget", [["Words become tokens", 0], ["The chat fills memory", 40], ["New chat + summary fixes it", 76]]],
    blind: ["AI sees only what you show it", [["Eyes shut: it guesses", 0], ["Search on, bill attached", 16], ["It spots the ₹120 gap", 58]]],
    brief: ["Four lines that brief a payment reminder", [["Say what and how long", 0], ["Say how it should land", 12], ["Name success: ₹3.2 lakh", 36]]],
    context: ["Let AI ask before it writes", [["You ask for an offer", 0], ["AI asks 3 questions", 16], ["You answer, it writes", 52]]],
    battle: ["A second AI checks the first one’s plan", [["AI 1 makes a plan", 0], ["AI 2 hunts for flaws", 20], ["3 flaws caught early", 64]]],
    voice: ["A voice note becomes a to-do list", [["Speak 42 seconds in Kannada", 0], ["AI pulls out the actions", 38], ["Owners and dates, done", 48]]],
    photo: ["Bill photos become rows in a sheet", [["Snap your bills", 0], ["AI reads each bill", 12], ["Clean rows with GST", 54]]],
    aboutme: ["Tell AI about your business once", [["Write one short file", 0], ["Open any new chat", 40], ["Each chat already knows you", 56]]],
    connect: ["Plug in only the apps a task needs", [["All apps start off", 0], ["Turn on Gmail and Drive", 10], ["Claude reads only those", 44]]],
    skills: ["A skill: save the steps once, reuse forever", [["Save the steps once", 0], ["Type one short command", 18], ["Get 3 ready drafts", 40]]],
    cowork: ["Hand AI a folder, not a chat", [["Give it 40 invoices", 0], ["It sorts them by client", 14], ["6 follow-ups drafted", 58]]],
    computer: ["A sales report that runs itself at 8 am", [["Set it once", 0], ["It runs on its own", 12], ["Report lands on your phone", 38]]],
    build: ["Describe an app in English, Claude builds it", [["Describe it in one line", 0], ["Claude builds the app", 20], ["Dealers check and order", 46]]]
  };
  function story(key) {
    var st = STORY[key];
    if (!st) return ["", ""];
    return ['<div class="vz-what">' + st[0] + "</div>",
      '<ol class="vz-steps">' + st[1].map(function (c, i) {
        return '<li><b>' + (i + 1) + '</b><span>' + c[0] + '</span><i class="vz-st-hl ' + A("o", c[1]) + '" data-n="' + (i + 1) + '"></i></li>';
      }).join("") + "</ol>"];
  }

  function mount(el, key, theme, label, html) {
    if (!el) return el;
    if (el.classList) el.classList.add("viz");
    var s = story(key);
    el.innerHTML = '<div class="vz vz-' + key + " " + theme + '" role="img" aria-label="' + label + '">' + s[0] + html + s[1] + "</div>";
    return el;
  }

  // 1. Next-word guessing
  function cand(word, pct, s, winAt) {
    return '<div class="vz-cand' + (winAt ? " is-win" : "") + " " + A("f", s) + '">' +
      (winAt ? '<em class="vz-winbg ' + A("p", winAt) + '"></em>' : "") +
      "<b>" + word + '</b><span class="vz-track"><i class="' + A("g", s + 4) + '" style="--w:' + pct + '%"></i></span>' +
      '<span class="vz-pct ' + A("o", s + 12) + '">' + pct + "%</span></div>";
  }
  function auto(el) {
    var fly = ' style="--fy:3.4em;--fs:1.2"';
    return mount(el, "auto", "vz-dark vz-glow", "AI writes by guessing the next word: order 62%, time 23%, patience 9%.",
      '<div class="vz-auto-top"><span class="vz-dots"><i></i><i></i><i></i></span><span class="vz-lab">WhatsApp · draft</span></div>' +
      '<div class="vz-auto-msg"><div class="vz-bub vz-me vz-key">Thank you for your ' +
        '<span class="vz-cw ' + A("x", 36) + '"><i class="vz-caret"></i></span>' +
        '<span class="vz-wd ' + A("f", 36) + '"' + fly + '><em class="vz-flash ' + A("x", 44) + '"></em>order.' +
          '<span class="vz-cw ' + A("x", 76) + '"><i class="vz-caret"></i></span></span> ' +
        '<span class="vz-wd ' + A("f", 76) + '"' + fly + '><em class="vz-flash ' + A("x", 84) + '"></em>We<i class="vz-caret"></i></span>' +
      "</div></div>" +
      '<div><span class="vz-lab">Next word?</span><div class="vz-stack">' +
        '<div class="vz-cands ' + A("x", 48) + '">' + cand("order", 62, 0, 28) + cand("time", 23, 4) + cand("patience", 9, 8) + "</div>" +
        '<div class="vz-cands ' + A("o", 52) + '">' + cand("We", 48, 52, 72) + cand("Your", 27, 56) + cand("Please", 12, 60) + "</div>" +
      "</div></div>");
  }

  // 2. Tokens and chat memory
  function tokens(el) {
    var words = ["Please", "send", "the", "GST", "invoice", "for", "order", "#", "4471"];
    var chips = words.map(function (w, i) { return '<span class="vz-tok ' + (i % 2 ? "b" : "a") + " " + A("p", i * 4) + '">' + w + "</span>"; }).join("");
    var bubbles = "";
    for (var i = 0; i < 5; i++) {
      bubbles += '<div class="vz-skb ' + (i % 2 ? "r" : "l") + " " + A("f", 40 + i * 4) + '"><div' + (i < 2 ? ' class="vz-forget"' : "") + "><i></i><i></i></div></div>";
    }
    return mount(el, "tokens", "vz-dark", "A message splits into 9 tokens. Chat memory fills to 92% and the start is forgotten. Fix: new chat plus summary.",
      '<div class="vz-card"><div class="vz-rowsb"><span class="vz-lab">How AI reads it</span><span class="vz-lab vz-o ' + A("o", 36) + '">9 tokens</span></div>' +
        '<div class="vz-chips vz-key">' + chips + "</div></div>" +
      '<div class="vz-tk-row">' +
        '<div class="vz-card vz-tk-chat"><span class="vz-lab">Chat</span>' + bubbles + '<span class="vz-forgot ' + A("f", 68) + '">forgetting the start…</span></div>' +
        '<div class="vz-card vz-tk-mem"><span class="vz-lab">Memory used</span><b class="vz-big vz-num vz-tk-n"></b>' +
          '<span class="vz-track"><i class="vz-tk-fill"></i></span>' +
          '<span class="vz-pill ' + A("p", 76) + '"><i class="vz-ring"></i>New chat + summary</span></div>' +
      "</div>");
  }

  // 3. AI is blind to what you don't show it
  function tog(label, at) {
    return '<div class="vz-tg"><span class="vz-tog"><i class="' + A("o", at) + '"></i><b class="' + A("k", at) + '"></b></span>' + label + "</div>";
  }
  function receipt(name, total) {
    return '<div class="vz-rcpt"><b>TAX INVOICE</b>' + (name ? "<span>" + name + "</span>" : "") + "<i></i><i></i><i></i><strong>" + total + "</strong></div>";
  }
  function blind(el) {
    return mount(el, "blind", "vz-dark vz-glow", "Turn on Search and Thinking and attach the bill photo, and the AI can see: rate is 120 rupees above your PO.",
      '<div class="vz-bl-top"><div class="vz-eye"><svg viewBox="0 0 96 64" aria-hidden="true">' +
          '<path class="lid dim" d="M6 32C22 8 74 8 90 32 74 56 22 56 6 32z"/><g class="' + A("x", 58) + '"><path class="lid" d="M10 30c14 14 62 14 76 0"/><path class="lid" d="M24 40l-4 7M48 44v8M72 40l4 7"/></g>' +
          '<g class="' + A("o", 58) + '"><path class="white" d="M6 32C22 8 74 8 90 32 74 56 22 56 6 32z"/>' +
            '<g class="vz-iris"><circle cx="48" cy="32" r="14" fill="#F96900"/><circle cx="48" cy="32" r="6" fill="#161616"/><circle cx="52" cy="28" r="2.4" fill="#fff"/></g></g>' +
        '</svg><div class="vz-fold vz-gone"></div></div>' +
        '<div class="vz-bl-tg">' + tog("Search", 16) + tog("Thinking", 28) + "</div></div>" +
      '<div class="vz-card vz-comp"><div class="vz-key ' + A("t", 0) + '">Check this bill against our PO. Is the rate right?</div>' +
        '<div class="vz-tilt"><div class="' + A("f", 40) + '" style="--fx:2.5em;--fy:0;--fs:.9">' + receipt("Shree Steels", "₹2,84,380") + "</div></div></div>" +
      '<div class="vz-bub vz-ai vz-key vz-bl-ans ' + A("f", 66) + '">Rate is <strong>₹120</strong> above your PO</div>');
  }

  // 4. The 4-line success brief
  function brief(el) {
    var rows = [
      ["What and how long", "A WhatsApp message, 4 lines"],
      ["How the reader reacts", "Replies today with a payment date"],
      ["It does NOT sound like", "A bank notice or a threat"],
      ["Success means", ""]
    ];
    var html = rows.map(function (r, i) {
      var s = i * 12, v = i === 3
        ? '<span class="vz-br-hl"><em class="' + A("g", 56) + '"></em>₹3.2 lakh received by Friday</span>'
        : r[1];
      return '<div class="vz-br-row"><span class="' + A("f", s) + '">' + r[0] + "</span>" + chk(A("p", s + 16)) +
        '<span class="vz-br-v vz-key ' + A("t", s + 4) + '">' + v + "</span></div>";
    }).join("");
    return mount(el, "brief", "vz-light vz-glow", "A four-line success brief, ending with: 3.2 lakh rupees received by Friday.",
      '<span class="vz-lab">Success brief</span><div class="vz-br-rows">' + html + "</div>");
  }

  // 5. Make the AI ask you first
  function context(el) {
    return mount(el, "context", "vz-dark vz-glow", "The AI asks three questions before writing, gets the answers, then can write it.",
      '<div class="vz-bub vz-me ' + A("f", 0) + '">Write our Diwali offer for dealers. Ask me what’s missing first.</div>' +
      '<div class="vz-ctx-ai"><div class="' + A("o", 6) + '"><div class="vz-typing ' + A("x", 14) + '"><span class="vz-dots"><i></i><i></i><i></i></span></div></div>' +
        '<div class="vz-bub vz-ai ' + A("f", 16) + '"><b>Before I start, 3 quick questions</b><ol class="vz-ctx-q">' +
          '<li class="' + A("f", 24) + '"><b>1</b>Discount, on which products?</li>' +
          '<li class="' + A("f", 32) + '"><b>2</b>Owners or their sales staff?</li>' +
          '<li class="' + A("f", 40) + '"><b>3</b>When does it end?</li></ol></div></div>' +
      '<div class="vz-bub vz-me ' + A("p", 52) + '">8% on cement · owners · ends 5 Nov</div>' +
      '<div class="vz-ctx-ok vz-key ' + A("f", 66) + '">' + chk() + "Now I can write it</div>");
  }

  // 6. One AI picks apart the other
  function battle(el) {
    var lines = [
      ["Open a 2nd warehouse in Hosur", "No cash for the 4-month ramp-up", 20],
      ["Start in March", "March is your slowest month", 36],
      ["Demand is strong. Go ahead.", "It just agreed. No downside checked.", 52]
    ];
    var html = lines.map(function (l) {
      return '<div class="vz-bt-l"><span class="vz-bt-t vz-key">' + l[0] + '<i class="vz-strike ' + A("g", l[2]) + '"></i></span>' +
        '<em class="vz-flag ' + A("f", l[2] + 8) + '">' + ic("flag") + l[1] + "</em></div>";
    }).join("");
    return mount(el, "battle", "vz-dark vz-glow", "A second AI reviews the first AI's plan and finds 3 flaws.",
      '<div class="vz-card vz-white vz-bt-a"><span class="vz-lab">AI 1 · the plan</span>' + html + "</div>" +
      '<div class="vz-card vz-bt-b"><div class="vz-bt-who"><span class="vz-av">AI 2</span>Review<span class="vz-dots"><i></i><i></i><i></i></span></div>' +
        '<div class="vz-bt-n"><span class="vz-odo"><span><i>0</i><i>1</i><i>2</i><i>3</i></span></span>flaws found</div></div>');
  }

  // 7. Voice note to action list
  function voice(el) {
    var hs = [.35, .6, .9, .55, .3, .7, 1, .8, .45, .25, .5, .85, .65, .4, .75, .95, .6, .3, .45, .7, .9, .5, .35, .6, .8, .4, .25, .55];
    var bars = hs.map(function (h) { return '<i style="--h:' + h + '"></i>'; }).join("");
    var rows = [
      ["Raise dealer margin 1%", "R", "Ravi", "Fri", ""],
      ["Send price list", "M", "Meena", "Mon", ""],
      ["Call Kaveri Homes", "Y", "You", "Today", " now"]
    ].map(function (r, i) {
      return '<div class="vz-tr ' + A("f", 48 + i * 8) + '"><b>' + r[0] + '</b><span class="vz-who"><i>' + r[1] + "</i>" + r[2] +
        '</span><span class="vz-date' + r[4] + '">' + r[3] + "</span></div>";
    }).join("");
    return mount(el, "voice", "vz-light vz-glow", "A 42-second Kannada voice note becomes three actions with owners and dates.",
      '<div class="vz-vn"><span class="vz-play">' + ic("play") + '</span><div class="vz-wave"><div>' + bars + '</div><div class="on">' + bars + "</div></div>" +
        '<div class="vz-vn-meta"><span class="vz-time"></span><span class="vz-lang">ಕನ್ನಡ</span></div></div>' +
      '<div class="vz-vo-mid ' + A("o", 38) + '">' + ic("star") + "Actions</div>" +
      '<div class="vz-tbl"><div class="vz-tr h ' + A("f", 42) + '"><span class="vz-lab">Decision</span><span class="vz-lab">Owner</span><span class="vz-lab" style="text-align:right">Date</span></div>' + rows + "</div>");
  }

  // 8. Bill photos to a sheet
  function photo(el) {
    var data = [
      ["Shree Steels", "12 Nov", "₹2,84,380", "18%", 12],
      ["Kaveri Cement", "14 Nov", "₹96,200", "28%", 28],
      ["Raju Transport", "15 Nov", "₹18,500", "5%", 44]
    ];
    var pile = data.map(function (d, i) {
      return '<div class="vz-ph-slot r' + (i + 1) + '"><div class="' + A("f", i * 4) + '" style="--fy:-28px;--fs:1.08"><div style="position:relative">' +
        chk("vz-ph-ok " + A("p", d[4] + 10)) +
        '<div class="vz-rcpt"><b>INVOICE</b><i></i><i></i><i></i><strong>' + d[2] + '</strong><span class="vz-scan ' + A("s", d[4]) + '"></span></div></div></div></div>';
    }).join("");
    var rows = data.map(function (d) {
      return '<div class="vz-sr ' + A("f", d[4] + 10) + '" style="--fx:-12px;--fy:0"><b>' + d[0] + "</b><span>" + d[1] + "</span><span>" + d[2] + "</span><span>" + d[3] + "</span></div>";
    }).join("");
    return mount(el, "photo", "vz-dark vz-glow vz-ph", "Three bill photos are read into a sheet: vendor, date, amount and GST.",
      '<div class="vz-ph-pile">' + pile + "</div>" +
      '<div class="vz-card vz-sheet"><div class="vz-sr h"><span>Vendor</span><span>Date</span><span>Amount</span><span>GST</span></div>' + rows + "</div>");
  }

  // 9. about-my-business.md read by every chat
  function aboutme(el) {
    var md = [
      ["# What we do", "Steel and cement, Bengaluru. 180 dealers."],
      ["# Who buys", "Builders. Price-sensitive, loyal."],
      ["# How we talk", "Warm, short, Kannada or English."]
    ].map(function (m, i) {
      return '<b class="' + A("f", i * 16) + '">' + m[0] + '</b><div class="' + A("t", i * 16 + 4) + '">' + m[1] + "</div>";
    }).join("");
    var chats = ["Quote for Suresh", "Diwali offer", "Payment reminder"].map(function (c, i) {
      return '<div class="vz-ab-c ' + A("f", 40 + i * 4) + '" style="--fx:14px;--fy:0"><span>' + c + '</span><em class="' + A("p", 56 + i * 6) + '">read your file ' + ic("check") + "</em></div>";
    }).join("");
    return mount(el, "aboutme", "vz-dark vz-glow", "Write about-my-business.md once; every new chat reads it.",
      '<div class="vz-2col"><div class="vz-win"><div class="vz-wbar"><i></i><i></i><i></i><span>about-my-business.md</span></div><div class="vz-md">' + md + "</div></div>" +
      '<div class="vz-ab-chats"><span class="vz-lab">Every new chat</span>' + chats + "</div></div>");
  }

  // 10. Connectors: switch on only what the task needs
  function connect(el) {
    var apps = [
      ["Gmail", "mail", 17, 17, 10],
      ["Drive", "drive", 83, 17, 30],
      ["Sheets", "sheet", 17, 50, 0],
      ["Calendar", "cal", 83, 50, 0],
      ["WhatsApp", "chat", 17, 83, 0],
      ["Files", "file", 83, 83, 0]
    ];
    var wires = "", chips = "", pkts = "";
    apps.forEach(function (a) {
      var on = a[4] > 0, d = "M" + a[2] + " " + a[3] + "L50 50";
      wires += '<path class="vz-wire off" d="' + d + '"/>';
      if (on) {
        wires += '<path class="vz-wire on ' + A("d", a[4] + 4) + '" pathLength="1" d="' + d + '"/>';
        var v = "--x1:" + a[2] + "%;--y1:" + a[3] + "%;--x2:50%;--y2:50%";
        pkts += '<div class="vz-gone ' + A("o", a[4] + 14) + '"><i class="vz-pkt" style="' + v + '"></i><i class="vz-pkt back" style="' + v + '"></i></div>';
      }
      chips += '<div class="vz-app ' + (on ? "on" : "off") + '" style="--x:' + a[2] + "%;--y:" + a[3] + '%"><div>' + ic(a[1]) +
        (on ? '<span class="vz-tog"><i class="' + A("o", a[4]) + '"></i><b class="' + A("k", a[4]) + '"></b></span>'
            : '<span class="vz-st">Off</span>') +
        "</div><b>" + a[0] + "</b></div>";
    });
    return mount(el, "connect", "vz-dark vz-glow", "Only Gmail and Drive are switched on and connected to Claude; the other apps stay off.",
      '<div class="vz-cn-stage"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + wires + "</svg>" + pkts + chips +
      '<div class="vz-hub"><i class="vz-ring"></i>' + ic("spark") + "Claude</div></div>");
  }

  // 11. Skills: write once, use forever
  function skills(el) {
    var drafts = [
      ["Warm", "Namaskara Suresh ji! 20 cartons ready.", "w"],
      ["Direct", "20 cartons pending. Pay by Friday?", "d"],
      ["Last try", "Final call: 20 cartons held till Sat.", "l"]
    ].map(function (d, i) {
      return '<div class="vz-dr-' + d[2] + '"><div class="vz-draft ' + A("p", 40 + i * 8) + '"><span>' + d[0] + "</span>" + d[1] + "</div></div>";
    }).join("");
    return mount(el, "skills", "vz-light vz-glow", "A saved skill, /follow-up-prequate, turns one short command into three WhatsApp drafts. Write once, use forever.",
      '<div class="vz-2col"><div class="vz-sk-l">' +
        '<div class="vz-recipe ' + A("f", 0) + '"><div class="vz-recipe-ring ' + A("x", 40) + '"><i class="' + A("p", 32) + '"></i></div>' +
          '<div class="vz-recipe-h"><b>/follow-up-prequate</b><span>Skill</span></div><ol>' +
          '<li class="' + A("f", 4) + '"><b>1</b>Check what’s pending</li><li class="' + A("f", 8) + '"><b>2</b>Use our warm tone</li><li class="' + A("f", 12) + '"><b>3</b>Draft 3 versions</li></ol></div>' +
        '<div class="vz-input"><span class="' + A("t", 18) + '"><b>/follow-up</b> Suresh, 20 cartons</span><span class="vz-cw ' + A("o", 30) + '"><i class="vz-caret"></i></span></div>' +
      '</div><div class="vz-drafts">' + drafts + "</div></div>" +
      '<div class="vz-sk-msg ' + A("f", 66) + '">Write once. <span class="vz-serif">Use forever.</span></div>');
  }

  // 12. Cowork: give it a folder, not a chat
  function cowork(el) {
    var late = { 3: 1, 9: 1, 14: 1, 22: 1, 27: 1, 35: 1 }, tiles = "";
    for (var i = 0; i < 40; i++) {
      tiles += '<i class="vza vzF-' + (6 + i) + '" style="--c:' + (late[i] ? "#F96900" : "rgba(242,240,234,.42)") + '"></i>';
    }
    var rows = [
      ["Ravi Constructions", "₹4.2L", '<span class="vz-late">62 days · drafted</span>'],
      ["Sai Builders", "₹1.8L", '<span class="vz-paid">Paid</span>'],
      ["Metro Infra", "₹6.5L", '<span class="vz-late">48 days · drafted</span>'],
      ["Kaveri Homes", "₹0.9L", '<span class="vz-paid">Paid</span>']
    ].map(function (r, i) {
      return '<div class="vz-xr ' + A("f", 14 + i * 10) + '"><span>' + r[0] + "</span><span>" + r[1] + "</span>" + r[2] + "</div>";
    }).join("");
    return mount(el, "cowork", "vz-dark vz-glow", "The AI works through a folder of 40 invoices and builds a sheet: 6 overdue, 6 follow-ups ready, in 15 minutes.",
      '<div class="vz-cw-body"><div class="vz-card"><span class="vz-lab" style="display:flex;align-items:center;gap:6px">' + ic("folder") + "Invoices · Nov · 40</span>" +
        '<div class="vz-cw-grid">' + tiles + "</div></div>" +
        '<div class="vz-cw-mid">' + ic("arrow") + "</div>" +
        '<div class="vz-card vz-xl"><span class="vz-lab">' + ic("sheet") + "invoices-by-client.xlsx</span>" +
          '<div class="vz-xr h"><span>Client</span><span>Due</span><span>Status</span></div>' + rows + "</div></div>" +
      '<div class="vz-cw-foot ' + A("f", 58) + '"><span><b>6</b>overdue</span><span><b>6</b>follow-ups ready</span><span><b>15</b>min</span></div>');
  }

  // 13. Scheduled tasks while you're away
  function computer(el) {
    return mount(el, "computer", "vz-dark vz-glow", "At 8 am a scheduled task writes the daily sales report and sends it to your phone. Net banking and the password manager stay blocked.",
      '<div class="vz-cp-top"><div class="vz-clock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' +
          '<circle cx="12" cy="12" r="9.5"/><path class="vz-hand h" d="M12 12V8"/><path class="vz-hand" d="M12 12h4.5" stroke="#F96900"/></svg>' +
          '<div class="vz-cp-time"><span class="vz-stack"><span class="' + A("x", 8) + '">7:59</span><span class="' + A("f", 8) + '" style="--fy:-.4em">8:00</span></span><small>am</small></div></div>' +
        '<div class="vz-card vz-lock ' + A("f", 0) + '"><span class="vz-lab">Blocked</span><div>' + ic("lock") + "Net banking</div><div>" + ic("lock") + "Password manager</div></div></div>" +
      '<div class="vz-card vz-task"><div><b>Daily sales report</b><small>Every weekday · 8:00 am</small></div>' +
        '<span class="vz-stack"><span class="vz-sched ' + A("x", 12) + '">Scheduled</span>' +
          '<span class="vz-prog ' + A("o", 12) + '"><span class="' + A("x", 28) + '" style="display:block"><span class="vz-track"><i class="' + A("g", 14) + '"></i></span></span></span>' +
          '<span class="vz-done ' + A("p", 30) + '">' + ic("check") + "Done</span></span></div>" +
      '<div class="vz-notif ' + A("f", 38) + '" style="--fy:-18px"><span class="vz-notif-ic">' + ic("trend") + "</span><div><small><span>Daily sales report</span><span>now</span></small>" +
        "<div class=\"vz-np\">Sales yesterday <strong>₹4.6 lakh</strong>, 3 dealers slowed down</div></div></div>");
  }

  // 14. Build an app from one sentence
  function build(el) {
    var items = [
      ["UltraTech cement", "ok", "420 in stock"],
      ["TMT bar 12 mm", "lo", "Low · 18"],
      ["Binding wire", "no", "Out"]
    ].map(function (r, i) {
      return '<div class="vz-ar ' + A("f", 32 + i * 4) + '"><span>' + r[0] + '</span><span class="vz-badge ' + r[1] + '">' + r[2] + "</span></div>";
    }).join("");
    function u(w, s) { return '<span class="vz-u">' + w + '<i class="' + A("g", s) + '"></i></span>'; }
    return mount(el, "build", "vz-light vz-glow", "One plain-English sentence becomes a small dealer app: search, stock badges and an Order button.",
      '<div class="vz-2col"><div class="vz-bd-p"><div class="vz-prompt vz-key"><span style="display:block" class="' + A("t", 0) + '">Make me a simple app where ' + u("dealers", 12) + " " + u("check stock", 16) + " and " + u("order", 20) + "</span></div>" +
        '<div class="vz-building ' + A("o", 20) + '">' + ic("star") + "Building your app</div></div>" +
      '<div class="vz-appui"><div class="vz-ah ' + A("f", 24) + '">Dealer stock<i></i></div>' +
        '<div class="vz-as ' + A("f", 28) + '">' + ic("search") + "Search cement, TMT…</div>" + items +
        '<div class="vz-btn ' + A("p", 46) + '"><div><span class="vz-stack"><span class="' + A("x", 66) + '">Order</span><span class="vz-ok ' + A("o", 68) + '">' + ic("check") + "Order placed</span></span></div></div>" +
        '<span class="vz-cur"><svg viewBox="0 0 24 24" aria-hidden="true">' + I.cursor + "</svg></span></div></div>");
  }

  window.GAVS_VIZ = {
    auto: auto, tokens: tokens, blind: blind, brief: brief, context: context, battle: battle, voice: voice,
    photo: photo, aboutme: aboutme, connect: connect, skills: skills, cowork: cowork, computer: computer, build: build
  };
})();
