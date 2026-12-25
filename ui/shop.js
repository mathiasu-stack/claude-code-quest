// ─────────────────────────────────────────────────────────────────────────
// Desk Shop: what the player spends PP on.
//
// A price ladder for the whole course: 20 things, 15,000 PP together, about
// what the main path pays. Every one of them really stands somewhere in the 3D
// office: on or around the player's desk in the lobby (play/world/playerDesk.js)
// or in the Prompt Garden (`place: 'garden'`, play/world/gardenExtras.js). A new
// thing needs its model there. The shop opens from the menu and at the desk.
//
// Persistence: purchases are stored on Progress.ownedItems[]. We never
// mutate totalXP — see engine/progress.js for the spendable-PP math.
// ─────────────────────────────────────────────────────────────────────────

// Cheapest first: the shop shows them in this order.
const SHOP_ITEMS = [
  { id: 'mug',        icon: 'mug', name: 'Coffee mug',                 cost: 50,
    desc: 'A standard-issue Kedash navy ceramic. Holds warm liquids.' },
  { id: 'cactus',     icon: 'cactus', name: 'Tiny cactus',                cost: 100,
    desc: 'Low-maintenance desk companion. Survives weekends.' },
  { id: 'blinds',     icon: 'blinds', name: 'Window-blind toggle',        cost: 150,
    desc: 'Privacy on demand. Click-clack satisfaction guaranteed.' },
  { id: 'plaque_q',   icon: 'frame', name: 'Framed quarter award',       cost: 200,
    desc: 'Generic certificate. The frame is real wood. Probably.' },
  { id: 'dart',       icon: 'target', name: 'Dart-board target poster',   cost: 250,
    desc: 'Suitable for productive break-time aiming.' },
  { id: 'plush',      icon: 'bear', name: 'Stress-relief plush',        cost: 300,
    desc: 'Squeeze during meetings. HR-approved.' },
  { id: 'plaque_eoc', icon: 'plaque', name: 'Employee of the Cycle plaque', cost: 400,
    desc: 'Engraved with your name. Reflective enough to fix your hair.' },
  { id: 'sprout_hat', icon: 'strawhat', name: 'Straw hat for Sprout',    cost: 450, place: 'garden',
    desc: 'For the garden robot. It was told to wear it, so it does.' },
  { id: 'wristrest',  icon: 'wristrest', name: 'Ergonomic wristrest',        cost: 500,
    desc: 'Lumbar… for your wrists. Cleared by occupational health.' },
  { id: 'lamp',       icon: 'lamp', name: 'Green desk lamp',           cost: 600,
    desc: 'Old brass, new bulb. For the late chapters.' },
  { id: 'clock',      icon: 'clock', name: 'Carriage clock',           cost: 700,
    desc: 'It is right twice a day more often than the lobby clock.' },
  { id: 'radio',      icon: 'radio', name: 'Pocket radio',             cost: 800,
    desc: 'Finds one station. It plays the lift music.' },
  { id: 'chess',      icon: 'chess', name: 'Travel chess set',         cost: 900,
    desc: 'A game somebody left halfway. White to move.' },
  { id: 'garden_lamps', icon: 'lantern', name: 'Four garden lanterns', cost: 900, place: 'garden',
    desc: 'They stand along the gravel, so Sprout can find the way home.' },
  { id: 'monitor',    icon: 'monitor', name: 'Second screen',          cost: 1000,
    desc: 'One for the work, one for the plan.' },
  { id: 'rug',        icon: 'rug', name: 'Woven rug',                  cost: 1100,
    desc: 'Lies in front of the desk. Everybody will know where to stand.' },
  { id: 'typewriter', icon: 'typewriter', name: 'Teal typewriter',     cost: 1200,
    desc: 'No undo. Good practice for writing a clear prompt.' },
  { id: 'armchair',   icon: 'armchair', name: 'Reading armchair',      cost: 1400,
    desc: 'Dark green, one cushion. For long pages.' },
  { id: 'telescope',  icon: 'telescope', name: 'Brass telescope',      cost: 1600,
    desc: 'For the long view.' },
  { id: 'pond',       icon: 'pond', name: 'Lily pond',                 cost: 2400, place: 'garden',
    desc: 'Two goldfish, five lily pads. Please be nice to it.' },
];

function escHtmlShop(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// target: a box to draw in instead of the page (the panel at the desk in the 3D office).
let _shopTarget = null;
function renderShop(target = null) {
  _shopTarget = target instanceof Element ? target : null;
  const main = _shopTarget || document.getElementById('main-content');
  const progress = window.App?.progress || window.Progress.load();
  const spend = window.Progress.getSpendablePP(progress);
  const owned = new Set(window.Progress.ownedItemIds(progress));
  const playerName = escHtmlShop(progress.playerName || 'New Hire');

  main.innerHTML = `
    <div class="shop-view">
      <div class="shop-header">
        <div>
          <div class="shop-eyebrow">KEDASH CORP · DESK PERSONALIZATION</div>
          <h1 class="shop-title">${Icons.svg('shop')} Desk Shop</h1>
          <p class="shop-sub">Spend the PP you earn in training. What you buy stands on ${playerName}'s desk in the lobby of the 3D office, or in the Prompt Garden. Your title never goes down when you spend.</p>
        </div>
        <div class="shop-pp-card">
          <div class="shop-pp-label">Spendable PP</div>
          <div class="shop-pp-value" id="shop-pp-value">${spend.toLocaleString()}</div>
          <div class="shop-pp-foot">Total earned: ${(progress.totalXP||0).toLocaleString()}</div>
        </div>
      </div>

      <section class="my-desk-panel" aria-labelledby="my-desk-title">
        <div class="my-desk-head">
          <h2 class="my-desk-title" id="my-desk-title">My Desk</h2>
          <span class="my-desk-count" id="my-desk-count">${owned.size} of ${SHOP_ITEMS.length} things</span>
        </div>
        <div class="my-desk-surface" id="my-desk-surface">
          <div class="my-desk-row">${renderDeskSlots(owned)}</div>
          <div class="my-desk-back"></div>
          <div class="my-desk-monitor" aria-hidden="true">${Icons.mark()}</div>
          <div class="my-desk-top"></div>
          <div class="my-desk-front"></div>
        </div>
        ${owned.size === 0
          ? '<div class="my-desk-empty">Your desk is bare. Buy something below to make it yours.</div>'
          : ''}
      </section>

      <h2 class="section-title" id="shop-list-title">For sale</h2>
      <section class="shop-grid" id="shop-grid" aria-labelledby="shop-list-title">
        ${SHOP_ITEMS.map(item => renderShopCard(item, owned.has(item.id), spend)).join('')}
      </section>
    </div>
  `;

  wireShop();
}

function renderDeskSlots(ownedSet) {
  // Catalogue order, so a thing keeps its place once it is bought.
  return SHOP_ITEMS.map((item) => ownedSet.has(item.id)
    ? `<span class="desk-slot" role="img" aria-label="${escHtmlShop(item.name)}" title="${escHtmlShop(item.name)}">${Icons.svg(item.icon)}</span>`
    : '<span class="desk-slot desk-slot-ghost"></span>').join('');
}

function renderShopCard(item, ownedFlag, spend) {
  const affordable = !ownedFlag && spend >= item.cost;
  const cls = [
    'shop-card',
    ownedFlag ? 'shop-card--owned' : '',
    !ownedFlag && !affordable ? 'shop-card--locked' : '',
  ].filter(Boolean).join(' ');
  const btn = ownedFlag
    ? `<span class="shop-owned-badge">OWNED</span>`
    : `<button class="btn-primary shop-buy-btn" data-buy="${item.id}" ${affordable ? '' : 'aria-disabled="true"'}>
         ${affordable ? `Buy · ${item.cost.toLocaleString()} PP` : `${(item.cost - spend).toLocaleString()} PP to go`}<span class="sr-only"> for ${escHtmlShop(item.name)}</span>
       </button>`;
  return `
    <article class="${cls}" data-item="${item.id}" tabindex="-1" aria-labelledby="shop-name-${item.id}">
      <div class="shop-card-icon" aria-hidden="true">${Icons.svg(item.icon)}</div>
      <div class="shop-card-body">
        <h3 class="shop-card-name" id="shop-name-${item.id}">${escHtmlShop(item.name)}</h3>
        <div class="shop-card-desc">${escHtmlShop(item.desc)}${item.place === 'garden' ? ' <span class="shop-card-place">For the Prompt Garden.</span>' : ''}</div>
        <div class="shop-card-foot">
          ${!affordable ? `<span class="shop-card-cost">${item.cost.toLocaleString()} PP</span>` : ''}
          ${btn}
        </div>
      </div>
    </article>
  `;
}

function wireShop() {
  (_shopTarget || document).querySelectorAll('.shop-buy-btn[data-buy]').forEach(btn => {
    btn.addEventListener('click', e => {
      const itemId = btn.dataset.buy;
      onBuy(itemId);
    });
  });
}

function onBuy(itemId) {
  const item = SHOP_ITEMS.find(i => i.id === itemId);
  if (!item) return;
  const before = window.App.progress;
  const have = window.Progress.getSpendablePP(before);
  if (have < item.cost && !window.Progress.ownsItem(before, itemId)) {
    window.App.notice(`${item.name} costs ${item.cost} PP. You have ${have} PP to spend. Finish lessons to earn more.`);
    return;
  }
  let after = window.Progress.purchaseItem(before, item.id, item.cost);
  if (after === before) {
    // Rejected by the double-purchase guard (the UI was out of date).
    renderShop(_shopTarget);
    return;
  }
  if (window.Achievements?.sweep) after = window.Achievements.sweep(after);
  window.App.progress = after;
  window.Progress.save(after);
  // Refresh sidebar (PP doesn't change in the sidebar today, but if
  // we add spendable PP there later this keeps the contract simple).
  if (window.App.refreshSidebar) window.App.refreshSidebar();
  const at = _shopTarget?.closest('.play-shop-card') || _shopTarget?.parentElement, top = at?.scrollTop;
  renderShop(_shopTarget);
  if (at) at.scrollTop = top;
  // The Buy button is gone now: keep the keyboard on the item just bought.
  (_shopTarget || document).querySelector(`.shop-card[data-item="${item.id}"]`)?.focus({ preventScroll: !!_shopTarget });
  window.App.announce?.(`Bought ${item.name}. ${window.Progress.getSpendablePP(after)} PP left to spend.`);
}

window.Shop = {
  render: renderShop,
  ITEMS: SHOP_ITEMS,
};
