// story_ambient.js — Kedash Protocol ambient NPC line sets (SYS-04 / COPY-05).
//
// Act-gated six-line sets for the walking-around staff. The six-line
// loop is CANON — exactly six per act, repetition intended and
// eventually lampshaded. Line 1 is the LOOP ANCHOR: identical in every
// act (until Act IV breaks it) so attentive players can clock the system.
//
// Set selection happens at NPC spawn time (play.js → ambientLineForSlot),
// so lines refresh on floor reload only — never mid-scene.
// Copy is verbatim from design/story/kedash_protocol_scenario.md §6.6.

window.STORY_AMBIENT = {

  // ACT I (T0–T1) — the office performing an office
  act1: [
    'Busy week. They say the new cohort starts soon.',
    'Did you see the Q3 numbers? …Me neither, ha.',
    'Coffee on three is better. Don\'t ask me why.',
    'Maya\'s office? Top floor. She\'s just very busy.',
    'Is it Tuesday? It feels like a Tuesday.',
    'You\'re new! Welcome. It\'s a very nice building.',
  ],

  // ACT II (T2) — seams showing
  act2: [
    'Busy week. They say the new cohort starts soon.',
    'I\'d love to see floor four. You need the badge for it, and I haven\'t met anybody with the badge.',
    'Sorry, what was your name again? I\'m bad with names.',
    'The girl in the lobby? She comes in at half past three. Lovely child. She misses nothing.',
    'My department? Over there. Behind the plant, roughly.',
    'I\'m on my way to a meeting. I\'ll know more when I get there.',
  ],

  // ACT III (T3, post-TWIST 1) — masks on, but they know you know
  act3: [
    'Busy week. They say the new cohort starts soon.',
    'You know, don\'t you? It\'s fine. I\'ll just keep walking. Nice badge, by the way.',
    'Six lines. That\'s the whole contract. I asked for a seventh.',
    'I trained for the stage, you know. This is mostly carpet.',
    'Stickers for Ines aren\'t in the contract either. She gets them anyway.',
    'Good luck with the tests. Nobody told me to say that.',
  ],

  // ACT IV (T5+, post-TWIST 2) — warm, honest, anchor broken
  act4: [
    'Busy week. The new cohort is you, by the way. It was always just you.',
    'None of the others got to the top floor. I thought you should know. Or perhaps you shouldn\'t.',
    'I said my line to the last one every day. I never once asked her how she was.',
    'I auditioned with a juggling act. They said, just walk.',
    'There\'s a bet on you, among the six-liners. I put ten on yes.',
    'We get paid either way. I still hope it\'s you.',
  ],

  // Post-finale set (epilogue ambience, replaces all of the above)
  postFinale: [
    'They\'re keeping us on, with real jobs. I enquired about a theatre. They are thinking about it.',
    'Eight claps, every time, for three years. Yesterday I clapped eleven.',
    'The betting is closed. The money goes into stickers.',
    'We have a meeting next week. A real one. I had to ask what people do there.',
    'There\'s somebody new in the lobby. I told him where the good coffee is.',
    'Busy week. I mean it now.',
  ],

  // The third time someone gives the same answer, the player notices (scenario
  // §6.6). On floor 1 the player only misreads it. From tier 2 on it is odd, but
  // nothing here may say why, or use the words actor, script or loop: that is
  // TWIST 1. Once per person and list.
  echoThoughts: {
    tania: 'Third time. Maybe it is the only small talk she has.',
    partner: 'He told me that already. I think he likes the sentence.',
    folderman: 'That again. Maybe he is nervous around new people.',
    ines: 'She has told me that before. I think she just wants somebody to talk to.',
    other: 'The same answer again. Perhaps it was a long week for everybody.',
  },
  echoThoughtsLater: {
    tania: 'I knew what she was going to say. I don\'t know how.',
    partner: 'The same words again. He didn\'t look at me this time either.',
    folderman: 'Same folder, same sentence. I should ask him something else next time.',
    ines: 'The same words again. But she watched my face while she said them.',
    other: 'That is the third time. It is a little strange.',
  },

  // Resolve the active set for a story tier (see storyState.deriveTier).
  setForTier(tier) {
    if (tier >= 7) return this.postFinale;
    if (tier >= 5) return this.act4;
    if (tier >= 3) return this.act3;
    if (tier >= 2) return this.act2;
    return this.act1;
  },

};

// Takes the stage cues out of the lines, as for the other story files.
window.stripSpeechQuotes?.(window.STORY_AMBIENT);
