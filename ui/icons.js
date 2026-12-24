// icons.js: the game's one drawn icon set, trophy art and Kedash brand marks
// (window.Icons). Use these instead of emoji for anything that is interface:
// emoji look different on every computer.
//
//   Icons.svg('gear')              -> '<svg …>' string, 1em high, in the text colour
//   Icons.svg('gear', { size: 24, cls: 'x' })
//   Icons.chapter('ch05')          -> the icon of a chapter
//   Icons.swap('📦 Added …')        -> escaped HTML, known emoji replaced by icons
//   Icons.trophy('first-lesson')   -> trophy art, 64 x 64 (dimmed by .trophy-locked in skin.css)
//   Icons.wordmark() / Icons.mark()-> the KEDASH wordmark / the K monogram
//   Icons.path('gear')             -> the inner markup, 24 x 24 grid, 1.8 stroke, for a canvas:
//                                     Icons.dataUrl('gear', '#d9b45b', 96) loads as an <img>
(function () {
  // 24 x 24, no fill, stroke 1.8, round ends. `F` marks a small solid detail.
  const F = 'fill="currentColor" stroke="none"';
  const I = {
    // ── places and pages ──
    home:      '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.8 9.6V20h12.4V9.6"/><path d="M10 20v-5.5h4V20"/>',
    shop:      '<path d="M5 8.5h14l1 12H4z"/><path d="M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11"/>',
    building:  '<path d="M6 21V4h12v17"/><path d="M3.5 21h17"/><path d="M9.5 8h1M13.5 8h1M9.5 12h1M13.5 12h1"/><path d="M10.5 21v-4.5h3V21"/>',
    door:      '<path d="M6 21V3.5h12V21"/><path d="M3.5 21h17"/><circle cx="14.6" cy="12.5" r="1.1" ' + F + '/>',
    // ── actions ──
    play:      '<path d="M7.5 4.8v14.4L19 12z" fill="currentColor"/>',
    lock:      '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2"/>',
    check:     '<path d="m4.5 12.8 5 5L19.5 6.8"/>',
    lamp:      '<path d="M7 20.500h9M11.500 20.500l2.500-8L8.500 7"/><path d="m5 9.500 4.500-6 5 4z"/>',
    clock:     '<circle cx="12" cy="12.500" r="7.500"/><path d="M12 8v4.500l3 2M8 3.500 5 6M16 3.500 19 6"/>',
    radio:     '<rect x="3.500" y="8.500" width="17" height="11" rx="1.500"/><circle cx="8.500" cy="14" r="2.800"/><path d="M14 12h4M14 15.500h4M7 8.500 17 4"/>',
    chess:     '<path d="M8 20.500h9l-1-3H9zM9.500 17.500c0-4 3-4.500 3-7L9 12l-1.500-2.200L11.500 5l1-1.500 1 1.500c2.500 1 3.500 4 3 7.500-.3 2-.8 3-.8 5z"/>',
    monitor:   '<rect x="3" y="4.500" width="18" height="11.500" rx="1.200"/><path d="M12 16v4M8 20.500h8M6.500 8h6M6.500 11h4M16 12.500V9M18 12.500v-2"/>',
    rug:       '<path d="M5 6.500h14v11H5z"/><path d="M8 9.500h8v5H8z"/><path d="M3 7.500h2M3 10.500h2M3 13.500h2M3 16.500h2M19 7.500h2M19 10.500h2M19 13.500h2M19 16.500h2"/>',
    typewriter: '<path d="M7.500 10V3.500h9V10M4 10h16v3H4z"/><path d="M5.500 13 4 20h16l-1.500-7M8 16.500h.01M12 16.500h.01M16 16.500h.01"/>',
    armchair:  '<path d="M7 11V7a2.500 2.500 0 0 1 2.500-2.500h5A2.500 2.500 0 0 1 17 7v4"/><path d="M4 11.500a1.700 1.700 0 0 1 3.400 0V14h9.200v-2.500a1.700 1.700 0 0 1 3.400 0V18H4zM6 18v2.500M18 18v2.500"/>',
    telescope: '<path d="m4 11.500 12-6 1.800 3.600-12 6zM16.500 6.500l3-1.500 1.200 2.500-2.900 1.500"/><path d="m11 12.500-3.500 8M11 12.500l3.500 8M11 12.500v7"/>',
    strawhat:  '<ellipse cx="12" cy="15" rx="9" ry="3.200"/><path d="M7 14.200C7 9.500 8.500 7 12 7s5 2.500 5 7.200c-2.500 1.300-7.500 1.300-10 0z"/><path d="M7.200 12c2.500 1.200 7 1.200 9.600 0"/>',
    lantern:   '<path d="M8 9h8v9H8zM6.500 9 12 4l5.500 5zM6.500 18h11v2.500h-11z"/><path d="M12 11.500v4M12 4V2.500"/>',
    pond:      '<ellipse cx="12" cy="14.500" rx="9" ry="5.500"/><path d="M7 14c1.500-1 3-1 4.500 0M13 16.500c1.500-1 3-1 4.500 0"/><path d="M12.500 11.500c0-3 1.500-4 3-5 .8 1.800.5 3.800-.5 5M12.500 11.500c-.5-2-2-3-3.500-3 0 1.600 1 2.800 2 3.300"/>',
    close:     '<path d="m6 6 12 12M18 6 6 18"/>',
    menu:      '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    up:        '<path d="M12 20V4.5"/><path d="m5.5 11 6.5-6.5 6.5 6.5"/>',
    back:      '<path d="M20 12H4.5"/><path d="M11 5.5 4.5 12l6.5 6.5"/>',
    next:      '<path d="M4 12h15.5"/><path d="m13 5.5 6.5 6.5-6.5 6.5"/>',
    minus:     '<path d="M5 12h14"/>',
    search:    '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    // ── settings ──
    gear:      '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/><circle cx="12" cy="12" r="6.4"/>',
    sound:     '<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5z"/><path d="M16 9a4.2 4.2 0 0 1 0 6"/><path d="M18.6 6.3a8 8 0 0 1 0 11.4"/>',
    mute:      '<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5z"/><path d="m16.2 9.5 5 5M21.2 9.5l-5 5"/>',
    music:     '<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    voice:     '<path d="M4 5h16v11h-8l-4.5 4v-4H4z"/><path d="M8 9.3h8M8 12.3h5"/>',
    // ── status ──
    star:      '<path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.7 20l1.1-6L3.4 9.8l6-.8z"/>',
    flame:     '<path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-3.3 2.2-4.9 3.3-7.2.500 1.3 1.2 2 2.1 2.4C10.7 7 11.7 4.7 14 3c0 3 4.5 5.7 4.5 11.2C18.5 18.3 16 21 12 21z"/><path d="M12 21c-1.7 0-2.7-1.2-2.7-2.8 0-1.7 1.5-2.5 2.7-4.2 1.2 1.7 2.7 2.5 2.7 4.2 0 1.6-1 2.8-2.7 2.8z"/>',
    warning:   '<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r="1.1" ' + F + '/>',
    shield:    '<path d="M12 3.2 4.8 6v5.5c0 4.6 3 7.7 7.2 9.3 4.2-1.6 7.2-4.7 7.2-9.3V6z"/><path d="m8.8 12 2.3 2.3 4.2-4.6"/>',
    trophy:    '<path d="M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5H4.3c0 3 1.2 4.7 3.5 5M16.5 5.5h3.2c0 3-1.2 4.7-3.5 5"/><path d="M12 14v3.5M8 20.5h8M9.5 17.5h5v3h-5z"/>',
    target:    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.7"/><circle cx="12" cy="12" r="1.4" ' + F + '/>',
    spark:     '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l2.8 2.8M15.2 15.2 18 18M18 6l-2.8 2.8M8.8 15.2 6 18"/>',
    bulb:      '<path d="M9 17.5h6M10 20.5h4"/><path d="M9 17.5c0-2.5-3-3.8-3-7.5a6 6 0 0 1 12 0c0 3.7-3 5-3 7.5"/>',
    pin:       '<path d="M12 21c-3.5-4-6.3-7-6.3-10.7a6.3 6.3 0 0 1 12.6 0C18.3 14 15.5 17 12 21z"/><circle cx="12" cy="10.3" r="2.3"/>',
    cap:       '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.7V16c1.5 1.5 3.3 2.2 5.5 2.2s4-.7 5.5-2.2v-4.3"/><path d="M21.5 9.5V15"/>',
    // ── things ──
    badge:     '<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="8.5" cy="11.3" r="2"/><path d="M5.7 16c.5-1.5 1.5-2.2 2.8-2.2s2.3.700 2.8 2.2M14.5 11h3.5M14.5 14.5h3.5M9 6V4h6v2"/>',
    receipt:   '<path d="M5.5 3.5h13v17l-2.2-1.5-2.1 1.5-2.2-1.5-2.2 1.5-2.1-1.5-2.2 1.5z"/><path d="M9 8.5h6M9 12.5h6"/>',
    clip:      '<path d="m19.5 11.5-7.8 7.8a4.6 4.6 0 0 1-6.5-6.5l8.3-8.3a3 3 0 0 1 4.3 4.3l-8.2 8.2a1.5 1.5 0 0 1-2.2-2.2l7.2-7.2"/>',
    quiz:      '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="m8.3 10 1.2 1.2 2-2.3M14 10.3h2M8.3 15.5l1.2 1.2 2-2.3M14 15.8h2"/>',
    tools:     '<path d="M14.8 8.8 5.3 18.3a1.7 1.7 0 0 0 2.4 2.4l9.5-9.5"/><path d="M20.6 7.3a5 5 0 0 1-6.8 5.4l-2.5-2.5a5 5 0 0 1 5.4-6.8l-2.5 2.5.700 3 3 .8z"/>',
    box:       '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/>',
    book:      '<path d="M12 6.5C10 4.8 7 4.3 3.5 4.5v14c3.5-.2 6.5.300 8.5 2 2-1.7 5-2.2 8.5-2v-14C17 4.3 14 4.8 12 6.5z"/><path d="M12 6.5v14"/>',
    phone:     '<rect x="7" y="2.8" width="10" height="18.4" rx="2"/><path d="M11 18.2h2"/>',
    printer:   '<path d="M7 9V3.5h10V9"/><path d="M7 17H4V9h16v8h-3"/><path d="M7 14h10v6.5H7z"/>',
    person:    '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.5-4.3 3.3-6.5 7.5-6.5s7 2.2 7.5 6.5"/>',
    // ── chapters ──
    pen:       '<path d="m4 20 1-4.5L16.5 4 20 7.5 8.5 19z"/><path d="m14 6.5 3.5 3.5"/>',
    folder:    '<path d="M3.5 19V5.5h6l2 2.5h9v11z"/><path d="M3.5 11.5h17"/>',
    plan:      '<rect x="3" y="4" width="18" height="12.5" rx="1.5"/><path d="M12 16.5V20M8.5 20.5h7"/><path d="M6.5 8h3M6.5 12h5M13 8h4.5M15 12h2.5"/>',
    slash:     '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m13.7 8-3.4 8"/>',
    clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
    brain:     '<path d="M12 5.5a2.7 2.7 0 0 0-5.2-.7 3 3 0 0 0-2.3 4.4 3.3 3.3 0 0 0 .3 5.6 3 3 0 0 0 3.2 4.3A2.5 2.5 0 0 0 12 18z"/><path d="M12 5.5a2.7 2.7 0 0 1 5.2-.7 3 3 0 0 1 2.3 4.4 3.3 3.3 0 0 1-.3 5.6 3 3 0 0 1-3.2 4.3A2.5 2.5 0 0 1 12 18z"/><path d="M8.5 9.5c1.2 0 2 .7 2 2M15.5 9.5c-1.2 0-2 .7-2 2"/>',
    archive:   '<rect x="4.5" y="3" width="15" height="18" rx="1.5"/><path d="M4.5 9h15M4.5 15h15M10.5 6h3M10.5 12h3M10.5 18h3"/>',
    coin:      '<ellipse cx="12" cy="6.5" rx="7.5" ry="3"/><path d="M4.5 6.5v5.5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6.5M4.5 12v5.5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V12"/>',
    bolt:      '<path d="M13.5 2.8 5 13.5h6L10 21.2 19 10h-6.2z"/>',
    flask:     '<path d="M9 3h6M10 3v6.5L4.8 18.3A1.8 1.8 0 0 0 6.4 21h11.2a1.8 1.8 0 0 0 1.6-2.7L14 9.5V3"/><path d="M7.2 15h9.6"/>',
    engine:    '<path d="M4 18a8.5 8.5 0 1 1 16 0"/><path d="m12 15.5 4-5.5"/><circle cx="12" cy="15.5" r="1.5" ' + F + '/><path d="M6.7 14.5H5M8.2 9.8 7 8.6M19 14.5h-1.7"/>',
    plug:      '<path d="M8.5 3v5M15.5 3v5M6 8h12v3.5a6 6 0 0 1-12 0z"/><path d="M12 17.5V21"/>',
    team:      '<circle cx="12" cy="7" r="3"/><path d="M6.5 18.5c.3-4 2.3-6 5.5-6s5.2 2 5.5 6z"/><circle cx="4.8" cy="9.5" r="1.9"/><circle cx="19.2" cy="9.5" r="1.9"/><path d="M1.8 17c.1-2.2.900-3.5 2.5-3.9M22.2 17c-.1-2.2-.9-3.5-2.5-3.9"/>',
    terminal:  '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15H17"/>',
    rocket:    '<path d="M9 15.5 7 13.5C8 8 11.5 4 19.5 3.5 19 11.5 15 15 9.5 16z"/><circle cx="14.5" cy="8.5" r="1.7"/><path d="M8.3 10.5H5L3.5 13l3.5.500M12.5 14.7V18L10 19.5l-.5-3.5M5.5 16c-1.5.700-2 2.3-2 4.5 2.2 0 3.8-.5 4.5-2"/>',
    // ── Desk Shop ──
    mug:       '<path d="M5 8.5h11V17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M16 10.5h1.5a2.8 2.8 0 0 1 0 5.6H16"/><path d="M8.5 5.7c-.8-1 .8-1.7 0-2.9M12.5 5.7c-.8-1 .8-1.7 0-2.9"/>',
    cactus:    '<path d="M9.5 15V6a2.5 2.5 0 0 1 5 0v9"/><path d="M9.5 12H8a2 2 0 0 1-2-2V8.5M14.5 11H16a2 2 0 0 0 2-2V7.5"/><path d="M7 15h10l-1.2 6H8.2z"/>',
    blinds:    '<path d="M4 4h16M5.5 4v13.5h13V4M5.5 7.5h13M5.5 11h13M5.5 14.5h13M16 17.5V21"/><circle cx="16" cy="21" r=".9" ' + F + '/>',
    frame:     '<rect x="3.5" y="4.5" width="17" height="15" rx="1"/><rect x="6.8" y="7.8" width="10.4" height="8.4"/><path d="M9.5 11h5M10.5 13.5h3"/>',
    bear:      '<circle cx="7" cy="6.5" r="2.5"/><circle cx="17" cy="6.5" r="2.5"/><circle cx="12" cy="12.5" r="7.5"/><ellipse cx="12" cy="15" rx="3" ry="2.3"/><circle cx="9" cy="11" r="1" ' + F + '/><circle cx="15" cy="11" r="1" ' + F + '/>',
    plaque:    '<path d="M4 4h16v11.5L12 21l-8-5.5z"/><path d="m12 7.5 1.2 2.5 2.8.400-2 1.9.500 2.7-2.5-1.3-2.5 1.3.500-2.7-2-1.9 2.8-.4z"/>',
    wristrest: '<rect x="2.5" y="6" width="19" height="7.5" rx="1.5"/><path d="M5.5 9h.1M8.5 9h.1M11.5 9h.1M14.5 9h.1M17.5 9h.1M8 11.3h8"/><path d="M4.5 16.5h15a2 2 0 0 1 0 4h-15a2 2 0 0 1 0-4z"/>',
  };

  const CHAPTER = {
    ch01: 'building', ch05: 'pen', ch06: 'folder', ch12: 'plan', ch11: 'slash', ch03: 'clipboard', ch02: 'brain',
    ch04: 'archive', ch07: 'coin', ch08: 'bolt', ch09: 'flask', ch10: 'engine', ch13: 'plug', ch14: 'team',
    ch15: 'shield', ch16: 'terminal', ch17: 'rocket',
  };

  // Emoji that game texts put in front of a line, and the icon drawn instead.
  const EMOJI = {
    '🏢': 'building', '🏠': 'home', '🛍️': 'shop', '🔒': 'lock', '🎮': 'play', '▶': 'play', '★': 'star', '🔥': 'flame',
    '🪪': 'badge', '⚙': 'gear', '⚙️': 'gear', '🔊': 'sound', '🔇': 'mute', '🎵': 'music', '🗣': 'voice', '🗣️': 'voice',
    '⚠️': 'warning', '📱': 'phone', '🛠': 'tools', '🛠️': 'tools', '📝': 'quiz', '📦': 'box', '🏆': 'trophy', '💡': 'bulb',
    '📖': 'book', '📎': 'clip', '🛡️': 'shield', '👏': 'spark', '🎉': 'spark', '📍': 'pin', '🎯': 'target', '🔍': 'search',
    '🖨️': 'printer', '🧠': 'brain', '🧾': 'receipt', '💬': 'voice', '🎓': 'cap', '✅': 'check', '✏️': 'pen', '🗂': 'archive',
  };
  const EMOJI_RE = new RegExp(Object.keys(EMOJI).sort((a, b) => b.length - a.length).join('|'), 'gu');

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function svg(name, { size, cls = '' } = {}) {
    const inner = I[name] || I.star;
    return `<svg class="ico ico-${name}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24"${size ? ` width="${size}" height="${size}"` : ''} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
  }

  // ── Trophies ──────────────────────────────────────────────────────────────
  // Filled art in three tones: .t1 gold, .t2 light, .t3 shade, .t0 the plinth.
  // skin.css gives the tones; a locked trophy is the same shape, dimmed.
  const PLINTH = '<path class="t0" d="M17 57h30v4.5H17z"/><path class="t0" d="M21 52h22v5H21z"/><path class="t3" d="M26 54h12v1.6H26z"/>';
  const T = {
    // a seedling in a pot
    'first-lesson': '<path class="t1" d="M22 36h20l-2.5 16h-15z"/><path class="t2" d="M20 33h24v5H20z"/><path class="t3" d="M31 33V19h2v14z"/><path class="t1" d="M32 23c-1-8-6-11-14-11 0 8 5 12 14 11z"/><path class="t2" d="M32 19c0-8 5-12 14-13 1 9-4 14-14 13z"/>',
    // target and arrow
    'quiz-ace': '<path class="t3" d="M30 44h4v8h-4z"/><circle class="t1" cx="32" cy="27" r="19"/><circle class="t3" cx="32" cy="27" r="13.5"/><circle class="t2" cx="32" cy="27" r="8.5"/><circle class="t3" cx="32" cy="27" r="3.5"/><path class="t2" d="m32.8 25.5 13-13 1.6 1.6-13 13z"/><path class="t1" d="m45 12 1-6 4 3.5L54 13l-6 1.5z"/>',
    // medal on a ribbon
    'first-test-pass': '<path class="t3" d="M20 6h9l5 16-7 4z"/><path class="t2" d="M44 6h-9l-7 18 8 3z"/><circle class="t1" cx="32" cy="36" r="14.5"/><circle class="t3" cx="32" cy="36" r="10.8"/><path class="t2" d="m32 27.5 2.5 5.3 5.8.800-4.2 4 1 5.7-5.1-2.8-5.1 2.8 1-5.7-4.2-4 5.8-.8z"/>',
    // lightning bolt
    'first-try': '<path class="t1" d="M37 4 17 31h12l-4 21 22-29H34z"/><path class="t2" d="M37 4 17 31h5L37 4zM29 31l-4 21 3.5-4.6L33 31z"/>',
    // cut diamond
    'perfectionist': '<path class="t1" d="M18 13h28l9 11-23 28L9 24z"/><path class="t2" d="M18 13h14l-9 11H9zM32 13l9 11H23z"/><path class="t3" d="M46 13l9 11H41zM41 24l-9 28 23-28z"/><path class="t2" opacity=".55" d="m23 24 9 28L9 24z"/>',
    // a page with a tick
    'quiz-first': '<path class="t1" d="M17 8h30v44H17z"/><path class="t2" d="M21 12h22v36H21z"/><path class="t3" d="M25 17h14v2.500H25zM25 23h14v2.500H25z"/><path class="t1" d="m24.500 37 3-3 4.500 4.500 8.500-9 3 2.800L32 44.500z"/>',
    // a keyboard
    'practice-chapter': '<path class="t1" d="M8 22h48v26H8z"/><path class="t3" d="M11 25h42v20H11z"/><path class="t2" d="M14 28h6v5h-6zM22 28h6v5h-6zM30 28h6v5h-6zM38 28h12v5H38zM14 35h9v5h-9zM25 35h6v5h-6zM33 35h6v5h-6zM41 35h9v5h-9z"/><path class="t1" d="M22 41.500h20v2.500H22z"/>',
    // a shield with a tick
    'verified-run': '<path class="t1" d="m32 5 21 7v14c0 14-8 22-21 27C19 48 11 40 11 26V12z"/><path class="t2" d="m32 9.500 17 5.700V26c0 11.500-6.500 18-17 22.500z"/><path class="t3" d="m21 28 4-4 5.500 5.500L41 18l4 3.800-14.500 16z"/>',
    // a tulip, a tree
    'garden-5': '<path class="t3" d="M31 30h2.500v22H31z"/><path class="t2" d="M31 46c-8 0-12-4-12.500-11 7 0 12 3.500 12.500 11zM33.500 42c0-7 4-10.500 11.500-11 0 7-4 11-11.500 11z"/><path class="t1" d="M21 9l6 5 5-8 5 8 6-5v12c0 7-5 11-11 11s-11-4-11-11z"/><path class="t2" d="m32 6 5 8v17c-2 1-3 1-5 1z"/>',
    'garden-17': '<path class="t3" d="M29 34h6l1.500 18h-9z"/><circle class="t1" cx="32" cy="17" r="12.500"/><circle class="t1" cx="20" cy="27" r="9.500"/><circle class="t1" cx="44" cy="27" r="9.500"/><circle class="t2" cx="36" cy="14" r="6.500"/><circle class="t2" cx="47" cy="25" r="4.500"/><circle class="t2" cx="22" cy="25" r="4.500"/><circle class="t3" cx="28" cy="25" r="2"/><circle class="t3" cx="39" cy="28" r="2"/><circle class="t3" cx="31" cy="11" r="2"/>',
    // a desk with a lamp and a mug
    'own-desk': '<path class="t1" d="M7 34h50v5H7zM11 39h4v13h-4zM49 39h4v13h-4z"/><path class="t3" d="M34 39h15v9H34z"/><path class="t2" d="M40 42.500h3.500v2H40z"/><path class="t3" d="M15 32h11v2H15zM19.500 17l2-1.500L24 32h-3z"/><path class="t1" d="m18 14 13-6 4 9-9 2z"/><path class="t2" d="M40 25h8v9h-8zM48 27h4v5h-4v-1.500h2.500v-2H48z"/>',
    // a folder with pages
    'case-file': '<path class="t3" d="M10 14h16l4 5h24v32H10z"/><path class="t2" d="M17 9h27v30H17z"/><path class="t3" d="M21 14h19v2H21zM21 19h19v2H21zM21 24h12v2H21z"/><path class="t1" d="M6 28h48l4 24H11z"/><path class="t2" d="M28 36h11v6H28z"/>',
    // a moon over a small server
    'side-quest': '<path class="t1" d="M41 5a14 14 0 1 0 11 21A12.500 12.500 0 0 1 41 5z"/><path class="t3" d="M14 32h30v9H14zM14 43h30v9H14z"/><path class="t2" d="M18 35.500h12v2H18zM18 46.500h12v2H18z"/><circle class="t1" cx="38.500" cy="36.500" r="1.800"/><circle class="t1" cx="38.500" cy="47.500" r="1.800"/><path class="t2" d="m20 11 1.300 3.200 3.200 1.300-3.200 1.300L20 20l-1.300-3.200-3.200-1.300 3.200-1.300z"/>',
    // three books
    'chapter-clear': '<path class="t1" d="M13 41h36v11H13z"/><path class="t2" d="M17 43.5h32v6H17z"/><path class="t3" d="M17 29h36v11H17z"/><path class="t2" d="M21 31.5h32v6H21z"/><path class="t1" d="M12 17h34v11H12z"/><path class="t2" d="M16 19.5h30v6H16z"/><path class="t3" d="M34 17h5v17l-2.5-2.3L34 34z"/>',
    // a torch
    'streak-3': '<path class="t3" d="M27.5 33h9L34 52h-4z"/><path class="t1" d="M22 28h20l-3 7H25z"/><path class="t1" d="M32 28c-6 0-9-3.5-9-8 0-6 6-7.5 7-16 6 3.5 11 9 11 16 0 4.5-3 8-9 8z"/><path class="t2" d="M32 28c-3 0-4.5-1.8-4.5-4.2 0-3 3.5-4.3 4-8.8 3 2 5 5 5 8.8 0 2.4-1.5 4.2-4.5 4.2z"/>',
    // a fire bowl
    'streak-7': '<path class="t3" d="M29 44h6v8h-6z"/><path class="t1" d="M10 33h44c-1.5 8-10 12.5-22 12.5S11.5 41 10 33z"/><path class="t2" d="M9 30.5h46v4H9z"/><path class="t1" d="M32 30c-7 0-10-4-10-9 0-7 7-9 8-18 7 4 12 10 12 18 0 5-3 9-10 9z"/><path class="t2" d="M32 30c-3.5 0-5-2-5-4.7 0-3.3 4-4.8 4.5-9.8 3.5 2.2 5.5 5.5 5.5 9.8 0 2.7-1.5 4.7-5 4.7z"/><path class="t3" d="M18 30c-3.5 0-5-2-5-4.5 0-3 3-4.2 3.5-8.5 3.5 2.3 5 5 5 8.5 0 2.5-1 4.5-3.5 4.5zM46 30c3.5 0 5-2 5-4.5 0-3-3-4.2-3.5-8.5-3.5 2.3-5 5-5 8.5 0 2.5 1 4.5 3.5 4.5z"/>',
    // a volcano
    'streak-30': '<path class="t3" d="M24 24h16l15 28H9z"/><path class="t1" d="M24 24h8l-4 28H9z"/><path class="t2" d="M24 24h16l3 6-4 5-3-4-4 9-4-8-3 3-3.5-5.5z"/><path class="t1" d="M32 21c-3.5 0-5-2-5-4.7 0-3.3 4-5.3 4.5-10.3 3.5 2.2 5.5 6 5.5 10.3 0 2.7-1.5 4.7-5 4.7z"/><circle class="t2" cx="20" cy="13" r="2.3"/><circle class="t1" cx="45" cy="11" r="2.7"/><circle class="t2" cx="49" cy="20" r="1.7"/><circle class="t1" cx="15" cy="21" r="1.7"/>',
    // the big cup, wearing the graduate's cap
    'graduated': '<path class="t3" d="M30 42h4v10h-4z"/><path class="t3" d="M17 24h-7c0 9 4 13 11 13.5V34c-4-.5-6.5-2.5-7-6.5h4zM47 24h7c0 9-4 13-11 13.5V34c4-.5 6.5-2.5 7-6.5h-4z"/><path class="t1" d="M17 21h30v9c0 8.5-6 14-15 14s-15-5.5-15-14z"/><path class="t2" d="M21 21h5v12c0 4 1 7 3 9.5-5-1.5-8-6-8-12z"/><path class="t2" d="M32 4 9 13.5 32 23l23-9.5z"/><path class="t3" d="M32 23 9 13.5V16l23 9.5L55 16v-2.5z"/><path class="t1" d="M50 15.5h2v9l1.5 4h-5l1.5-4z"/>',
  };
  function trophy(id) {
    return `<svg class="trophy-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${PLINTH}${T[id] || T.graduated}</svg>`;
  }

  // ── Kedash brand ──────────────────────────────────────────────────────────
  // The same drawings as ui/brand/kedash-wordmark.svg and ui/brand/kedash-mark.svg.
  let uid = 0;
  const gold = (id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e2a6"/><stop offset=".45" stop-color="#d9b45b"/><stop offset="1" stop-color="#a67c2c"/></linearGradient></defs>`;
  const WORD = 'M25 0L65 0L64.1 4.5C57 5 53.3 8 51.8 15L37.1 85C35.7 92 38 95 44.9 95.5L44 100L4 100L4.9 95.5C12.1 95 15.7 92 17.1 85L31.8 15C33.3 8 30.9 5 24.1 4.5ZM42 57L90.2 4L99.2 4L39.3 70ZM79 0L113 0L112.1 4.5L78.1 4.5ZM54.1 47L72.5 31L92.5 88C94.5 93 97 95 102.9 95.5L102 100L56 100L56.9 95.5C65 95 68.5 93 66.7 87ZM131 0L171 0L170.1 4.5C162.9 5 159.3 8 157.8 15L143.2 85C141.7 92 144.1 95 150.9 95.5L150 100L110 100L110.9 95.5C118 95 121.7 92 123.2 85L137.8 15C139.3 8 136.9 5 130.1 4.5ZM160 0L206 0L202.3 27L197.3 27C197.5 12 191.7 6 175.7 6L158.7 6ZM150.3 46L161.3 46C168.3 46 172.2 42 174.9 34L179.9 34L173.3 65L168.3 65C169 57 166.9 53 159.9 53L148.9 53ZM140.3 94L159.3 94C176.3 94 185.7 87 193.3 70L198.3 70L189 100L139 100ZM221 0L267 0C298 0 314 19 307.5 50C301 81 277 100 246 100L200 100L200.9 95.5C208.1 95 211.7 92 213.2 85L227.8 15C229.3 8 226.9 5 220.1 4.5ZM249.7 6L231.3 94L244.3 94C265.3 94 278.6 78 284.5 50C290.4 22 283.7 6 262.7 6ZM359.3 8L366.3 8L320.1 95L312.1 95ZM359.4 -2L375.4 -2L387.9 86C388.7 92 391.1 95 396.9 95.5L396 100L352 100L352.9 95.5C361.1 95 364.7 92 363.9 86L355.2 18ZM329.8 63L364.8 63L363.5 69L328.5 69ZM298.9 95.5C306.1 95 309.5 93 313.5 88L323.5 88C320.5 93 322.1 95 328.9 95.5L328 100L298 100ZM491 0L484.3 32L479.3 32C479.1 14 471.9 5 459.9 5C449.9 5 442.9 10 441.2 18C439.3 27 446.5 31 459.2 37C475.8 44 486.1 52 482.1 71C478.3 89 461.6 102 441.6 102C430.6 102 423.2 99 418.3 94L413 100L408 100L415.4 65L420.4 65C420.1 85 427.9 95.5 441.9 95.5C452.9 95.5 461.1 90 463 81C465.1 71 456.9 67 445.2 61C428.7 54 420.3 46 424.1 28C427.7 11 443.4 -2 461.4 -2C471.4 -2 478.8 1 482.9 5L487 0ZM507 0L547 0L546.1 4.5C539 5 535.3 8 533.9 15L519.1 85C517.7 92 520 95 526.9 95.5L526 100L486 100L486.9 95.5C494.1 95 497.7 92 499.1 85L513.9 15C515.3 8 513 5 506.1 4.5ZM561 0L601 0L600.1 4.5C593 5 589.3 8 587.9 15L573.1 85C571.7 92 574 95 580.9 95.5L580 100L540 100L540.9 95.5C548 95 551.7 92 553.1 85L567.9 15C569.3 8 567 5 560.1 4.5ZM526.3 46L562.3 46L560.9 53L524.9 53Z';
  const KAY = 'M16.9 12L32.9 12L32.5 13.8C29.7 14 28.2 15.2 27.6 18L21.8 46C21.2 48.8 22.1 50 24.9 50.2L24.5 52L8.5 52L8.9 50.2C11.7 50 13.2 48.8 13.8 46L19.6 18C20.2 15.2 19.3 14 16.5 13.8ZM23.7 34.8L43 13.6L46.6 13.6L22.6 40ZM38.5 12L52.1 12L51.7 13.8L38.1 13.8ZM28.6 30.8L35.9 24.4L43.9 47.2C44.7 49.2 45.7 50 48.1 50.2L47.7 52L29.3 52L29.7 50.2C32.9 50 34.3 49.2 33.6 46.8Z';
  function wordmark(cls = '') {
    const id = 'kw' + (++uid);
    return `<svg class="kedash-wordmark ${cls}" viewBox="0 -6 604 112" role="img" aria-label="Kedash">${gold(id)}<path fill="url(#${id})" d="${WORD}"/></svg>`;
  }
  function mark(cls = '') {
    const id = 'km' + (++uid);
    return `<svg class="kedash-mark ${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${gold(id)}<rect x="2" y="2" width="60" height="60" rx="10" fill="#0f1830" stroke="url(#${id})" stroke-width="2.5"/><path fill="url(#${id})" d="${KAY}"/></svg>`;
  }

  window.Icons = {
    names: Object.keys(I), CHAPTER, svg, trophy, wordmark, mark,
    wordmarkPath: WORD,   // one filled path, viewBox as in wordmark(): new Path2D(...) for a canvas
    path: (name) => I[name] || '',
    chapter: (id, opts) => svg(CHAPTER[id] || 'book', opts),
    // How hard something is: one to three filled bars and the word.
    level: (n, label) => `<span class="lvl lvl-${n}"><span aria-hidden="true"><i></i><i></i><i></i></span>${esc(label)}</span>`,
    swap: (text) => esc(text).replace(EMOJI_RE, (m) => svg(EMOJI[m])),
    // The icon for one emoji; other text comes back escaped.
    one: (emoji) => (EMOJI[emoji] ? svg(EMOJI[emoji]) : esc(emoji)),
    dataUrl: (name, color = '#d9b45b', size = 96) => 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" color="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[name] || ''}</svg>`),
  };
})();
