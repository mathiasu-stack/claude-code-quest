// portraits.js: who has which painted portrait (window.Portraits).
//
// The one table for both the 3D dialogue box (play/ui/bustPortraits.js) and the
// 2D pages (ui/test.js). Pictures: play/assets/portraits/<file>.webp. Which ones
// exist, and their size, is in index.json next to them, written by
// scripts/portraits/build-index.mjs: run it after adding or removing a picture.
// A person without a picture keeps the small rendered face, or the emoji in 2D.
(function () {
  const DIR = 'play/assets/portraits/';

  // file: the name shown on the card, and the NPC ids this person has in the game.
  const CAST = {
    linda:            { name: 'Linda Park',           npcs: ['linda'] },
    marcus:           { name: 'Marcus Webb',          npcs: ['marcus'] },
    aisha:            { name: 'Aisha Mehta',          npcs: ['aisha'] },
    kenji:            { name: 'Kenji Tanaka',         npcs: ['kenji'] },
    diana:            { name: 'Diana Foley',          npcs: ['diana'] },
    ines:             { name: 'Ines',                 npcs: ['ines'] },
    folderman:        { name: 'Stan Vesely',          npcs: ['folderman'] },
    tania:            { name: 'Tania',                npcs: ['tania'] },
    partner:          { name: 'Arno Beck',            npcs: ['partner'] },
    maya:             { name: 'Maya Kedash',          npcs: ['maya', 'fin-maya'] },
    newhire:          { name: 'New Arrival',          npcs: ['newhire'] },
    sarah:            { name: 'Sarah Chen',           npcs: ['sarah'] },
    elena:            { name: 'Dr. Elena Vasquez',    npcs: ['elena', 'fin-elena'] },
    raj:              { name: 'Raj Patel',            npcs: ['raj'] },
    mei:              { name: 'Mei Chen',             npcs: ['mei'] },
    noor:             { name: 'Noor Ali',             npcs: ['noor'] },
    priya_engelhardt: { name: 'Dr. Priya Engelhardt', npcs: ['auto-ch10-l01'] },
    sam_okoye:        { name: 'Sam Okoye',            npcs: ['auto-ch14-l01'] },
    rena_vasquez:     { name: 'Rena Vasquez',         npcs: ['auto-ch15-l01', 'fin-rena'] },
    // People who only send test briefs on the 2D pages: no 3D character.
    jordan_kim:       { name: 'Jordan Kim',           npcs: [] },
    alex_rivera:      { name: 'Alex Rivera',          npcs: [] },
    priya_patel:      { name: 'Priya Patel',          npcs: [] },
    sam_okafor:       { name: 'Sam Okafor',           npcs: [] },
  };
  // Everybody else shares a 3D model, and one portrait per model: pool_<model>.
  const POOL = ['western_male', 'western_female', 'african_male', 'african_female', 'easian_male',
    'easian_female', 'sasian_male', 'sasian_female', 'arab_male', 'hijab_female'];
  // The player's portraits are named after the looks in play/characters/lookLadder.js.

  const byNpc = {}, byName = {};
  for (const [file, p] of Object.entries(CAST)) {
    byName[p.name] = file;
    for (const id of p.npcs) byNpc[id] = file;
  }

  let sizes = null;      // file -> [width, height], once index.json is here
  let loading = null;
  const warm = {};       // file -> Image, kept so that the picture shows at once

  function load() {
    if (!loading) {
      loading = fetch(DIR + 'index.json')
        .then((r) => (r.ok ? r.json() : {}))
        .then((j) => { sizes = j || {}; })
        .catch(() => { loading = null; });   // no connection: ask again next time
    }
    return loading;
  }
  const has = (file) => !!(file && sizes && sizes[file]);

  // An <img> for this file, or null when there is no such picture (or load()
  // has not finished). Its width and height are set, so it takes its place on
  // the page before it has arrived.
  function image(file) {
    if (!has(file)) return null;
    const img = warm[file] ? warm[file].cloneNode() : new Image();
    img.alt = '';
    [img.width, img.height] = sizes[file];
    if (!img.src) img.src = `${DIR}${file}.webp`;
    return img;
  }

  window.Portraits = {
    CAST, POOL, load, has, image,
    ready: () => !!sizes,
    forNpc: (id) => byNpc[id] || null,
    forName: (name) => byName[name] || null,
    forRig: (rig) => (POOL.includes(rig) ? `pool_${rig}` : null),
    // The file could not be loaded: don't ask for it again in this session.
    drop: (file) => { if (sizes) delete sizes[file]; delete warm[file]; },
    // Fetch a picture before it is needed. Resolves when done, either way.
    preload: (file) => new Promise((resolve) => {
      const img = warm[file] ? null : image(file);
      if (!img) return resolve();
      img.onload = () => { img.onload = img.onerror = null; warm[file] = img; resolve(); };
      img.onerror = () => { window.Portraits.drop(file); resolve(); };
    }),
    // 2D pages: an element with data-person="<Full Name>" holds an emoji, which
    // gives way to the person's face when there is a picture.
    fillFaces(root) {
      const spots = [...root.querySelectorAll('[data-person]')].filter((el) => byName[el.dataset.person]);
      if (!spots.length) return;
      load().then(() => {
        for (const el of spots) {
          const img = image(byName[el.dataset.person]);
          if (!img) continue;
          const show = () => { el.replaceChildren(img); el.classList.add('has-face'); };
          if (img.complete && img.naturalWidth) show();
          else img.onload = show;
        }
      });
    },
  };
})();
