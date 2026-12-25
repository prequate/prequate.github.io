/* The questions every visitor can answer, in one place: the "Open in my AI" flow asks them (js/myai.js), the admin
   labels the results (js/admin.js) and the public India MSME AI Pulse adds them up (api/pulse.js). Each answer is one
   anonymous row in gavs_live_votes (poll, a random phone id, choice); no names ever sit next to these answers.
   Choice ids must match ^[a-z0-9-]{1,24}$ (the vote function refuses anything else). */
(function (root) {
  var S = {
    // the order the Pulse reports them in
    order: ["want", "p-alloc", "p-sector", "p-team", "p-stage", "p-govt", "p-work", "bet"],
    polls: {
      want: {short: "What AI should do first", q: "What should AI do first?", opts: [
        ["sell", "Sell more", ""], ["paid", "Get paid faster", ""], ["time", "Save time", ""], ["service", "Answer customers", ""], ["other", "Other", ""]]},
      "p-alloc": {short: "Money they'd put in this month", q: "How much can you spend on AI this month?", opts: [
        ["zero", "Nothing yet", ""], ["10k", "Up to ₹10,000", ""], ["50k", "₹10,000 to ₹50,000", ""], ["50k-plus", "Over ₹50,000", ""]]},
      "p-sector": {short: "Their sector", q: "What does your business do?", opts: [
        ["mfg", "I make things", ""], ["trade", "I buy and sell", ""], ["services", "I give a service", ""], ["other", "Something else", ""]]},
      "p-team": {short: "Team size", q: "How many people work for you?", opts: [["s", "Up to 10", ""], ["m", "11 to 50", ""], ["l", "51 to 200", ""], ["xl", "Over 200", ""]]},
      "p-stage": {short: "Where they are with AI", q: "How much do you use AI today?", opts: [
        ["none", "Not yet", ""], ["trying", "I try it myself", ""], ["one", "For one job", ""], ["many", "Across the business", ""]]},
      "p-govt": {short: "What they want from government", q: "What help do you want from the government?", opts: [
        ["subsidy", "Help with the cost", ""], ["training", "Training for my team", ""], ["lang", "AI in my language", ""], ["credit", "Easy loans", ""]]},
      "p-work": {short: "Where their work lives", q: "Where do you keep your work today?", multi: true, opts: [
        ["whatsapp", "WhatsApp", ""], ["excel", "Excel or Sheets", ""], ["tally", "Tally", ""], ["paper", "Paper registers", ""]]},
      bet: {short: "Their one bet", q: "If AI could fix one part of your business, which one?", opts: [
        ["sales", "Sales", ""], ["cash", "Getting paid", ""], ["service", "Customers", ""], ["reports", "Weekly numbers", ""], ["other", "Other", ""]]}
    }
  };
  if (typeof module === "object" && module.exports) module.exports = S; else root.GAVS_SURVEY = S;
})(typeof self !== "undefined" ? self : this);
