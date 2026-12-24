// voiceCast.js: who speaks with which voice. The ONE casting table.
//
// Every character has a voice name of its own here, so nobody's voice depends on
// the name of a 3D model or on a hash (that gave Raj a woman's voice, and all four
// library colleagues the wrong gender). The names are written the way a speech
// service writes them; what they sound like is decided when the recordings are
// made, in VOICE_MAP of scripts/tts/kokoro_server.py. A name used here must be
// there too: scripts/tts/build-voice-pack.mjs stops if one is missing.
//
// After a change: node scripts/tts/build-voice-pack.mjs

// Named people. No two share a voice.
const PEOPLE = {
  // the seven leads
  linda:           ['f', 'en-US-AvaNeural'],
  maya:            ['f', 'en-US-MichelleNeural'],
  marcus:          ['m', 'en-US-AndrewNeural'],
  sarah:           ['f', 'en-US-AriaNeural'],
  engelhardt:      ['f', 'en-GB-AbbiNeural'],
  rena:            ['f', 'en-US-AmberNeural'],
  ines:            ['f', 'en-US-AnaNeural'],
  // the player
  'player-m':      ['m', 'en-US-GuyNeural'],
  'player-f':      ['f', 'en-US-JennyNeural'],
  // everybody else with a name in the story
  elena:           ['f', 'en-GB-BellaNeural'],
  sam:             ['m', 'en-US-TonyNeural'],
  aisha:           ['f', 'en-US-SaraNeural'],
  diana:           ['f', 'en-US-NancyNeural'],
  kenji:           ['m', 'en-US-JasonNeural'],
  raj:             ['m', 'en-IN-ArjunNeural'],
  mei:             ['f', 'en-US-JaneNeural'],
  noor:            ['f', 'en-GB-MaisieNeural'],
  tania:           ['f', 'en-AU-NatashaNeural'],
  partner:         ['m', 'en-US-ChristopherNeural'],   // Arno Beck
  folderman:       ['m', 'en-GB-OliverNeural'],        // Stan Vesely
  newhire:         ['m', 'en-US-JacobNeural'],
  'ambient-0':     ['m', 'en-IN-MadhurNeural'],        // Dev Kapoor
  'ambient-1':     ['f', 'en-IE-EmilyNeural'],         // Marta Lindqvist
  'ambient-2':     ['m', 'en-US-BrandonNeural'],       // Theo Brandt
  'ambient-3':     ['f', 'en-AU-FreyaNeural'],         // Suki Tanabe
  // signs, papers and paintings read aloud: nobody in the building
  narrator:        ['m', 'en-GB-NoahNeural'],
};
// The same person under another id.
const ALIAS = { 'auto-ch10-l01': 'engelhardt', 'auto-ch14-l01': 'sam', 'auto-ch15-l01': 'rena' };

// Chapter teachers and test leads. A voice serves at most three of them, never two
// on the same floor, and never one of the people above.
const TEACHERS = {
  'auto-ch05-l01':  ['m', 'en-IN-PrabhatNeural'],   // Vikram Reddy
  'auto-ch05-l02':  ['m', 'en-US-BrianNeural'],     // Hugo Volkov
  'auto-ch05-l03':  ['m', 'en-HK-SamNeural'],       // Joon Han
  'auto-ch05-l04':  ['f', 'en-GB-SoniaNeural'],     // Samira Khan
  'auto-ch05-test': ['f', 'en-NG-EzinneNeural'],    // Adaeze Asante
  'auto-ch06-l01':  ['f', 'en-IN-NeerjaNeural'],    // Nisha Nair
  'auto-ch06-l02':  ['m', 'en-GB-RyanNeural'],      // Bilal Khan
  'auto-ch06-l03':  ['m', 'en-NG-AbeoNeural'],      // Tunde Asante
  'auto-ch06-l04':  ['m', 'en-IN-AaravNeural'],     // Rahul Iyer
  'auto-ch06-l05':  ['f', 'en-US-EmmaNeural'],      // Petra Novak
  'auto-ch06-test': ['f', 'en-HK-YanNeural'],       // Lin Zhao
  'auto-ch12-l01':  ['m', 'en-GB-ThomasNeural'],    // Ziad Khoury
  'auto-ch12-l02':  ['m', 'en-US-DavisNeural'],     // Marek Novak
  'auto-ch12-l03':  ['m', 'en-SG-WayneNeural'],     // Wei Wong
  'auto-ch12-l04':  ['f', 'en-US-CoraNeural'],      // Camille Dubois
  'auto-ch12-l05':  ['m', 'en-KE-ChilembaNeural'],  // Sipho Dlamini
  'auto-ch12-test': ['f', 'en-IN-AashiNeural'],     // Anjali Reddy
  'auto-ch11-l01':  ['f', 'en-US-ElizabethNeural'], // Chiara Rossi
  'auto-ch11-l02':  ['f', 'en-SG-LunaNeural'],      // Soo-ah Han
  'auto-ch11-l03':  ['m', 'en-IN-KunalNeural'],     // Nikhil Singh
  'auto-ch11-l04':  ['m', 'en-US-EricNeural'],      // Sven Schmidt
  'auto-ch11-l05':  ['m', 'en-PH-JamesNeural'],     // Haruto Sato
  'auto-ch11-l06':  ['f', 'en-GB-LibbyNeural'],     // Yara Hassan
  'auto-ch11-test': ['f', 'en-KE-AsiliaNeural'],    // Imani Balogun
  'auto-ch03-l01':  ['f', 'en-IN-AnanyaNeural'],    // Meera Iyer
  'auto-ch03-l02':  ['m', 'en-GB-AlfieNeural'],     // Karim Hassan
  'auto-ch03-l03':  ['m', 'en-ZA-LukeNeural'],      // Ade Balogun
  'auto-ch03-l04':  ['f', 'en-GB-HollieNeural'],    // Dalia Saleh
  'auto-ch03-test': ['f', 'en-US-MonicaNeural'],    // Ingrid Lindgren
  'auto-ch04-l01':  ['f', 'en-PH-RosaNeural'],      // Emi Mori
  'auto-ch04-l02':  ['m', 'en-GB-ElliotNeural'],    // Samir Haddad
  'auto-ch04-test': ['f', 'en-ZA-LeahNeural'],      // Thandi Dlamini
  'auto-ch07-l01':  ['m', 'en-HK-SamNeural'],       // Daichi Nakamura
  'auto-ch07-l02':  ['f', 'en-US-AshleyNeural'],    // Anna Volkov
  'auto-ch07-l03':  ['m', 'en-TZ-ElimuNeural'],     // Emeka Obi
  'auto-ch07-l04':  ['f', 'en-IN-KavyaNeural'],     // Uma Singh
  'auto-ch07-test': ['m', 'en-US-SteffanNeural'],   // Vince Garcia
  'auto-ch08-l01':  ['f', 'en-HK-YanNeural'],       // Linh Tran
  'auto-ch08-l02':  ['m', 'en-IN-RehaanNeural'],    // Rohan Bhatt
  'auto-ch08-l03':  ['m', 'en-US-RogerNeural'],     // Lars Olsen
  'auto-ch08-l04':  ['m', 'en-SG-WayneNeural'],     // Minh Tran
  'auto-ch08-test': ['m', 'en-GB-RyanNeural'],      // Hassan Saleh
  'auto-ch09-l01':  ['f', 'en-TZ-ImaniNeural'],     // Ayo Adeyemi
  'auto-ch09-l02':  ['m', 'en-IN-PrabhatNeural'],   // Aditya Joshi
  'auto-ch09-l03':  ['f', 'en-US-EmmaNeural'],      // Clara Weber
  'auto-ch09-l04':  ['m', 'en-NG-AbeoNeural'],      // Femi Adeyemi
  'auto-ch09-test': ['f', 'en-GB-OliviaNeural'],    // Rania Khoury
  'auto-ch10-l02':  ['f', 'en-SG-LunaNeural'],      // Xiu Liu
  'auto-ch10-l03':  ['m', 'en-GB-ThomasNeural'],    // Tariq Nasser
  'auto-ch10-l04':  ['f', 'en-NG-EzinneNeural'],    // Chioma Obi
  'auto-ch10-test': ['m', 'en-PH-JamesNeural'],     // Hiroshi Mori
  'auto-ch13-l01':  ['f', 'en-US-CoraNeural'],      // Iris Andersson
  'auto-ch13-l02':  ['m', 'en-KE-ChilembaNeural'],  // Jabari Otieno
  'auto-ch13-l03':  ['f', 'en-IN-NeerjaNeural'],    // Kavya Bhatt
  'auto-ch13-l04':  ['m', 'en-US-BrianNeural'],     // Xander Rossi
  'auto-ch13-test': ['f', 'en-PH-RosaNeural'],      // Hana Sato
  'auto-ch14-l02':  ['m', 'en-US-DavisNeural'],     // Ben Andersson
  'auto-ch14-l03':  ['f', 'en-IN-AashiNeural'],     // Pooja Joshi
  'auto-ch14-l04':  ['m', 'en-GB-AlfieNeural'],     // Farid Al-Rashid
  'auto-ch14-l05':  ['f', 'en-KE-AsiliaNeural'],    // Zara Mensah
  'auto-ch14-l06':  ['m', 'en-IN-AaravNeural'],     // Kiran Desai
  'auto-ch14-test': ['f', 'en-US-ElizabethNeural'], // Giulia Conti
  'auto-ch15-l02':  ['f', 'en-GB-SoniaNeural'],     // Amira Nasser
  'auto-ch15-l03':  ['m', 'en-US-EricNeural'],      // Pablo Romero
  'auto-ch15-l04':  ['f', 'en-HK-YanNeural'],       // Aiko Nakamura
  'auto-ch15-test': ['f', 'en-US-MonicaNeural'],    // Rita Olsen
  'auto-ch16-l01':  ['f', 'en-ZA-LeahNeural'],      // Wanjiru Otieno
  'auto-ch16-l02':  ['m', 'en-HK-SamNeural'],       // Jin Zhao
  'auto-ch16-l03':  ['f', 'en-US-AshleyNeural'],    // Greta Schmidt
  'auto-ch16-l04':  ['m', 'en-ZA-LukeNeural'],      // Kofi Boateng
  'auto-ch16-l05':  ['m', 'en-IN-KunalNeural'],     // Arjun Rao
  'auto-ch16-l06':  ['m', 'en-US-SteffanNeural'],   // Felix Dubois
  'auto-ch16-l07':  ['m', 'en-SG-WayneNeural'],     // Bao Lin
  'auto-ch16-l08':  ['f', 'en-GB-LibbyNeural'],     // Huda Mahmoud
  'auto-ch16-test': ['f', 'en-TZ-ImaniNeural'],     // Aminata Diallo
};

// { voice, gender: 'male' | 'female' } for a speaker profile { id, gender }.
// `gender` is only asked for somebody who is not in the tables.
export function castVoice({ id, gender } = {}) {
  let who = String(id || 'narrator').replace(/^(fin|visit)-/, '');   // stand-ins and visitors
  who = ALIAS[who] || who;
  if (who === 'player') who = gender === 'female' ? 'player-f' : 'player-m';
  const c = PEOPLE[who] || TEACHERS[who] || (gender === 'male' ? ['m', 'en-US-BrianNeural'] : ['f', 'en-US-CoraNeural']);
  return { voice: c[1], gender: c[0] === 'f' ? 'female' : 'male' };
}
