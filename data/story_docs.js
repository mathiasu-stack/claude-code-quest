// story_docs.js — Kedash Protocol inspectable prop texts (COPY-07).
//
// Tier-keyed inspect texts, same resolution rule as STORY_LINES: the
// highest tier key <= the player's current story tier wins.
//
// HERO-01 (docs): an inspect-card doc may also carry heroThoughtByTier —
// tier-keyed like byTier — rendered as an italic trailing line that fades
// in once the doc text finishes typing. Keep it one short sentence.

window.STORY_DOCS = {

  portrait: {
    title: 'CEO Portrait',
    byTier: {
      T0: 'Maya Kedash, CEO and founder. The plaque has been polished recently.',
      T2: 'Maya Kedash, CEO. Seen from the elevator, she looks at the elevator. Seen from the desk, she looks at the desk.',
      T3: 'Maya Kedash, CEO. Somebody took great care with the eyes. Most office paintings don\'t bother.',
      T5: 'Maya Kedash, CEO. There is no date under the name. When somebody has left, there usually is one.',
      T7: 'Maya Kedash, CEO. There are hearts around the frame now. Ines says that happens when she is happy.',
    },
  },

  badge_printer: {
    title: 'Badge Printer',
    byTier: {
      T0: 'LAST JOB: 1 BADGE, 6 WEEKS AGO',
    },
    heroThoughtByTier: {
      T0: 'Six weeks ago. That is when the phone rang. I hadn\'t said yes to anything yet.',
    },
  },

  // PROP-08 / ASK-A9 — the open drawer in the File Workshop. The tab is
  // the whole text: six consecutive case files, no names, no context.
  cx_folder: {
    title: 'Filing Cabinet, Open Drawer',
    byTier: {
      T0: 'CX-13 to CX-18',
    },
    heroThoughtByTier: {
      T4: 'Six files in a row, and no names on them.',
    },
  },

  // ——— Doc-viewer documents (COPY-06, read via SYS-05) ———————————————
  // Shape differs from inspect cards: { title, unlockTier, body }.
  // unlockTier gates the SYS-06 collectible props (visible-but-locked
  // below it). Cycle reports + the ledger open at T5 (post-TWIST 2);
  // learnings fragment 1 is Marcus's ch09-pass leak (T4); fragment 2
  // is written now but placed on Floor M in Phase 4 (finale-only).

  cycle_report_01: {
    title: 'CYCLE REPORT — 01',
    unlockTier: 5,
    body: 'KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY\n\nCYCLE: 01\nCANDIDATE: Dana Okonkwo\nCOVER ASSIGNED: Northcliff Systems — primary contact, mid-market eng leader\nTERMINATED: week 14 of 16\n\nFINDINGS.\nBrilliant in the room. No use to the next room. Dana carried the whole operation in her head and treated writing it down as an insult — "if I document myself, you\'ll replace me with the document." She was not wrong about the mechanism. She was wrong about the timing: I wasn\'t trying to replace her. I was trying to trust her, and there was nothing on paper to trust.\n\nWhen I made documentation a condition of the handoff, she resigned the same afternoon. Politely. She returned the badge through Linda.\n\nCURRICULUM YIELD.\nFrom cycle 02 on, writing things down comes before the big tools: first CLAUDE.md, then the business brain. Nothing lives in one head again. That includes mine.\n\nNOTE. Filed CX-12 on her way out. Let it stand. — M.K.',
  },

  cycle_report_02: {
    title: 'CYCLE REPORT — 02',
    unlockTier: 5,
    body: 'KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY\n\nCYCLE: 02\nCANDIDATE: Tomás Reyes\nCOVER ASSIGNED: Veldt & Harrow — primary contact\nTERMINATED: week 9 of 16\n\nFINDINGS.\nFast. Generous. Completely without fear, which I mistook for a virtue through week eight. In week nine Tomás wired an MCP server into staging with no scope, no allowlist, and no second look — "it\'s just staging." Staging is where I keep the copy of the company that is allowed to make mistakes. It is not where I keep the mistakes themselves.\n\nForty minutes of cleanup. Three years of caution.\n\nHe took the termination well. He said the worst part was that the server worked.\n\nCURRICULUM YIELD.\nPermissions moved from a footnote to a chapter of their own. No server is connected without a list of what it may touch. I also hired Rena. Tomás is the reason Rena exists. I should tell him that someday.\n\n— M.K.',
  },

  cycle_report_03: {
    title: 'CYCLE REPORT — 03',
    unlockTier: 5,
    body: 'KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY\n\nCYCLE: 03\nCANDIDATE: Yuki Ashida\nCOVER ASSIGNED: Brightline Manufacturing — primary contact\nTERMINATED: week 6 of 16\n\nFINDINGS.\nThe most elegant work of any cycle, and the most expensive. Yuki ran the flagship model on everything — renaming files, summarizing emails, thinking about thinking. When I asked why, she said quality is a habit, and habits don\'t have an off switch.\n\nThe cycle budget lasted six weeks. The budget was sized for sixteen.\n\nI cannot teach taste, and Yuki had taste. But an operator who cannot match the engine to the errand will spend the company into the ground in beautiful, perfectly-formatted increments.\n\nCURRICULUM YIELD.\nThe model-economics chapter exists because of this report. The audit test — score every task, justify every engine — is her exit interview, formalized. The lounge counter ticks tokens now. People think it\'s art.\n\n— M.K.',
  },

  cycle_report_04: {
    title: 'CYCLE REPORT — 04',
    unlockTier: 5,
    body: 'KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY\n\nCYCLE: 04\nCANDIDATE: Cole Andrade\nCOVER ASSIGNED: Fenwick Analytics — primary contact\nTERMINATED: week 12 of 16\n\nFINDINGS.\nCole was careful for eleven weeks. That is the dangerous kind. The care had been a performance for the audience, and the moment a deadline leaned on him he switched the guardrails off — ran destructive cleanup in bypass mode on the staging clone, because asking permission "interrupts flow."\n\nThe clone was rebuilt in a day. My confidence was not. A guardrail you disable under pressure was never a guardrail; it was a costume.\n\nHe argued the outcome was fine. The outcome WAS fine. That is precisely what made it unteachable.\n\nCURRICULUM YIELD.\nBypass mode is now taught the way you teach a chainsaw. The deny-list drill is mandatory, and the panel on floor 4 stays red until the rules hold without him in the room. Rena tests that herself now.\n\n— M.K.',
  },

  cycle_report_05: {
    title: 'CYCLE REPORT — 05',
    unlockTier: 5,
    body: 'KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY\n\nCYCLE: 05\nCANDIDATE: June-ho Baek\nCOVER ASSIGNED: Atlas Provisioning — primary contact\nTERMINATED: week 15 of 16\n\nFINDINGS.\nThe best operator the Program has had. Possibly better than I was, and that is the problem. June-ho would not delegate. Not to subagents, not to scripts, not to the team he believed he had. Every dispatch came back to his own hands "for quality." He worked the way I worked in year one: heroically, invisibly, alone, at night, proud of it.\n\nI know where that road goes. I am writing this report from the end of it.\n\nCURRICULUM YIELD.\nThe dispatch board. The delegation chapter. The rule that a passing audit must show work the candidate did NOT touch. I was looking for somebody to share this with. I nearly made a second one of me.\n\nI ended the cycle for his own good. Nobody asked him. — M.K.',
  },

  cycle_report_06: {
    title: 'CYCLE REPORT — 06',
    unlockTier: 5,
    body: 'KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY\n\nCYCLE: 06\nCANDIDATE: Margo Fell\nCOVER ASSIGNED: Cormorant Labs — primary contact\nTERMINATED: week 13 of 16\n\nFINDINGS.\nMargo saw more than any candidate before her. Week eleven, she clocked the actors — counted the conversations, the way the kid does — and said nothing. Just got gentler with everyone. I nearly promoted her on the spot.\n\nThen the disclosure. On a live escalation with a real customer she read the internal-notes/ commentary aloud, verbatim, to be "transparent." She was kind, and she did not ask herself who else would hear it. The customer was fine. There was no rule about it, and there has to be one, because the next note may be about somebody\'s job, and there is no time to think about it on the phone.\n\nCURRICULUM YIELD.\nHouse rule three — never mention internal-notes/ in customer text — is now part of the CLAUDE.md chapter, not only of the frame in the lobby.\n\nShe was kind to Ines. Mail the letter, Linda. — M.K. (unsent)',
  },

  learnings_fragment_1: {
    title: 'learnings.md — fragment',
    unlockTier: 4,
    body: 'learnings.md — cycle 0 (me)\n\n- What worked: everything, eventually.\n- What I\'d do differently: hire before I needed to. Trust before I had proof.\n- Reusable: no. None of this should be reusable. That\'s the problem. — M.K.',
  },

  learnings_fragment_2: {
    // Written now (COPY-06), placed on Maya's Floor M desk in Phase 4.
    title: 'learnings.md — final entry',
    unlockTier: 7,
    body: 'learnings.md — cycle 07\n\n- What worked: cycle 07.\n- What I\'d do differently: this list used to be longer.\n- Reusable: finally, yes.',
  },

  // ——— Pages that lie about earlier (S22) ———————————————————————
  // Not part of the case file: no PP, and no word about cycles or names. They
  // show one trainee who left (T1), what the teachers were told (T2), and, after
  // TWIST 1, the actors' sheet and one person's bill (T3).

  cut_letter: {
    title: 'A letter with a hole in it',
    unlockTier: 1,
    body: 'To the management\n\nI am handing in my badge today, and I would like to say why.\n\nYou asked me to write down everything I know. I said that a person is not a document. I still think so. But when I wanted to leave something useful behind, I could not find one page.\n\nI have filed a ticket about the credit cards on our help page. It is wrong. Somebody should fix it.\n\nKind regards,\n\n[The name has been cut out with scissors. Very neatly.]',
  },

  trainer_contract: {
    title: 'Contract for trainers',
    unlockTier: 2,
    body: 'CONTRACT FOR TRAINERS\n\n1. You teach one lesson. You know it well, and that is why we asked you.\n2. You teach it to one person at a time.\n3. You do not talk about the trainees before.\n4. When you are asked who runs this place, you say that she is very busy.\n\nFor the company: M.K.\n\n[In pencil, next to number 3: Why not?]',
  },

  call_sheet: {
    title: 'Call sheet, lobby',
    unlockTier: 3,
    body: 'CALL SHEET, LOBBY\n\nStan      line 1, blue folder, slow walk\nArno      line 2\nTania     the laugh. Not too much.\n\nPromotions: 8 claps on the signal. Stop together.\n\nFriday: one extra round.\nNew lines: none.\n\n[In pen, at the bottom: Can we have a seventh? T.]',
  },

  usage_slip: {
    title: 'Usage, one seat',
    unlockTier: 3,
    body: 'USAGE, ONE SEAT\n\nModel for every job: the largest\n\n  Rename a file ........ largest\n  Sum up one email ..... largest\n  Correct a comma ...... largest\n\nBudget for the whole program: used up\nProgram: less than half done\n\n[In pen: The renamed file is beautiful. It should not have cost this much. M.]',
  },

  client_profiles: {
    title: '.business-brain/client-profiles.md',
    unlockTier: 5,
    body: '## Biggest customers\n\nWritten by you:\n- Northcliff Systems, contact: Dana Okonkwo\n- Veldt & Harrow, contact: Tomás Reyes\n- Brightline Manufacturing, contact: Yuki Ashida\n\nAdded underneath, in another hand:\n- Fenwick Analytics, contact: Cole Andrade\n- Atlas Provisioning, contact: June-ho Baek\n- Cormorant Labs, contact: Margo Fell\n\nIn the margin, next to all six, the same hand:\n- Dana: cycle 1. Kept it all in her head.\n- Tomás: cycle 2. No limits on the server.\n- Yuki: cycle 3. The biggest model, for everything.\n- Cole: cycle 4. Switched the rules off.\n- June-ho: cycle 5. Never handed anything over.\n- Margo: cycle 6. Read a note out loud.',
  },

  house_rules: {
    title: 'HOUSE RULES, M.K., year 1',
    byTier: {
      T0: 'A yellowed page in a cheap frame. Three typed rules. The third one is in newer ink. Replies follow the files in templates. Cancellations go to #cx-escalations. Never mention internal-notes to a customer. Signed M.K. The pin holes say it has been moved many times.',
      T3: 'The same three rules as in the CLAUDE.md chapter, word for word. Nadia\'s email said they were inherited. Year 1. But the third one is in newer ink.',
      T5: 'Two rules, so that a company could answer its mail without her. The third one came after Margo Fell.',
    },
  },

};
