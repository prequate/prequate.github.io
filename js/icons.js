/* One drawn picture beside every answer, so a reader who struggles with English can still pick (owner, 8 Dec).
   Line icons in the house style (24 grid, 1.5 stroke, round ends, currentColor); emoji were dropped because every phone draws them differently.
   PQ_ICON(label, value) gives the glyph name for a choice, or "" when none is set; qa/v3/plain-test.mjs fails on "".
   PQ_ICON.html(label) gives the inline <svg>, or "". Answers that mean the same thing share one drawing. */
(function (root) {
  var R = 9, C = '<circle cx="12" cy="12" r="9"/>', DOT = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="1.3" fill="currentColor" stroke="none"/>'; };
  /* time: a clock face with the share of the day filled in (h of 12) */
  function clock(h) { var a = h * Math.PI / 6, x = (12 + R * Math.sin(a)).toFixed(2), y = (12 - R * Math.cos(a)).toFixed(2);
    return C + (h >= 12 ? '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".3" stroke="none"/>' : '<path d="M12 12V3A9 9 0 ' + (h > 6 ? 1 : 0) + ' 1 ' + x + " " + y + 'z" fill="currentColor" fill-opacity=".3" stroke="none"/>') + '<path d="M12 12V6.5M12 12L' + x + " " + y + '"/>'; }
  /* how much: four rising bars, the first n filled */
  function bars(n) { var s = ""; for (var i = 0; i < 4; i++) s += '<rect x="' + (3.6 + i * 4.6) + '" y="' + (16 - i * 4) + '" width="3" height="' + (4 + i * 4) + '" rx=".6"' + (i < n ? ' fill="currentColor"' : ' stroke-opacity=".35"') + "/>"; return s; }
  /* when: a calendar page with the day marked */
  function cal(mark) { return '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>' + mark; }
  var G = {
    yes: C + '<path d="M8 12.5l2.7 2.7L16 9.5"/>',
    no: C + '<path d="M9 9l6 6M15 9l-6 6"/>',
    ask: C + '<path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .8-1 1.5v.6M12 16.8v.01"/>',
    ban: C + '<path d="M5.6 5.6l12.8 12.8"/>',
    write: '<path d="M4.5 19.5l1-4.2L15.8 5a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.6L8.7 18.5zM14 6.8l3.2 3.2"/>',
    look: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    sprout: '<path d="M12 20v-8.5M12 11.5C12 8 9.8 5.8 5.5 5.8c0 3.7 2.2 5.7 6.5 5.7zM12 13.5c0-3 2-5 6-5 0 3.1-2 5-6 5zM7.5 20h9"/>',
    tree: '<path d="M12 21v-5.5M12 15.5c-3.9 0-6.5-2.2-6.5-5.3S8.4 3.5 12 3.5s6.5 3.6 6.5 6.7-2.6 5.3-6.5 5.3zM9.5 12.5l2.5 2 2.5-3M8 21h8"/>',
    building: '<path d="M3 20.5h18M5.5 20.5V4h9v16.5M14.5 9.5h4v11M8.5 7.5h1M11 7.5h.5M8.5 11h1M11 11h.5M8.5 14.5h1M11 14.5h.5M8.5 20.5v-2.5h3v2.5"/>',
    city: '<path d="M2.5 20.5h19M4 20.5V10h5v10.5M9 20.5V3.5h7v17M16 20.5V8h4v12.5M11.5 7h2M11.5 10.5h2M11.5 14h2M6 13.5h1M6 17h1M17.5 11.5h1M17.5 15h1"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5"/>',
    people: '<circle cx="9" cy="8.5" r="3"/><path d="M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15.5 5.7a3 3 0 0 1 0 5.6M17.5 14.3c2 .6 3.5 2.4 3.5 5.2"/>',
    case: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3.5 12.5h17M11 12.5v1.5h2v-1.5"/>',
    tool: '<path d="M14.6 4.2a4.5 4.5 0 0 0-4.3 5.9L4.6 15.8a2 2 0 0 0 2.8 2.8l5.7-5.7a4.5 4.5 0 0 0 5.9-4.3l-2.7 2.7-2.6-.6-.6-2.6z"/>',
    up: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    down: '<path d="M3 7l6 6 4-4 8 8M15 17h6v-6"/>',
    shout: '<path d="M3.5 10v4h3l8.5 5V5L6.5 10zM6.5 14l1.2 5h2.6l-1-4.3M18.5 9a3.5 3.5 0 0 1 0 6"/>',
    money: C + '<path d="M9 7.5h6M9 10.5h6M10.2 7.5c3.4 0 3.4 6 0 6H9l5 4"/>',
    coins: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 10v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4M5 14v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4"/>',
    bank: '<path d="M3 9.5L12 4l9 5.5zM5 20h14M3 20.5h18M6.5 10v7.5M10 10v7.5M14 10v7.5M17.5 10v7.5"/>',
    cut: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8.2 8.3L20 17M8.2 15.7L20 7"/>',
    chart: '<path d="M4 4v16h16M8.5 16v-4M12.5 16V8M16.5 16v-6"/>',
    grid: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>',
    paper: '<path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6"/>',
    book: '<path d="M3.5 5.5c2.6-1 5.6-.9 8.5.8 2.9-1.7 5.9-1.8 8.5-.8v13.5c-2.6-1-5.6-.9-8.5.8-2.9-1.7-5.9-1.8-8.5-.8zM12 6.3v13.5"/>',
    chat: '<path d="M4 5.5h16v10.5h-9.5L6 19.5V16H4zM8 9.5h8M8 12.5h5"/>',
    factory: '<path d="M3 20.5V10.5l5 3v-3l5 3v-3l5 3V4h3v16.5zM7 17h2M11.5 17h2"/>',
    cart: '<path d="M3 4.5h2.4l2.2 10.5h10.6l2-7.5H6.2"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>',
    serve: '<path d="M4.5 16.5a7.5 7.5 0 0 1 15 0zM12 9V7M10.3 7h3.4M3 19.5h18"/>',
    learn: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14zM6.5 11.6V16c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-4.4M21.5 9.5v5"/>',
    wait: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4.5 4.5 5.5 4.5 8.5s-4.5 4-4.5 8.5M16.5 3.5c0 4.5-4.5 5.5-4.5 8.5s4.5 4 4.5 8.5"/>',
    gift: '<path d="M4 9.5h16v4H4zM5.5 13.5v7h13v-7M12 9.5v11M12 9.5C10.5 6 7 5.6 7.4 7.9c.3 1.6 4.6 1.6 4.6 1.6zM12 9.5c1.5-3.5 5-3.9 4.6-1.6-.3 1.6-4.6 1.6-4.6 1.6z"/>',
    ai: '<path d="M12 4c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8z"/>',
    a: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M9 16l3-8 3 8M10.1 13.2h3.8"/>',
    b: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M9.5 8h2.8a2 2 0 0 1 0 4H9.5zM9.5 12h3.2a2 2 0 0 1 0 4H9.5z"/>',
    t2: clock(2), t5: clock(5), t10: clock(10), t3: clock(3), t6: clock(6), t9: clock(9), t12: clock(12),
    n1: bars(1), n2: bars(2), n3: bars(3), n4: bars(4),
    week: cal('<path d="M9 14.5l2 2 4-4"/>'), mon: cal(DOT(7.5, 13.5)), mid: cal(DOT(12, 13.5)), end: cal(DOT(16.5, 16.5))
  };
  var L = {
    "yes": "yes", "i'm in": "yes", "yes, got it": "yes", "no": "no", "not sure": "ask", "didn't know": "ask",
    "other": "write", "something else": "write", "type it": "write", "nobody": "ban", "nothing yet": "ban",
    "show me first": "look", "tried it once": "look", "not yet": "sprout", "team uses it a bit": "people", "every week": "week",
    "i try it myself": "person", "for one job": "tool", "across the business": "building",
    "under 2": "t2", "2 to 5": "t5", "5 to 10": "t10", "over 10": "t12", "save time": "t3",
    "under 30 days": "t3", "30 to 60 days": "t6", "60 to 90 days": "t9", "over 90 days": "t12", "still waiting": "wait",
    "0 to 2": "n1", "3 to 5": "n2", "6 to 8": "n3", "all 10": "n4", "a": "a", "b": "b",
    "2x": "n2", "twice as big": "n2", "5x": "n3", "5 times bigger": "n3", "10x": "n4", "10 times bigger": "n4",
    "sales": "up", "sell more": "up", "sales follow-up": "up", "leads go cold": "down", "marketing": "shout", "weekly numbers": "chart",
    "money in": "money", "get paid faster": "money", "getting paid": "money", "chasing payments": "money", "just more profit": "money",
    "help with the cost": "money", "up to ₹10,000": "money", "₹10,000 to ₹50,000": "coins", "over ₹50,000": "bank", "easy loans": "bank", "cut costs": "cut",
    "never, too many forms": "paper", "when the ca tells me": "paper", "tally": "paper", "paper registers": "book", "excel or sheets": "grid",
    "office manager": "case", "whoever is near": "people", "me, the owner": "person", "i do everything myself": "person",
    "monday": "mon", "mid-week": "mid", "month end": "end", "month-end takes days": "end",
    "answer customers": "chat", "customer service": "chat", "customers": "chat", "whatsapp": "chat", "ai in my language": "chat",
    "i make things": "factory", "i buy and sell": "cart", "i give a service": "serve", "training for my team": "learn",
    "up to 10": "person", "11 to 50": "people", "51 to 200": "building", "over 200": "city",
    "under ₹1 crore": "sprout", "₹1 to ₹10 crore": "tree", "₹10 to ₹50 crore": "building", "over ₹50 crore": "city",
    "scale without hiring": "sprout", "grow without hiring": "sprout",
    /* not choices: the gift, room and AI-fix marks on the six function cards (js/gavs.js) */
    "gift": "gift", "room": "people", "ai fix": "ai",
    "claude": "ai", "chatgpt": "ai", "grok": "ai", "perplexity": "ai"
  };
  function PQ_ICON(label) { return L[String(label || "").replace(/<[^>]+>/g, "").replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&amp;/g, "&").trim().toLowerCase()] || ""; }
  /* the markup every renderer puts in front of a choice's words */
  PQ_ICON.html = function (label) { var k = PQ_ICON(label); return k ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + G[k] + "</svg>" : ""; };
  root.PQ_ICON = PQ_ICON;
})(typeof self !== "undefined" ? self : this);
