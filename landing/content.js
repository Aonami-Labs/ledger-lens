// content.js — the single source of truth for this product one-pager.
// Edit these values to change the page. main.js renders everything from here.
export const ORG = "Aonami-labs";

export const content = {
  slug: "ledger-lens",
  name: "Ledger Lens",
  status: "live", // "live" | "in-progress" | "featured"
  tags: ["Expense categorization", "Startup books", "Local-first", "BYOK AI"],
  repo: "Aonami-labs/ledger-lens",

  hero: {
    tagline: "Messy exports in. Clean books out.",
    subhead:
      "Ledger Lens turns bank-statement exports and receipts into categorised, accountant-ready books — every transaction tagged, deduped, and explained. Rules do the obvious work offline; AI only fills the gaps.",
  },

  // The ACCESS button. url:null => renders a disabled "Coming soon".
  primaryCta: { label: "Launch Ledger Lens", url: "https://ledger-lens.aonamitech.com" },

  // The GITHUB button. Defaults to https://github.com/{ORG}/{slug} if omitted.
  githubUrl: "https://github.com/Aonami-labs/ledger-lens",

  problem:
    "Startup books are a pile of CSV exports, PDF receipts, and half-remembered merchants. Categorising it by hand is slow — and black-box tools just guess, with no way to see why.",

  how: [
    {
      step: "01",
      title: "Drop your exports",
      text:
        "Upload bank statements (CSV / XLSX) and receipts (PDF / image). Everything is parsed locally in your browser — nothing is uploaded.",
    },
    {
      step: "02",
      title: "Rules categorise, you review",
      text:
        "A deterministic engine tags known merchants offline and shows why — rule, AI, or manual. Every category is editable, and your corrections are remembered.",
    },
    {
      step: "03",
      title: "Export accountant-ready books",
      text:
        "Get a categorised ledger and a category summary as clean CSVs, plus a reusable rules.json of your corrections for next time.",
    },
  ],

  features: [
    {
      title: "Rules-first — free and offline",
      text:
        "Known merchants are categorised by a local rules engine. No key, no cost, no data leaving your machine.",
    },
    {
      title: "AI only for the remainder",
      text:
        "Bring your own key — Anthropic, OpenAI, Google, or Groq. The AI classifies only what the rules couldn't, and never touches amounts.",
    },
    {
      title: "Audit-grade, never a black box",
      text:
        "Every row shows its basis: which rule fired, the AI's confidence, or your manual override.",
    },
    {
      title: "Receipts reconciled",
      text:
        "PDF and image receipts are matched to their statement line by amount and date, so they enrich a row instead of duplicating it.",
    },
    {
      title: "Dedupe + multi-currency",
      text:
        "Overlapping exports are de-duplicated automatically. Read totals in ₹ or $.",
    },
    {
      title: "Corrections that stick",
      text:
        "Fix a category once and it's remembered across rows and re-imports — exportable as rules.json.",
    },
  ],

  audience:
    "Built for early-stage founders and operators who close their own books before handing clean files to an accountant.",

  trust: [
    "MIT licensed — fork it, audit it, run it.",
    "BYOK — your AI key lives in your browser, sent only to the provider you choose.",
    "Runs locally — statements and receipts are parsed in-browser; nothing is uploaded.",
    "Review before filing — not accounting advice.",
  ],

  faqs: [
    {
      q: "Do I need an API key?",
      a: "No. The rules engine categorises known merchants offline, for free. A key only unlocks the AI remainder for ambiguous rows and reading image receipts.",
    },
    {
      q: "Which AI providers are supported?",
      a: "Anthropic, OpenAI, Google Gemini, and Groq. You bring your own key and pick the model; it's stored in your browser, never on a server.",
    },
    {
      q: "Where does my financial data go?",
      a: "Nowhere by default. CSV, XLSX, and PDF files are parsed locally in your browser. Only ambiguous text rows — merchant and description, never amounts — are sent to your chosen AI provider, and only when you click categorise.",
    },
    {
      q: "What do I get out?",
      a: "A categorised ledger CSV, a category-summary CSV, and a rules.json of your remembered corrections that you can re-import next session.",
    },
    {
      q: "Is this accounting advice?",
      a: "No. Ledger Lens speeds up categorisation so you can review before filing. It isn't a substitute for an accountant.",
    },
  ],

  image: null, // "hero.jpg" under /public, or null => on-brand gradient fallback
};
