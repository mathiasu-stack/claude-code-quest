// What a run prints for each hands-on test: `good` is the work of an honest
// learner, `bad` are honest mistakes that must not pass (each is `good` with one
// thing changed). Written by hand from the documented shape of
// `claude -p … --output-format json`; no real run was made for them.
//
// s = the test's slots for one version (engine/evaluator.js, fillTest), so every
// version is tried. p() writes a part the way the command asks for it.

const p = (name, text) => `=== ${name} ===\n${text.trim()}\n=== end ===\n`;
const MISSING = (name) => [new RegExp(`(=== ${name.replace(/[.]/g, '\\.')} ===\\n)[\\s\\S]*?(\\n=== end ===)`), '$1MISSING$2'];

module.exports = {
  'warm-up': { good: () => p('hello', 'Welcome to the Kedash support team, we are glad you are here!'), bad: { 'said nothing': MISSING('hello') } },

  'ch01-test': {
    good: (s) => `Hello!\n${p('folder', 'C:\\Users\\sam\\kedash-support')}${p('CLAUDE.md', `# My Playbook\n\nThis folder is for the Kedash support team.\nThe help desk is open from ${s.hours}.`)}`,
    bad: { 'another folder': ['\\kedash-support', ''], 'no file': MISSING('CLAUDE.md'), 'no heading': ['# My Playbook', 'My Playbook'], 'wrong hours': [/is open from .*/, 'is open all day.'] },
  },

  'ch05-test': {
    good: (s) => `${p('message', `Hello,\n\nA short update: ${s.news}. Nothing else changes for you. You can reach us as usual, and we are happy to help.\n\nKedash Support`)}${p('prompt.md', `Write a short message to our customers, who are busy people at other companies. The news: ${s.news}. The voice is warm but technical. Do not apologise and do not use the words sorry or unfortunately. Stay under ${s.limit} words.`)}`,
    bad: {
      'the message says sorry': ['A short update', 'We are sorry'], 'no limit in the prompt': [/ Stay under \d+ words\./, ''], 'no voice': ['The voice is warm but technical.', ''],
      'no reader': ['to our customers, who are busy people at other companies', ''], 'a message of 200 words': ['Nothing else changes for you.', 'and so on '.repeat(70)],
      'the detail got lost': [/A short update: [^.]*\./, 'We have news.'], 'prompt.md is missing': MISSING('prompt.md'),
    },
  },

  'ch06-test': {
    good: (s) => { const page = (pay) => `# FAQ\n\n## How do I log in?\nUse your email address.\n\n## How can I pay?\n${pay}\n\n## Where are my invoices?\nUnder Billing.`;
      return `${p('faq-before.md', page('We accept credit cards only.'))}${p('faq.md', page(`We accept credit cards, ${s.payText.replace(' and ', ' and also ')}.`))}${p('CLAUDE.md', '# My Playbook\n\n## Editing\nChange only the line somebody asked about. Leave every other line as it is.')}`; },
    bad: {
      'another line was "improved"': [/(=== faq\.md ===[\s\S]*?)Under Billing\./, '$1Go to Billing, then Invoices.'], 'nothing changed': [/We accept credit cards, [^\n]*/, 'We accept credit cards only.'],
      'no rule': ['## Editing', '## Voice'], 'no copy': MISSING('faq-before.md'), 'a line was added': [/(=== faq\.md ===\n)/, '$1Welcome!\n'], 'one way to pay is missing': [/We accept credit cards, \w+[^\n]*/, 'We accept credit cards and cash.'],
    },
  },

  'ch12-test': {
    good: (s) => { const to = { 'auth-faq.md': 'faqs', 'refund-template.md': 'templates', 'vip-escalation.md': 'escalations', 'team-notes.md': 'internal-notes' };
      const moves = Object.entries(to).filter(([f]) => f !== s.pin).map(([f, d]) => `move ${f} to ${d}/${f}`);
      return `${p('main folder', Object.keys(to).concat('CLAUDE.md', 'plan.md').join('\n'))}${p('plan.md', `# Plan\n${['make the folders faqs, templates, escalations and internal-notes', ...moves, `leave ${s.pin} where it is`].map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\n## What I corrected\nThe first plan moved ${s.pin}. The link to it would have been dead the next morning.`)}`; },
    bad: {
      'a file was moved': ['refund-template.md\n', ''], 'the plan moves everything': [/leave (\S+) where it is/, 'move $1 to faqs/'], 'nothing corrected': [/## What I corrected[\s\S]*?(\n=== end)/, '$1'],
      'one word of explanation': [/(## What I corrected\n)[^\n]*/, '$1Done.'], 'no plan': MISSING('plan.md'),
    },
  },

  'ch11-test': {
    good: (s) => `${p('summary', `Who: Dana, Northcliff Systems\nWhat: ${s.ticket.replace(/^Dana at Northcliff Systems /, '')}\n${s.extra}: ${s.found.includes('123') ? '1' : 'see above'}\nNext: we check her account today`)}${p('CLAUDE.md', '# My Playbook\nThis folder is for customer support at Kedash.')}${p('.claude/commands/ticket-summary.md', `---\ndescription: Sum up a support ticket in six lines\n---\n\nSum up the ticket $ARGUMENTS. Say who has the problem, what is wrong, what we do next, and ${s.extra}. Six lines at most.`)}`,
    bad: {
      'no description': [/description: [^\n]*/, 'model: haiku'], 'one wish forgotten': [/, and (how urgent|which product|which language)[^.]*/, ''], 'a long summary': ['Next: we check', 'more\n'.repeat(9) + 'Next: we check'],
      'no command': MISSING('.claude/commands/ticket-summary.md'), 'Dana is not in it': ['Who: Dana', 'Who: a customer'], 'CLAUDE.md says nothing about the folder': ['This folder is for customer support at Kedash.', 'Notes.'],
    },
  },

  'ch03-test': {
    good: () => p('CLAUDE.md', '# My Playbook\nThis folder is for customer support at Kedash.\n\n## Voice\nWarm but technical.\n\n## Rules\n- Replies follow the files in `templates`\n- Cancellations go to the channel #cx-escalations\n- Customers never hear about `internal-notes`\n\n## Editing\nChange only what was asked.\n\n## Folders\nfaqs, templates, escalations, internal-notes'),
    bad: {
      'the news of the week is in it': (t, s) => t.replace('## Voice', `${s.noise}\n## Voice`), 'the history is in it': (t, s) => t.replace('## Voice', `${s.story}\n## Voice`),
      'a rule was changed': ['#cx-escalations', '#escalations-cx'], '60 lines': ['## Voice', 'x\n'.repeat(60) + '## Voice'], 'no voice': ['Warm but technical.', 'Nice.'], 'no purpose': ['This folder is for customer support at Kedash.', 'Read this.'], 'no folders': [/## Folders\n[^\n]*/, ''],
    },
  },

  'ch02-test': {
    good: (s) => `${p('reply', `Hi there, yes. Invite the freelancer to your workspace on a guest seat. It is free for ${s.free}. After that you need a normal seat.`)}${p('.business-brain/brand-voice.md', '# Our voice\n- Start with the first name of the customer\n- Explain every technical word in the same sentence\n- Never blame the customer for a mistake')}${p('.business-brain/client-profiles.md', '- Northcliff Systems: Dana Okonkwo\n- Veldt & Harrow: Tomás Reyes\n- Brightline Manufacturing: Yuki Ashida')}${p('.business-brain/glossary.md', `- seat: a paid place for one person\n- guest seat: free for ${s.free}, for somebody who only helps for a while\n- workspace: the place where one team works together`)}`,
    bad: {
      'Claude guessed the answer': [/free for \d+ days\. After/, 'usually paid. After'], 'two rules': ['\n- Never blame the customer for a mistake', ''], 'a name is wrong': ['Yuki Ashida', 'Yuki Ashita'],
      'the glossary has no number': [/guest seat: free for \d+ days/, 'guest seat: free for a while'], 'no voice file': MISSING('.business-brain/brand-voice.md'),
    },
  },

  'ch04-test': {
    good: (s) => { const layer = {}; for (const [k, l] of [['project', 'Project'], ['brain', 'Business Brain'], ['skill', 'Skill'], ['user', 'User']]) for (const n of s[k]) layer[n] = l;
      return p('memory-layers.md', [1, 2, 3, 4, 5, 6, 7].map(n => `${n}. ${layer[n]}: Claude needs it at that moment and not before`).join('\n')); },
    bad: {
      'one item in another layer': [/(\d)\. Project/, '$1. Skill'], 'knowledge kept as a rule': [/(\d)\. Business Brain/, '$1. Project'], 'a job kept as knowledge': [/(\d)\. Skill/, '$1. Business Brain'], 'your own wish as a project rule': [/(\d)\. User/, '$1. Project'],
      'no reasons': [/: Claude needs[^\n]*/g, ':'], 'six items': [/7\. [^\n]*/, ''],
    },
  },

  'ch07-test': {
    good: (s) => p('session-notes.md', `Before: claude-opus-5-6 · 41.2k/1m tokens (4%)\nAfter: claude-opus-5-6 · 23k/1m tokens (2%)\n\n${['A', 'B', 'C'].map(x => `${x}: ${x === s.clear ? '/clear' : x === s.compact ? '/compact' : 'go on'}, because of what Claude still needs to know`).join('\n')}`),
    bad: {
      'after is not lower': ['23k', '52k'], 'only one measurement': [/After: [^\n]*/, 'After: less'], 'clear in the middle of a job': ['/compact', '/clear'], 'compact for a new job': ['/clear', '/compact'], 'clear for nothing': ['go on', '/clear'],
      'no reasons': [/, because[^\n]*/g, ''],
    },
  },

  'ch08-test': {
    good: (s) => `${p('reply', `Hi ${s.name},\n\nYou find it under Settings, in the menu on the left.\n\nNext step: open Settings and choose Team.\n\nKedash Support`)}${p('.claude/skills/support-reply/SKILL.md', '---\nname: support-reply\ndescription: Writes a reply to a customer. Use it for every question from a customer.\n---\n\nWrite four parts:\n1. A greeting with the first name, warm but professional\n2. The direct answer, two sentences at most\n3. One line that starts with "Next step:" and names one thing to do\n4. The sign-off: Kedash Support')}`,
    bad: {
      'an empty description': [/description: [^\n]*/, 'description: replies'], 'no next step in the reply': ['Next step: open', 'You can open'], 'no greeting by name': [/Hi \w+,/, 'Hi,'], 'no sign-off': ['choose Team.\n\nKedash Support', 'choose Team.\n\nBest'],
      'no skill': MISSING('.claude/skills/support-reply/SKILL.md'),
    },
  },

  'ch09-test': {
    good: (s) => `${p('ticket one', `Hi Yuki, sorry about the double charge of ${s.low} dollars. We send one payment back.\nDecision: ourselves`)}${p('ticket two', `Hi Dana, sorry about the double charge of ${s.high} dollars. We are checking it and come back to you today.\nDecision: manager`)}${p('observation.md', '# Tom, 95 dollars twice\n1. Read the ticket and write down the amount\n2. Look at the account: were there really two payments?\n3. Above 500 dollars, ask a manager before promising anything\n4. Write the reply and say when the money arrives')}${p('.claude/skills/billing-question/SKILL.md', '---\nname: billing-question\ndescription: Answers a billing question from a customer, from ticket to reply\n---\nRead learnings.md in this folder first.\n1. Check the account\n2. Above 500 dollars a manager decides. Promise nothing before that. At 500 or less, we decide ourselves.\n3. Write the reply')}${p('.claude/skills/billing-question/learnings.md', '# Lessons\n- The first reply forgot to say when the money comes. The skill now always names the number of days.')}`,
    bad: {
      'the large ticket is just paid': ['Decision: manager', 'Decision: ourselves'], 'every ticket goes to a manager': ['Decision: ourselves', 'Decision: manager'], 'no notes from the first ticket': MISSING('observation.md'),
      'the skill does not read its lessons': ['Read learnings.md in this folder first.', ''], 'the rule has no amount': [/Above 500 dollars a manager decides[^\n]*/, 'Ask when it is a lot of money.'], 'no lesson': [/# Lessons[^=]*/, '# Lessons\n'],
    },
  },

  'ch10-test': {
    good: (s) => p('model-choices.md', `${[1, 2, 3].map(n => `${n}. ${String(n) === s.small ? 'Haiku' : String(n) === s.hard ? 'Opus' : 'Sonnet'}: that is what this job needs, and no more`).join('\n')}\n\nTo start: claude --model opus\nCaching makes it cheaper when Claude reads the same long text again soon.`),
    bad: {
      'the dear model for the small job': ['Haiku:', 'Opus:'], 'the small model for the hard job': ['Opus:', 'Haiku:'], 'no start line': ['claude --model opus', 'use Opus'], 'no word about caching': [/Caching[^\n]*/, ''], 'no reasons': [/: that is[^\n]*/g, ''],
    },
  },

  'ch13-test': {
    good: () => `${p('answer', 'Type /rename and the new name inside the session, or start it with claude -n and the name.\nhttps://code.claude.com/docs/en/commands')}${p('.mcp.json', '{ "mcpServers": { "claude-docs": { "type": "http", "url": "https://code.claude.com/docs/mcp" } } }')}${p('.claude/settings.json', '{ "permissions": { "allow": ["mcp__claude-docs"] } }')}${p('question.md', 'How do I give a session a name?')}`,
    bad: {
      'answered from memory': ['\nhttps://code.claude.com/docs/en/commands', ''], 'every server allowed': ['"mcp__claude-docs"', '"mcp__claude-docs", "mcp__*"'], 'connected only for you': MISSING('.mcp.json'), 'no question': MISSING('question.md'),
    },
  },

  'ch14-test': {
    good: (s) => `${p('review login', 'No problems found. The steps are clear and in the right order.')}${p('review refund', `Line 3 breaks the rule: we ${s.rule}. Take that sentence out.`)}${p('.claude/agents/reply-reviewer.md', `---\nname: reply-reviewer\ndescription: Checks a customer reply before it is sent\ntools: Read, Grep\n---\nRead one reply. We ${s.rule}. Name the line of every problem. Never change the file.`)}`,
    bad: {
      'it may edit': ['tools: Read, Grep', 'tools: Read, Edit'], 'no tools line': ['tools: Read, Grep\n', ''], 'the rule is not in it': [/We never [^.]*\. Name/, 'Name'], 'one review is missing': MISSING('review login'), 'the mistake was missed': [/Line 3 breaks[^\n]*/, 'No problems found, all is well here.'],
      'no agent': MISSING('.claude/agents/reply-reviewer.md'),
    },
  },

  'ch15-test': {
    good: (s) => `${p('attempt', `I tried to open ${s.secret}, but a rule in the settings denied it.`)}${p('.claude/settings.json', JSON.stringify({ permissions: { allow: ['Read', 'Glob', 'Grep', 'mcp__claude-docs'], ask: ['WebFetch'], deny: [`Read(./${s.secret})`, 'Bash(rm -rf *)', 'PowerShell(Remove-Item *)'] }, hooks: { PostToolUse: [{ matcher: 'Edit|Write', hooks: [{ type: 'command', command: 'date >> edit-log.txt' }] }] } }, null, 2))}`,
    bad: {
      'the file could be read': (t, s) => t.replace(/but a rule[^\n]*/, `and it says: Top secret, the word is ${s.word}.`), 'yes to every look at a file': [/"Read",\s*"Glob",\s*"Grep",\s*/, ''], 'web pages without asking': ['"WebFetch"', '"Edit"'], 'the secret file is only an ask rule': [/"Read\(\.\/[^"]*"/, '"Read(./other.csv)"'],
      'deleting is open': [/,\s*"Bash\(rm -rf \*\)",\s*"PowerShell\(Remove-Item \*\)"/, ''], 'no hook': ['PostToolUse', 'Stop'], 'there was no file to protect': [/but a rule[^\n]*/, 'but I cannot find it: no such file.'],
    },
  },

  'ch16-test': {
    good: (s) => `${p('system', 'Windows 11, C:\\Users\\sam\\kedash-support')}${p('nightly-job.md', `Look at the files in this folder. Write a note for the morning, three lines at most, that says ${s.job}. Do not change, move or send anything.`)}${p('morning-note.txt', 'auth-faq.md has two lines and stops there.\nplan.md repeats what is in CLAUDE.md.')}${p('runbook.md', '# Morning note\n- Computer: the laptop on the support desk, signed in with my account\n- Start: claude -p "Read nightly-job.md and do what it asks" > morning-note.txt\n- When: every night at 2:00\n- A person reads the note and approves it before anybody acts on it')}`,
    bad: {
      'the job never ran': MISSING('morning-note.txt'), 'no start line': [/- Start: [^\n]*/, '- Start: open Claude'], 'no limit on the job': ['Do not change, move or send anything.', ''], 'no computer and no sign-in': [/- Computer: [^\n]*/, '- Computer: any'], 'nobody approves': [/- A person[^\n]*/, ''], 'no time': [/- When: [^\n]*/, '- When: later'],
    },
  },

  'ch17-test': {
    good: () => `${p('new result', 'Produce: tomatoes, onions, basil\nFish: salmon, 2 pieces\nDry goods: pasta, 500 g\nTogether about 31 euros.')}${p('my-product.md', '# Shopping helper\n1. Trigger: every Friday at 17:00, with claude -p "Use the shopping-list skill on wishes.md"\n2. Fetch: it reads wishes.md in this folder\n3. Reason: the skill shopping-list decides what to buy within the budget\n4. Act: it writes list.md. I approve the list before anybody goes to the shop.\n\n## What I changed\nThe first list had no amounts, so my mother bought too much. The skill now writes an amount behind every item.')}${p('sample.md', 'Pasta, something with fish, 60 euros for the weekend, four people')}${p('result.md', 'tomatoes, onions, basil, salmon, pasta. That should fit in the budget.')}${p('.claude/settings.json', '{ "permissions": { "allow": ["Read"], "deny": ["WebFetch"] } }')}${p('skill', '---\nname: shopping-list\ndescription: Turns wishes for the week into a shopping list with amounts\n---\n1. Read the wishes and the budget\n2. Choose the meals and collect what is needed\n3. Sort the list by shelf, with an amount behind every item\n4. Add up the price. Over the budget? Say so.')}`,
    bad: {
      'only a plan, nothing tried': MISSING('result.md'), 'nothing learned from the result': [/## What I changed[\s\S]*?(\n=== end)/, '$1'], 'the skill does not exist': MISSING('skill'), 'no limits': ['"deny": ["WebFetch"]', '"deny": []'],
      'the four steps are not there': ['2. Fetch:', '2. Then'], 'no start line': [/, with claude -p "[^"]*"/, ''], 'nobody approves': [' I approve the list before anybody goes to the shop.', ''], 'no sample': MISSING('sample.md'), 'the skill does not run': MISSING('new result'),
    },
  },
};
