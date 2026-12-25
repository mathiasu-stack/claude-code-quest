// productTemplates.js — the Chapter 17 "Build Your First Product" catalog.
//
// One source of truth for BOTH the ch17 practical-test template picker
// (ui/test.js) and the in-world Product Lab overlay (play/ui/productLab.js).
// Each template is a real, everyday product the player assembles by pointing
// their Playbook (skills + subagents + MCP + schedule + permissions) at one
// concrete job. Grading is STRUCTURAL (the composite `product` artifact kind):
// the player pastes a real "build kit" and we check it contains several real
// artifact shapes — a genuine multi-part build — not that it ran.
//
// Honest framing (kept in the copy): the player builds the BLUEPRINT + WIRING
// KIT and adapts the delivery channel to what they actually have. WhatsApp is
// an optional stretch everywhere — Telegram / email-to-self / a local file are
// the defaults.
//
// Schema per entry:
//   id          kebab-case unique id (persisted in progress.productsBuilt)
//   name        display name
//   complexity  'easy' | 'medium' | 'hard'  (🟢/🟡/🔴 in the UI)
//   form        one-line form factor ('scheduled agent', 'browser add-on', …)
//   audience    who it helps (non-work-specific by design)
//   blurb       1–2 sentence what-it-does
//   pieces      Playbook pieces it reuses (chips in the UI)
//   kit         one-line of what to paste as the build kit (the grading hint)

window.PRODUCT_TEMPLATES = [
  // ── 🟢 Easy — prove it end-to-end with nothing but a laptop ──────────────
  {
    id: 'kitchen-planner',
    name: 'The Sunday Kitchen Planner',
    complexity: 'easy',
    form: 'weekly plan, or whenever you ask',
    audience: 'households, students, retired people',
    blurb: 'You write down what is in the kitchen, who is eating and what it may cost. It plans the dinners for the week and writes a shopping list in the order of the shelves. It also tells you what has to be eaten soon.',
    pieces: ['skill', 'subagent', 'schedule', 'CLAUDE.md'],
    kit: 'a plan, a skill that plans the meals (SKILL.md), a subagent for the shopping list, the line that starts it every week, and what you like to eat in CLAUDE.md',
  },
  {
    id: 'bill-calendar',
    name: 'Bill & Subscription Calendar',
    complexity: 'easy',
    form: 'reminder that runs by itself, no access to your email',
    audience: 'everybody',
    blurb: 'You write down your regular bills once. A few days before each one is due, it reminds you. It never sees your bank or your email.',
    pieces: ['skill', 'schedule', 'CLAUDE.md'],
    kit: 'a plan, the list of your bills, a skill that writes the reminder (SKILL.md), and a claude -p line that runs every day',
  },
  {
    id: 'memory-keeper',
    name: 'The "On This Day" Memory Keeper',
    complexity: 'easy',
    form: 'diary, one line a day',
    audience: 'retired people, parents',
    blurb: 'You send it one line about your day, and it keeps a private diary. Now and then it shows you what you wrote on the same day last year.',
    pieces: ['skill', 'schedule', 'learnings'],
    kit: 'a plan, a skill that keeps the diary (SKILL.md), an example page of the diary, and the line that starts it every day',
  },
  {
    id: 'forms-advocate',
    name: 'Letters & Forms Advocate',
    complexity: 'easy',
    form: 'help whenever you ask',
    audience: 'anybody who gets difficult letters',
    blurb: 'It helps you to complain, to fill in forms, to ask an insurance to pay after all, and to answer letters from public offices. You read everything before it goes out.',
    pieces: ['skill', 'command', 'CLAUDE.md'],
    kit: 'a plan, a skill or a /letter command that writes the drafts, and your details and your tone in CLAUDE.md',
  },
  {
    id: 'bedtime-story',
    name: 'The Bedtime Story Maker',
    complexity: 'easy',
    form: 'story whenever you ask',
    audience: 'parents, grandparents',
    blurb: 'A new short story every evening, with your child in the main role and with the things your child loves. If you like, the computer reads it out.',
    pieces: ['skill', 'command', 'CLAUDE.md'],
    kit: 'a plan, a skill or a /story command, and what the child is called and likes in CLAUDE.md',
  },
  {
    id: 'declutter-coach',
    name: 'Declutter Coach',
    complexity: 'easy',
    form: 'one small task a day',
    audience: 'everybody',
    blurb: 'Every day one small thing to tidy up: a drawer, some photos, ten old emails. It counts how many days in a row you did it.',
    pieces: ['skill', 'schedule', 'learnings'],
    kit: 'a plan, a skill that picks the task (SKILL.md), a file that counts your days, and the line that starts it every day',
  },

  // ── 🟡 Medium — one external piece, no sensitive data ────────────────────
  {
    id: 'plain-language-lens',
    name: 'The Plain-Language Lens',
    complexity: 'medium',
    form: 'button in your browser',
    audience: 'retired people, students, people reading in a foreign language',
    blurb: 'You mark a text you do not understand, a letter from the doctor or the small print of an insurance. It explains it in easy words, in your language.',
    pieces: ['skill', 'CLAUDE.md', 'permissions'],
    kit: 'a plan, a skill for easy language (SKILL.md), how you like things explained in CLAUDE.md, and a permissions block that only allows reading',
  },
  {
    id: 'is-this-real',
    name: 'The "Is This Real?" Guard',
    complexity: 'medium',
    form: 'button in your browser',
    audience: 'everybody, and older people most of all',
    blurb: 'You show it an email, an advert or a story that sounds strange. It tells you calmly what looks like a trick, and why. It never clicks on anything for you.',
    pieces: ['skill', 'subagent', 'permissions'],
    kit: 'a plan, a skill with the warning signs (SKILL.md), a subagent that doubts everything, and a permissions block that only allows reading',
  },
  {
    id: 'patient-tutor',
    name: 'The Patient Tutor',
    complexity: 'medium',
    form: 'five questions a day',
    audience: 'students, and everybody who likes to stay sharp',
    blurb: 'Every day a few short questions about something you are learning. What you got wrong comes back a few days later, until you know it.',
    pieces: ['skill', 'subagent', 'schedule', 'learnings'],
    kit: 'a plan, a skill that asks the questions (SKILL.md), a subagent that checks your answers, a file with the things you find hard, and the line that starts it every day',
  },
  {
    id: 'language-buddy',
    name: 'Language Buddy',
    complexity: 'medium',
    form: 'short chat every day',
    audience: 'people who learn a language or travel',
    blurb: 'A short talk every day in the language you are learning. It corrects you kindly, and it gets harder when you get better.',
    pieces: ['skill', 'schedule', 'CLAUDE.md'],
    kit: 'a plan, a skill for the talk (SKILL.md), your level and what you want to reach in CLAUDE.md, and the line that starts it every day',
  },
  {
    id: 'read-later',
    name: 'Read-It-Later Companion',
    complexity: 'medium',
    form: 'letter once a week',
    audience: 'everybody who saves articles and never reads them',
    blurb: 'You save the articles you have no time for. Once a week it sends you a short summary of each one, and you choose what is worth reading.',
    pieces: ['skill', 'subagent', 'schedule'],
    kit: 'a plan, a skill that writes the summaries (SKILL.md), a subagent that goes through your list, and the line that starts it every week',
  },
  {
    id: 'outings-curator',
    name: 'Local Outings Curator',
    complexity: 'medium',
    form: 'letter once a week',
    audience: 'retired people, students, families',
    blurb: 'Once a week a short list of things to do near you that cost little or nothing: a talk in the library, a market, a walk, a free day at the museum.',
    pieces: ['mcp', 'skill', 'schedule'],
    kit: 'a plan, a connection to a calendar of events (.mcp.json), a skill that chooses for you (SKILL.md), and the line that starts it every week',
  },
  {
    id: 'plant-care',
    name: 'Garden & Plant Care Coach',
    complexity: 'medium',
    form: 'reminder that runs by itself',
    audience: 'people with a garden or a windowsill',
    blurb: 'It looks at the season and at the weather where you live, and tells you which plant needs water today and what you can plant this month.',
    pieces: ['mcp', 'skill', 'schedule', 'CLAUDE.md'],
    kit: 'a plan, a connection to a weather service (.mcp.json), a skill for the plants (SKILL.md), the list of your plants in CLAUDE.md, and the line that starts it',
  },
  {
    id: 'news-editor',
    name: 'Personal News Editor',
    complexity: 'medium',
    form: 'one page a day',
    audience: 'everybody for whom the news is too much',
    blurb: 'One quiet page a day about the subjects you chose. When you have read it, you are done, and there is nothing to scroll through.',
    pieces: ['mcp', 'subagent', 'schedule', 'CLAUDE.md'],
    kit: 'a plan, a connection to a news source (.mcp.json), a subagent that picks what matters, your subjects in CLAUDE.md, and the line that starts it every day',
  },

  // ── 🔴 Hard — full orchestration, sensitive access, real guardrails ──────
  {
    id: 'money-sentinel',
    name: 'The Money Sentinel',
    complexity: 'hard',
    form: 'check every morning',
    audience: 'everybody who has to watch their money',
    blurb: 'It reads your bills and receipts in your email and warns you before you pay: a free trial that ends tomorrow, a price that went up, a charge that looks odd. This one needs every piece you have learned.',
    pieces: ['mcp', 'skill', 'subagent', 'schedule', 'permissions'],
    kit: 'a plan, a connection to your email (.mcp.json), a skill that reads bills (SKILL.md), a subagent that sorts them, strict permissions that only allow reading, and the line that starts it every morning',
  },
  {
    id: 'family-hub',
    name: 'The Family Logistics Hub',
    complexity: 'hard',
    form: 'letter once a week',
    audience: 'parents, and everybody who looks after others',
    blurb: 'On Sunday the whole family gets one page about the week: birthdays, doctors, school, and the day the bins go out. It takes all that from the calendar you share.',
    pieces: ['mcp', 'subagent', 'schedule', 'permissions'],
    kit: 'a plan, a connection to the shared calendar (.mcp.json), a subagent that writes the page, a permissions block, and the line that starts it every week',
  },
  {
    id: 'gentle-checkin',
    name: 'The Gentle Check-In',
    complexity: 'hard',
    form: 'daily question, with a person behind it',
    audience: 'people who live alone, and those who care about them',
    blurb: 'Every morning it asks somebody who lives alone how they are, and keeps the answer. If nobody has answered by noon, it tells a person in the family.',
    pieces: ['skill', 'subagent', 'schedule', 'permissions'],
    kit: 'a plan that says who is told and when, a skill that asks (SKILL.md), a subagent that notices when no answer came, a permissions block, and the line that starts it every day',
  },
  {
    id: 'price-watcher',
    name: 'Price-Drop Wishlist Watcher',
    complexity: 'hard',
    form: 'watcher that runs by itself',
    audience: 'everybody who likes to pay less',
    blurb: 'You name a few things you would like to buy. It looks at the prices every day and tells you when one gets cheaper or is in the shop again.',
    pieces: ['mcp', 'skill', 'subagent', 'schedule'],
    kit: 'a plan, a connection to the shop pages (.mcp.json), a skill that watches (SKILL.md), a subagent that compares, and the line that starts it every day',
  },
];
