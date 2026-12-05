/* The questions every visitor can answer, in one place: the "Open in my AI" flow asks them (js/myai.js), the admin
   labels the results (js/admin.js) and the public India MSME AI Pulse adds them up (api/pulse.js). Each answer is one
   anonymous row in gavs_live_votes (poll, a random phone id, choice); no names ever sit next to these answers.
   Choice ids must match ^[a-z0-9-]{1,24}$ (the vote function refuses anything else). */
(function (root) {
  var S = {
    // the order the Pulse reports them in
    order: ["want", "p-alloc", "value", "p-sector", "p-team", "p-stage", "p-govt", "p-work", "bet"],
    polls: {
      want: {short: "What AI should do first", q: "What should AI do first for your business?", opts: [
        ["sell", "Sell more", "Chase every lead"], ["paid", "Get paid faster", "Dues collected"], ["time", "Save my team's time", "Less repeat work"],
        ["market", "Marketing on autopilot", "Posts, ads, catalogues"], ["numbers", "Numbers I can trust", "Every Monday"],
        ["service", "Answer customers 24x7", "In their language"], ["other", "Other", "Tell us"]]},
      "p-alloc": {short: "Money they'd put in this month", q: "How much are you willing to put towards it this month?", opts: [
        ["zero", "Nothing yet", "Show me first"], ["10k", "Up to ₹10,000", "Try a tool"], ["50k", "₹10,000 to ₹50,000", "One workflow"],
        ["2l", "₹50,000 to ₹2 lakh", "A real project"], ["10l", "₹2 lakh to ₹10 lakh", "Several teams"], ["10l-plus", "Over ₹10 lakh", "The whole company"]]},
      value: {short: "What they value most", q: "What do you value most from AI?", opts: [
        ["roi", "The ROI in rupees", "What I get back"], ["economics", "AI economics", "What it costs, what it saves"], ["hours", "Hours back", "Every week"],
        ["growth", "Growth without hiring", "Same team, more output"], ["agents", "Running on agents", "Work that runs itself"], ["other", "Other", "Tell us"]]},
      "p-sector": {short: "Their sector", q: "What does your business do?", opts: [
        ["mfg", "Manufacturing", ""], ["trade", "Trading and distribution", ""], ["retail", "Retail and D2C", ""], ["services", "Professional services", ""],
        ["food", "Food and hospitality", ""], ["health", "Healthcare and pharma", ""], ["edu", "Education", ""], ["tech", "Tech and IT", ""],
        ["realty", "Real estate and construction", ""], ["other", "Something else", ""]]},
      "p-team": {short: "Team size", q: "How big is your team?", opts: [["s", "Up to 10", ""], ["m", "11 to 50", ""], ["l", "51 to 200", ""], ["xl", "200+", ""]]},
      "p-stage": {short: "Where they are with AI", q: "Where are you with AI today?", opts: [
        ["none", "Not started", "Curious"], ["trying", "Trying ChatGPT or similar", "On my own"], ["one", "Using it in one workflow", "It works"],
        ["many", "Using it across the business", "Several teams"], ["building", "Building AI products to sell", "An AI entrepreneur"]]},
      "p-govt": {short: "What they want from government", q: "What would help you most from government?", opts: [
        ["subsidy", "Subsidy for AI tools", "Lower the cost"], ["training", "Training for my team", "Skills, not slides"], ["lang", "AI in Indian languages", "For my staff and customers"],
        ["credit", "Loans for AI projects", "Easy credit"], ["compute", "Cheaper compute and data", "To build my own"], ["rules", "Clear rules on data and AI", "What's allowed"]]},
      "p-work": {short: "Where their work lives", q: "Where does your work live today?", multi: true, opts: [
        ["whatsapp", "WhatsApp", ""], ["excel", "Excel or Sheets", ""], ["tally", "Tally", ""], ["paper", "Paper registers", ""], ["erp", "An ERP or CRM", ""]]},
      bet: {short: "Their one bet", q: "If AI could fix one part of your business, which one?", opts: [
        ["sales", "Sales follow-up", "Every lead chased"], ["marketing", "Marketing", "Posts, ads, catalogues"], ["cash", "Collections", "Cash in on time"],
        ["service", "Customer service", "Answers at 11 pm"], ["ops", "Operations", "Orders, stock, dispatch"], ["reports", "Monday numbers", "One page, every week"],
        ["people", "Hiring and HR", "Find, train, keep"], ["schemes", "Government schemes", "Money you're owed"], ["other", "Other", "Tell us below"]]}
    }
  };
  if (typeof module === "object" && module.exports) module.exports = S; else root.GAVS_SURVEY = S;
})(typeof self !== "undefined" ? self : this);
