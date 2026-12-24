// story_scenes.js — Kedash Protocol scripted scene data (SYS-03 data).
//
// Consumed by play/story/sceneRunner.js. Beats play in order inside the
// standard dialogue card; `choices` are the player's bracketed responses
// from the scenario script (clicking any choice advances), `action`
// names a staging handler registered in play.js (registerSceneActions).
// `replies` (same order as `choices`) is a sentence that opens the next beat
// and answers what the player picked; the rest of the beat is the same.
// What the characters do is written as cues in curly brackets, see
// story_lines.js ("STAGE CUES"); `paper` is a sheet shown on the card, and
// `thought: true` is the player thinking.
// `when` says a beat only if something is so: 'allPages' (all nine pages of the
// case file read), 'server' (chapter 16 passed), '!' in front for not
// (startStoryScene in play/play.js).
//
// TWIST 1 copy comes from design/story/kedash_protocol_scenario.md
// §4.1 — "Six Conversations". TWIST 2 is verbatim from §4.2 — "The
// Customer Ledger" (the ledger itself opens in the document viewer via
// the 'twist2_ledger' action; its text lives in story_docs.js).
// The finale chain (marcusDoor / mayaScene / epilogueArrival /
// finaleCeremony) is verbatim from §5.1–§5.5. The `replies` are from §6.5.

window.STORY_SCENES = {

  // Pre-TWIST 1 micro-cutscene — plays the FIRST time the player talks
  // to Ines, before ch04-test is passed. She predicts a small ambient
  // action; we deliver it. Lighter than twist1 (no Bingo card yet), but
  // plants the same seed: this child can see the pattern.
  inesAnticipates: {
    id: 'inesAnticipates',
    promptLabel: 'Talk — Ines is watching',
    speaker: { name: 'Ines', role: 'Visitor, age 9', portrait: '👧' },
    endLabel: '…okay.',
    beats: [
      {
        text: '"Hi. Are you new? I\'m waiting for my dad. He\'s in a meeting." {lookdown}{pause:900}{back} "Wanna see something?"',
        choices: ['Sure.'],
      },
      {
        text: '"The lady at the water cooler is going to laugh in a second. Not because anything\'s funny. Just because." {point:cooler}{pause} "Watch."',
      },
      {
        text: '{watch:cooler:2600}{turn:player} "See? My dad\'s meeting is taking forever. I have a lot of time to watch the office."',
        action: 'inesAnticipates_laugh',
        choices: ['Lucky guess.', '...how did you know that?'],
        replies: ['Grown-ups always say that.', 'You asked how! Hardly anybody asks how.'],
      },
      {
        text: '"It\'s not a guess. It\'s just what happens here." {lookdown}{pause}{back} "You\'ll see more soon. The longer you stay, the more of it you see. Bye!" {wave}',
      },
    ],
  },

  twist1: {
    id: 'twist1',
    promptLabel: 'Talk — Ines has been counting',
    speaker: { name: 'Ines', role: 'Visitor, age 9', portrait: '👧' },
    endLabel: '…okay.',
    beats: [
      {
        text: '"You\'re back! You finished the second floor, right? You have the walk now. The \'I have badge access\' walk."',
        choices: ['So… your dad\'s meeting still isn\'t done?'],
      },
      {
        text: '"…Can I show you a game I made up? It\'s called *Conversation Bingo.* It\'s really easy. You\'ll get it fast." {point:cooler}',
        action: 'twist1_point',
      },
      {
        text: '"Okay: blue-folder guy is going to say \'Busy week. They say the new cohort starts soon.\' Then the tall one goes \'Did you see the Q3 numbers?\' and the other one does the laugh. {point:cooler}Watch. {pause}Waaaatch."',
      },
      {
        text: '{watch:cooler:7600}{turn:player} "Bingo."',
        action: 'twist1_exchange',
        choices: ['How did you know that?'],
      },
      {
        text: '"Because there are only six. Six conversations. I wrote them down ages ago — {offer}{pause:900}and they go in a loop, like the fish tank cleaner. Blue-folder guy does the loop nine times before lunch. On Fridays he does it ten times. I think Fridays he\'s paid more."',
        paper: 'THE 6 CONVERSACIONS',
        choices: ['Paid? They\'re… actors?'],
      },
      {
        text: '"I mean, they\'re nice! Tania — the laugh one — she brings me stickers. But she\'s not an *accountant*. One time I asked her what accounting IS and she said \'it\'s basically vibes, sweetie.\'" {pause} "The people who teach you stuff are mostly real, I think. And IT Marcus is real, he fixed my Switch. But the walking-around people? They\'re the fish tank. They make the office look like an office."',
        choices: ['Why would anyone do that?'],
      },
      {
        text: '{look:portrait}{pause:1200} "For you, dummy. It\'s all for whoever\'s doing the training. There\'s always exactly one of you, did you notice? One trainee, a zillion clappers." {turn:player}{pause} "Anyway you can\'t tell anyone I told you, because officially I am a child and I notice *nothing.*"',
        choices: ['What about your dad? The big meeting?'],
      },
      {
        text: '{lookdown}{pause:900} "The big meeting isn\'t done yet." {pause:900}{back}{spin} "The chairs still spin really fast though. Some things here are real. You kind of have to collect them."',
      },
    ],
  },

  // "You're the seventh" — the mid-game numbering reveal, promoted from a
  // one-line postPass beat (data/story_lines.js 'auto-ch09-test') to a
  // scripted scene. Trigger lives in play.js pendingSceneFor: the ch09
  // assessor NPC, tier ≥ 4, scene not seen, and the legacy postpass flag
  // not already burned (saves that saw the old dialogue form skip this).
  // The speaker card is pinned to the live assessor NPC in startStoryScene.
  seventh: {
    id: 'seventh',
    promptLabel: 'Talk — housekeeping, apparently',
    speaker: { name: 'Colleague', role: 'Chapter Test Lead', portrait: '🧑‍💼' },
    endLabel: '…Engelhardt. Floor 3.',
    beats: [
      {
        text: '"Passed. Right — you\'re far enough now, so, housekeeping: officially, this is the Kedash Corp Onboarding Curriculum."',
        choices: ['Officially?'],
      },
      {
        text: '"Internally we call it the Program. One trainee per cycle."',
        choices: ['One trainee per…?'],
      },
      {
        text: '"You\'re the seventh."',
        action: 'seventh_sting',
      },
      {
        speaker: { name: 'You', role: '', portrait: '💭' },
        thought: true,
        text: 'The seventh. Six people sat in this chair before it was mine.',
      },
      {
        text: '"Questions? …Everyone has questions. Ask Engelhardt. Floor 3, Engine Bay. She\'s *real*, so she\'s allowed to answer."',
      },
    ],
  },

  twist2: {
    id: 'twist2',
    promptLabel: 'Talk — Engelhardt has your file',
    speaker: { name: 'Dr. Priya Engelhardt', role: 'AI Operations', portrait: '👩‍🔬' },
    endLabel: '…make them proud.',
    beats: [
      {
        text: '"Your audit passed. Haiku for the tickets, Sonnet— {wave}you know what you did, that\'s the point. You\'re cleared for Floor 4. Before you go up, one piece of intellectual hygiene. You keep a business brain. Week seven. Elena\'s chapter. Client profiles — the flagship accounts. Name them for me."',
        choices: ['Northcliff Systems… Veldt & Harrow… Brightline Manufacturing…'],
      },
      {
        // Opens kedash-support/business-brain/client-profiles.md in the
        // document viewer (SYS-05) — the player's own Chapter 7
        // artifact, now annotated in a second handwriting.
        text: '"Mm. Open the file."',
        action: 'twist2_ledger',
      },
      {
        text: '"Dana Okonkwo. {pause:500}Tomás Reyes. {pause:500}Yuki Ashida. {pause:500}Cole Andrade. {pause:500}June-ho Baek. {pause:500}Margo Fell." {pause:1200} "Not customers. Candidates. Cycles one through six. When a cycle ends, the candidate becomes a customer profile — pain points and all — and the next candidate practices on them without knowing it. You\'ve been writing support replies to your predecessors since week three. Ticket CX-12? Dana filed that wording herself, on her way out. She thought the next person deserved one true thing in the pile."',
        choices: ['That\'s monstrous.', 'That\'s… actually good curriculum design.'],
        replies: ['Monstrous. Good. Keep hold of that word.', 'Good design. Fine. Don\'t stop at that word.'],
      },
      {
        text: '"It\'s both. Most load-bearing things are. Here is what I want you to take upstairs: six capable people failed this program, and the program *kept their failures and threw away their names* — until you wrote the names back in, by hand, as homework. She doesn\'t keep them out of cruelty. She keeps them because she cannot let herself forget what each one cost." {pause} "Elena calls every candidate Dana at least once. She thinks I haven\'t noticed. I notice everything; it\'s my whole personality."',
        choices: ['Who is \'she\'?'],
      },
      {
        text: '"The person whose seat you\'ve been billing tokens to since week five. The person reading every word you submit. The person in the painting, obviously — honestly, the painting is not subtle." {turn:away}{pause} "Floor 4 examines trust. Floors one through three examined competence. Different muscle. The girl in the lobby — on your way up, ask yourself who clears a nine-year-old into a secure building, every day, for three years. {back}Dismissed, Cycle 07. Make the predecessors proud. They\'re in your files; they\'ll know."',
      },
    ],
  },

  // ─── FINALE (§5) ────────────────────────────────────────────────────────

  marcusDoor: {
    id: 'marcusDoor',
    promptLabel: 'Talk — Marcus has been waiting',
    speaker: { name: 'Marcus Webb', role: 'IT Setup Lead', portrait: '👨‍🔧' },
    endLabel: '…go meet the real one.',
    beats: [
      {
        text: '"Smoke test\'s green. I watched it come up from the rack side — three years I\'ve dusted that box, and tonight it has *two* users on it." {lookdown}{pause:900}{back} "That badge was printed before you said yes. Linda hates that story. But here\'s the part nobody tells: the printer needs the permission tier *at print time.* Yours was printed at tier seven. She decided before you walked in — the rest of this was her trying to find a reason to be wrong."',
        choices: ['Why are you telling me this?'],
      },
      {
        text: '"Because six times I\'ve ridden that elevator down with somebody who almost made it, and I\'m superstitious now. Go to the elevator. Below the \'1\' there\'s a blank slot — there\'s always been a blank slot, you\'ve stood next to it for sixteen weeks. It\'s lit now. Press it. And hey— {lookdown}{pause:1500}{back}she\'s not what the building makes her look like. The building is what she\'s *afraid* she is. Go meet the real one."',
      },
    ],
  },

  mayaScene: {
    id: 'mayaScene',
    promptLabel: 'Talk — she rehearsed this',
    speaker: { name: 'Maya Kedash', role: 'CEO', portrait: '👩‍💼' },
    endLabel: 'Then let\'s go downstairs.',
    beats: [
      {
        text: '"Don\'t say \'you\'re real.\' Everyone leads with \'you\'re real\' and I never have a good answer." {point:monitors}{pause}{back} "Maya Kedash. You know that. I know you. That\'s been the asymmetry and I\'m sorry for it — sit down, Cycle 07. You\'ve earned the chair and I\'ve rehearsed this six times, so one of us will be fine."',
        choices: ['You\'ve been watching the whole time.'],
      },
      {
        text: '"Every submission. Every diff. Every time you ran /cost without being told." {look:monitors}{pause:900}{back} "I built this company on one trick: write it down well enough and you never need to be in the room. It worked. It worked so well that one day I looked up and I was the only one left in *any* room. Customers happy. Dashboards green. And every single thread of it terminating in me. I am the single point of failure of my own life. So — the training program. You want to know what it really is."',
        choices: ['It\'s a succession plan.', 'It\'s a trust checklist.'],
        replies: ['That\'s what it turns into, if it works.', 'Yes. You\'re the first one to call it by its name.'],
      },
      {
        text: '"It\'s my trust checklist. Sixteen weeks, in the exact order I learned it the hard way." {nod} "Can you write context down — CLAUDE.md, the brain, the memory layers — so the company lives outside one skull. Can you stay lean when no one\'s metering you. Can you turn your own competence into skills someone else could run. Can you tell Opus-work from Haiku-work, because that\'s just *judgment* wearing a price tag. Can you delegate — really delegate, dispatch and trust the summaries. And the last one, the one I failed: can you write your own allow, ask, deny — and then *honor it.* Rena says yours would have stopped Cycle 04. Rena does not say things like that."',
        choices: ['Why the actors? Why the whole staged office?'],
      },
      {
        text: '"Because the skills only matter under one condition: believing you\'re part of something. I couldn\'t offer a real team — I\'d automated it away. So I rented the *feeling* of one and hoped it taught the same lessons. That was the wrongest thing I did, and I knew it, and Linda has a drawer of letters that prove I knew it." {lookdown}{pause:1100} "There is exactly one person in that building who never read a script. She\'s nine. She tells everyone her father works on the third floor, because I asked her to lie about which parent." {back}{pause:1500} "The big meeting is done, by the way. I\'m going downstairs after this. She doesn\'t know yet, so look surprised."',
        choices: ['The job. Say it plainly.'],
      },
      {
        when: 'server',
        text: '"VP of AI. The second chair. Not my replacement — my *peer review.* You hold the keys I held alone: the NAS you just deployed to is this rack; your capstone session is still open on it, two terminals down from mine. You get the permissions, the hooks, the 2am pages, and the authority to tell me no. Especially the authority to tell me no." {offer}{pause} "Sixteen chapters ago I asked you to prove you could say hi to Claude. Prove you can do this: say yes to a person."',
        choices: ['Yes.'],
      },
      {
        when: '!server',   // the optional chapter 16 was not done
        text: '"VP of AI. The second chair. Not my replacement — my *peer review.* You hold the keys I held alone. This rack is one of them: there is a second terminal on it now, two down from mine. You get the permissions, the hooks, the 2am pages, and the authority to tell me no. Especially the authority to tell me no." {offer}{pause} "At the very beginning I asked you to prove you could say hi to Claude. Prove you can do this: say yes to a person."',
        choices: ['Yes.'],
      },
      {
        text: '"Then let\'s go downstairs. They\'ve been clapping on cue for three years — let\'s give them one that counts."',
      },
    ],
  },

  // The §5.5 closing exchange. Triggered by walking up to the NEW
  // ARRIVAL at the lobby doors post-finale; ends in the title card.
  epilogueArrival: {
    id: 'epilogueArrival',
    promptLabel: 'Someone looks lost — press E',
    speaker: { name: 'New Arrival', role: 'Visitor', portrait: '🧑‍💼' },
    endLabel: '…',
    beats: [
      {
        text: '"Sorry — is this the Kedash Corp orientation? I\'m supposed to—"',
      },
      {
        speaker: { name: 'Ines', role: 'Visitor, age 9', portrait: '👧' },
        text: '{watch:ines:1500} "Are you a real engineer?"',
      },
      // Which of the two depends on the case file (all nine pages read or not).
      {
        when: 'allPages',
        thought: true,
        speaker: { name: 'You', role: '', portrait: '💭' },
        text: 'Dana. Tomás. Yuki. Cole. June-ho. Margo. Six people stood where you stand now, and you have read what every one of them left behind. Nobody was there to answer them. This time somebody is.',
      },
      {
        when: '!allPages',
        thought: true,
        speaker: { name: 'You', role: '', portrait: '💭' },
        text: 'Six people stood where you stand now. You found only some of the pages they left behind, and you still do not know all their names. But you know what to say to the next one.',
      },
    ],
  },

};

// ─── Finale ceremony scripted moments (§5.4) ─────────────────────────────────
// Consumed by CeremonyManager.startFinale() via play.js. Each entry pops a
// speech bubble over the named NPC on a timeline during the crowd sequence.
// `inesLine` lands after the portrait hearts appear.
window.STORY_FINALE = {
  lines: [
    { npc: 'linda',  text: 'I printed this badge six weeks before I met you and I have felt INSANE about it every day since. Welcome, officially. Officially-officially.' },
    { npc: 'sarah',  text: 'For what it\'s worth: I\'d have just told you. Welcome anyway. …I\'m allowed to mention it now. I\'m going to mention it constantly.' },
    { npc: 'elena',  text: 'Well done, Dana. …Joke. My only one. Don\'t tell Engelhardt I know she noticed.' },
    { npc: 'rena',   text: 'Your permission tier is now my problem forever. Toast to that.' },
    { npc: 'marcus', text: 'Two users on the box.' },
    { npc: 'maya',   text: 'Two users on the box.' },
  ],
  inesLine: { npc: 'ines', text: 'She does that with the painting when she\'s happy. It used to be just for me.' },
};

// Same speech-quote clean-up as the one-line dialogue (see story_lines.js).
window.stripSpeechQuotes?.(window.STORY_SCENES);
