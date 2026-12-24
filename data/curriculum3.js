// curriculum3.js — Chapter 17, the "Build Your First Product" capstone.
//
// Pushes onto window.CURRICULUM (curriculum.js must load first). ch17 is a
// SPECIAL capstone chapter, not a standard zone chapter:
//   • capstone: true  → excluded from badge-floor math (engine/progress.js)
//     and exempted from the per-chapter NPC audit (it has no 3D zone).
//   • It is delivered via the Product Lab bench in reception + the dashboard,
//     not a dedicated elevator floor.
//   • Its practical test is graded by the composite `product` artifact kind
//     (engine/evaluator.js): the player pastes a real multi-part "build kit",
//     structurally checked for several real shapes — never that it ran.
//   • Passing ch17-test unlocks the Product Lab AND (re-)gates the grand finale.
//
// The 18 selectable templates live in data/productTemplates.js (shared with
// the Product Lab). The test view (ui/test.js) renders the picker when
// ch.id === 'ch17'; grading is template-agnostic.

window.CURRICULUM.push({
  id: 'ch17',
  title: 'Build Your First Product',
  subtitle: 'Chapter 17: Build one real thing that helps somebody',
  icon: '🚀',
  xpReward: 600,
  capstone: true,
  lessons: [
    {
      id: 'ch17-l01', title: 'From Competence to Product', xpReward: 150, videos: [],
      lastVerified: '2026-12-22', verifiedAgainstVersion: 'v2.1.355',
      content: `<h2>A Toolbox Is Not a House</h2>
<p>In fifteen chapters you filled a toolbox: a CLAUDE.md, a skill, a subagent, rules, and with the optional chapter also a command that runs by itself. The course calls it your <strong>Playbook</strong>. But a toolbox that never builds anything is just heavy.</p>
<p>Now you build <strong>one real thing</strong> with it. Something small that helps a real person: you, your mother, a colleague, the football club.</p>
<h3>What a "product" is here</h3>
<p>Not an app with a logo. A folder that does one job, again and again. An example, the shopping helper:</p>
<ul>
  <li><strong>The plan</strong> (<code>my-product.md</code>): what starts it, what it reads, what it decides, and what comes out</li>
  <li><strong>The skill</strong>: how to turn "pasta, something with fish, 60 euros" into a list, sorted by shelf</li>
  <li><strong>The rules</strong> (<code>.claude/settings.json</code>): what it may read, and what it must leave alone</li>
  <li><strong>The start line</strong>: <code>claude -p "Use the shopping skill on this week's wishes"</code></li>
</ul>
<p>Together these pieces are called the <strong>build kit</strong>. Somebody else could take the folder and use it. That is the test of a good one. (On a new computer, start <code>claude</code> in the folder once and trust it, before the start line runs by itself.)</p>
<h3>How the result reaches you</h3>
<p>Use what you have. The easiest way is a file in the folder. An email to yourself or a Telegram message is the next step. WhatsApp is the hard one, because it needs a business access and more setup. Leave it for later.</p>
<h3>What you have proved, and what not</h3>
<p>With the kit you show that you can put a real product together. You don't show that it already runs every day. That last mile, with a clock, a login and a few bad mornings, comes after the course.</p>
<div class="callout"><strong>Common mistake.</strong> Starting too big. "An assistant for my whole life" will never be finished. "Tells me on Sunday which bills are due" is finished today. You can always add a second job.</div>
<p><strong>When not to build something:</strong> if the job comes up twice a year. Then just ask Claude when you need it.</p>
<p>Kedash Corp gave you practice files and invented customers. This one is yours. Take it with you when you leave.</p>`,
      check: {
        question: 'Your build kit is ready: the written plan, a skill and a scheduled `claude -p` line. What have you proved?',
        options: [
          'That the product already runs in production',
          'That it will run without any more setup',
          'That you can put a real product together',
          'That it needs WhatsApp to reach people',
        ],
        correctIndex: 2,
        explanation: 'The kit is the blueprint and the wiring. Putting it into daily use is the last mile, and that part is yours.',
      },
    },
    {
      id: 'ch17-l02', title: 'Four beats: start, look, think, do', xpReward: 150, videos: [],
      lastVerified: '2026-12-22', verifiedAgainstVersion: 'v2.1.355',
      content: `<h2>Trigger, Fetch, Reason, Act</h2>
<p>An <strong>autonomous agent</strong> is a helper that does a whole job by itself, from the start signal to the result. That sounds big. But nearly all of them have the same four beats. (The names are the Kedash method. They describe ordinary Claude Code pieces that you know.)</p>
<ol>
  <li><strong>Trigger: what starts it?</strong> A clock that runs a <code>claude -p</code> line, or a person who clicks.</li>
  <li><strong>Fetch: where do the facts come from?</strong> A file in the folder, or a connection (MCP) to your email, a calendar or a weather service.</li>
  <li><strong>Reason: what has to be decided?</strong> A skill holds your way of doing it. For one focused part, a subagent can help.</li>
  <li><strong>Act: what do you get?</strong> A file, a message, or a draft that you approve.</li>
</ol>
<h3>An example: the Money Sentinel</h3>
<table>
  <thead><tr><th>Beat</th><th>In this product</th><th>Which piece</th></tr></thead>
  <tbody>
    <tr><td>Trigger</td><td>Every day at 7:00</td><td>A schedule with <code>claude -p</code></td></tr>
    <tr><td>Fetch</td><td>Bills and receipts in your email</td><td>A connection in <code>.mcp.json</code></td></tr>
    <tr><td>Reason</td><td>Which free trial is about to cost money? Which charge looks odd?</td><td>A skill, and a subagent that sorts</td></tr>
    <tr><td>Act</td><td>"Your music trial ends tomorrow: 11 euros."</td><td>A short message</td></tr>
  </tbody>
</table>
<h3>Find the weak beat</h3>
<p>The four beats also help when something goes wrong:</p>
<ul>
  <li>It never starts: the <strong>trigger</strong></li>
  <li>It invents facts: the <strong>fetch</strong>. Without a source, Claude may fill the gap with a guess.</li>
  <li>It says the right things in the wrong way, or judges badly: the <strong>reason</strong> part, so your skill</li>
  <li>You never see anything: the <strong>act</strong></li>
</ul>
<p>So write the four beats down first, one line each. Ask Claude: <code>Here is my idea: ... Write it as Trigger, Fetch, Reason and Act, one line each. Ask me about anything that is missing.</code> That page is the backbone of your build kit. All 18 templates in this chapter follow the same pattern.</p>
<div class="callout"><strong>Common mistake.</strong> Beginning with the connection to your email, because it sounds exciting. Begin with a <em>file</em> as the source: one real bill, copied into the folder. If the skill works with that, add the connection.</div>
<p><strong>When you don't need four beats:</strong> if you want to be there and decide at each step. Then a skill in a normal session is enough.</p>`,
      check: {
        question: 'Your weather agent starts at 7am and sends a tidy message, but it makes up the forecast. Which beat is missing?',
        options: [
          'Trigger',
          'Fetch',
          'Reason',
          'Act',
        ],
        correctIndex: 1,
        explanation: 'It has no source for the facts. Fetch is where they come from, for example an MCP connection to a weather feed.',
      },
    },
    {
      id: 'ch17-l03', title: 'Guardrails: Shipping Something That Acts For You', xpReward: 150, videos: [],
      lastVerified: '2026-12-22', verifiedAgainstVersion: 'v2.1.355',
      content: `<h2>Something That Acts for You Needs Limits</h2>
<p>A helper that reads your email or looks at your money can do damage, even with the best intentions. And nobody is watching at seven in the morning. You need three guardrails. You know all of them already.</p>
<h3>1. Only the rights it needs</h3>
<p>This is called <strong>least privilege</strong>: allow the safe reading, ask before anything that acts, and forbid the rest. For the Money Sentinel, in <code>.claude/settings.json</code>:</p>
<pre><code>{
  "permissions": {
    "allow": ["Read(./bills/**)"],
    "ask": ["Edit(./summary.md)"],
    "deny": ["Edit(./bills/**)", "WebFetch"]
  }
}</code></pre>
<p>It reads the bills and tells you what it saw. Its editing tools can't touch them, and it has nothing to pay with. You decide. (When the clock runs it, nobody can answer an "ask". It is refused then. That is on purpose.)</p>
<p>One condition: start <code>claude</code> once by hand in the folder and say that you trust it. Before that, a <code>claude -p</code> run ignores the <code>allow</code> rules. The <code>deny</code> rules always count.</p>
<h3>2. A person at the gate</h3>
<p>What goes out to others is a <strong>draft</strong> first. You read it and say yes. Then it is sent. Never send something that nobody has seen, not even the easy ones: the embarrassing mistake is always in an easy one.</p>
<h3>3. Hooks for what must always happen</h3>
<p>A hook runs every time, without Claude having to think of it. It can write each run into a log, or stop a forbidden action with <code>exit 2</code>. So the rule also holds when you are not there.</p>
<h3>Test the limits</h3>
<p>Before you trust it, try to break it. Ask it to do the forbidden thing:</p>
<pre><code>Change the amount in bills/march.md to 0.</code></pre>
<p>If it is stopped, good. If not, you have found the hole before somebody else did.</p>
<div class="callout"><strong>Common mistake.</strong> Taking a bigger model instead of a limit. A better model makes fewer mistakes, but not none. A log doesn't replace a limit either: it only tells you afterwards.</div>
<p><strong>When this is too much:</strong> for a helper that only reads one harmless file and answers you directly. Then the first guardrail is enough.</p>
<h3>Now build it</h3>
<p>In the Hands-on test you pick one of <strong>18 templates</strong>, from easy to hard, and build it in your folder. One is enough to finish your training. After that the <strong>Product Lab</strong> in reception opens, and you can build the others whenever you like.</p>`,
      check: {
        question: 'Your agent writes answers to customer emails. How should they go out?',
        options: [
          'Claude sends them, and you read a daily list',
          'Claude sends the easy ones without asking you',
          'Claude drafts and sends, and a hook logs it all',
          'Claude drafts, and sends after you approve it',
        ],
        correctIndex: 3,
        explanation: 'Anything that leaves the building needs a person to see it first. A log only tells you about a mistake after it has gone out.',
      },
    },
  ],
  practicalTest: {
    id: 'ch17-test',
    scenarioType: 'slack', scenarioFrom: 'Maya Kedash', scenarioRole: 'CEO', scenarioAvatar: '👩‍💼',
    scenario: "You know how to build every piece of a Playbook. Now do the thing it was always for.\n\nPick ONE product from the catalog below, whatever is really useful to you or someone you love, and build it. It does not have to run every day yet. I need to see one real thing that works: the plan written down, the skill that does the work, the rules it follows, and the line that starts it.\n\nThis is the one unstaged thing you take out of here. Build it well. Someone else should be able to pick it up.",
    task: 'Build the product in your folder. The command tries it on one sample.',
    steps: [
      'Pick a product from the list above. Think of one sample: a real bill, a real shopping list, a real letter.',
      'Write the plan. The product you picked above is already filled in. Ask Claude: `Create my-product.md, one page, for my product: (your product). Give it four numbered steps: Trigger (what starts it), Fetch (what it reads), Reason (what it decides) and Act (what it makes). Say which skill does the work, that .claude/settings.json holds the rules for what it may do, which claude -p line starts it and at what time it should run, and what a person has to approve first. Decide the details yourself and leave nothing open. Everything for this product stays in this folder.`',
      'Build the skill. Ask Claude: `Now create the skill that my-product.md names, in .claude/skills in this folder. Start it with a name and a description, then clear steps.`',
      'Set the rules. Ask Claude: `Make sure .claude/settings.json in this folder allows what this product needs to read, and forbids what it must never touch. Keep the rules that are already there.`',
      'Try it. Ask Claude: `Use the skill on this sample:` and then your sample. Improve the skill until you would use the result yourself.',
    ],
    hint: 'Keep it small. One skill that does one useful thing is better than a big plan. Stuck? Ask Claude: `Read my-product.md and tell me what is still missing in this folder.`',
    minLength: 0, passThreshold: 80, xpReward: 600,
    evidence: {"accept": ["headless-run"], "prompt": "claude -p \"Read my-product.md in this folder. Use the skill or subagent it names on one short sample input and show the result. Then, without changing any file, write one line per check: the word CHECK, its number, YES or NO, and a short reason. Check 1: my-product.md has four numbered steps: Trigger, Fetch, Reason and Act. Check 2: the skill or subagent it names really exists in .claude/skills or .claude/agents. Check 3: this folder has a .mcp.json or a .claude/settings.json, and my-product.md says what it is for. Check 4: my-product.md has a claude -p line that starts the product, and says when it should run. It does not have to be scheduled yet. Check 5: my-product.md says what a person has to approve. End with the code {nonce}.\" --output-format json"},
    criteria: [
      { type: 'check', value: 1, description: 'The plan has four steps: Trigger, Fetch, Reason, Act', weight: 2 },
      { type: 'check', value: 2, description: 'The skill or subagent it names is really there', weight: 3 },
      { type: 'check', value: 3, description: 'The rules file is there, and the plan says what it is for', weight: 2 },
      { type: 'check', value: 4, description: 'The plan has the line that starts it, and says when it should run', weight: 1 },
      { type: 'check', value: 5, description: 'The plan says what a person approves', weight: 2 },
    ],
    exemplar: '<p>Claude runs your skill on a sample and shows a result you would use, then answers <code>YES</code> to all five checks.</p>',
  },
  // Owner, 2026-12-22: phone players had no way to finish the game.
  theoreticalTest: {
    id: 'ch17-test-mcq', passThreshold: 80, xpReward: 600, drawCount: 6,
    questionPool: [
      {
        id: 'ch17-q01', type: 'single',
        prompt: 'In what order do the four beats of an everyday agent run?',
        options: [
          'Trigger → Fetch → Reason → Act',
          'Fetch → Trigger → Act → Reason',
          'Reason → Fetch → Trigger → Act',
          'Trigger → Reason → Act → Fetch',
        ],
        correctIndexes: [0],
        explanation: 'Lesson "Four beats: start, look, think, do": something starts it, it gets the facts, it judges them, then it does something you can see.',
      },
      {
        id: 'ch17-q02', type: 'single',
        prompt: 'The Money Sentinel runs <code>claude -p</code> every day at 7am. Which beat is that schedule?',
        options: ['Fetch', 'Trigger', 'Reason', 'Act'],
        correctIndexes: [1],
        explanation: 'Lesson "Four beats: start, look, think, do": the trigger is whatever starts the run, here the 7am schedule.',
      },
      {
        id: 'ch17-q03', type: 'single',
        prompt: 'Your agent has to read your email. Which file sets up that connection?',
        options: ['<code>README.md</code>', '<code>SKILL.md</code>', '<code>.mcp.json</code>', '<code>learnings.md</code>'],
        correctIndexes: [2],
        explanation: 'Lesson "Four beats: start, look, think, do": Fetch goes through an MCP connection, and <code>.mcp.json</code> describes it.',
      },
      {
        id: 'ch17-q04', type: 'multi',
        prompt: 'Which of these can be the trigger of a product?',
        options: [
          'A fixed time every morning',
          'A line in a skill that says what it does',
          'A task in Windows Task Scheduler',
          'A list of things that are not allowed',
          'A click on a browser add-on',
        ],
        correctIndexes: [0, 2, 4],
        explanation: 'Lesson "Four beats: start, look, think, do": a schedule or a click starts the run. A skill holds the know-how, and permissions set the limits.',
      },
      {
        id: 'ch17-q05', type: 'single',
        prompt: 'One small part of the job is sorting 200 bank lines. How do you keep that out of the main flow?',
        options: [
          'Paste all 200 lines into <code>CLAUDE.md</code>',
          'Run the whole product twice a day instead',
          'Put the 200 lines in the scheduled command',
          'Give that part to a subagent of its own',
        ],
        correctIndexes: [3],
        explanation: 'Lesson "Four beats: start, look, think, do": a subagent takes a focused part of the job, such as sorting, so the main flow stays clean.',
      },
      {
        id: 'ch17-q06', type: 'multi',
        prompt: 'Which of these are guardrails for an agent that acts for you?',
        options: [
          'A bigger model, so that it makes no mistakes',
          'Permissions that allow only what it needs',
          'A person approves messages before they go out',
          'Sending first and reading the log afterwards',
          'A hook that blocks a forbidden action',
        ],
        correctIndexes: [1, 2, 4],
        explanation: 'Lesson "Guardrails: Shipping Something That Acts For You": allow only what it needs, let a person approve, and use hooks. A bigger model still makes mistakes, and a log only shows them afterwards.',
      },
      {
        id: 'ch17-q07', type: 'single',
        prompt: 'The Money Sentinel finds a free trial that is about to charge you. What does it do?',
        options: [
          'It cancels the trial for you',
          'It sends you a short warning',
          'It moves money to cover the charge',
          'It blocks your bank card',
        ],
        correctIndexes: [1],
        explanation: 'Lesson "Guardrails: Shipping Something That Acts For You": the Money Sentinel only reads. It tells you, and you decide.',
      },
      {
        id: 'ch17-q08', type: 'single',
        prompt: 'Your agent may read your calendar, but it must check with you before it adds an event. In which permission list does "add an event" go?',
        options: ['<code>allow</code>', '<code>deny</code>', '<code>ask</code>', '<code>hooks</code>'],
        correctIndexes: [2],
        explanation: 'Lesson "Guardrails: Shipping Something That Acts For You": allow the safe reads, ask before anything that acts, deny the rest.',
      },
      {
        id: 'ch17-q09', type: 'multi',
        prompt: 'Which of these belong in your build kit?',
        options: [
          'A plan with the four beats',
          'Proof that people use it every day',
          'A skill or a subagent',
          'The scheduled <code>claude -p</code> line',
          'A price list for your customers',
        ],
        correctIndexes: [0, 2, 3],
        explanation: 'Lesson "From Competence to Product": the kit is the blueprint and the wiring. Running it every day is the last mile, and that comes later.',
      },
      {
        id: 'ch17-q10', type: 'single',
        prompt: 'Why is WhatsApp an optional extra and not the default way to deliver a message?',
        options: [
          'It cannot show text written by an agent',
          'It only works while your laptop is open',
          'It costs more than running Claude does',
          'It needs business access and more setup',
        ],
        correctIndexes: [3],
        explanation: 'Lesson "From Competence to Product": Telegram, an email to yourself or a local file are much easier to set up.',
      },
      {
        id: 'ch17-q11', type: 'single',
        prompt: 'You have picked a product to build. What do you write first?',
        options: [
          'The four beats, in a short plan',
          'The hook that logs every run',
          'The schedule for the 7am job',
          'The message it sends at the end',
        ],
        correctIndexes: [0],
        explanation: 'Lesson "Four beats: start, look, think, do": the four beats are the spine of the kit. The other pieces follow from them.',
      },
      {
        id: 'ch17-q12', type: 'single',
        prompt: 'You want every run to be logged, even when nobody is watching. Which piece does that?',
        options: ['A longer prompt', 'A hook', 'A second plan', 'A slash command'],
        correctIndexes: [1],
        explanation: 'Lesson "Guardrails: Shipping Something That Acts For You": a hook runs every time, so the rule holds when you are not there.',
      },
      {
        id: 'ch17-q13', type: 'multi',
        prompt: 'Where can an agent fetch its facts from?',
        options: [
          'An MCP connection to a calendar',
          'The message it sends to your phone',
          'A local file with your notes',
          'The clock that starts it at 7am',
        ],
        correctIndexes: [0, 2],
        explanation: 'Lesson "Four beats: start, look, think, do": a calendar and your notes contain facts. The message is the Act beat, and the clock is the Trigger.',
      },
      {
        id: 'ch17-q14', type: 'single',
        prompt: 'You don\'t use Telegram. How should your product deliver its result?',
        options: [
          'Wait until you have a Telegram account',
          'Leave out the Act beat completely',
          'Email it to yourself or write a file',
          'Print it in a session nobody opens',
        ],
        correctIndexes: [2],
        explanation: 'Lesson "From Competence to Product": fit the delivery to what you already have.',
      },
    ],
  },
});
