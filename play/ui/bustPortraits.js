// bustPortraits.js: the large painted portrait beside the dialogue text, the way
// classic console role-playing games show who is speaking.
//
// Who has which picture is decided by engine/portraits.js (window.Portraits).
// Speakers without one keep the small rendered face (portraitStudio.js).

let turn = 0;   // counts speakers, so a slow answer never lands on the next one

export function clearBust(host) {
  turn++;
  host?.querySelector('.dlg-bust')?.remove();
  host?.querySelector('.dlg-card')?.classList.remove('has-bust');
  host?.querySelector('.dlg-portrait')?.classList.remove('bust-face');
}

// Show portrait `file` beside the card that holds `portraitEl`, replacing the
// one of the previous speaker. Returns true when it takes its place now; if the
// picture then turns out not to load, `onMissing` draws the small face instead.
//
// The picture is a sibling of the card, not a child: the card scrolls when it is
// tall, and a scrolling box would cut the picture off at its top edge.
//
// `repaint(img)` may return another picture address (or a promise of it) to show instead: the shared
// portraits in this person's own colours.
export function applyBust(portraitEl, file, onMissing, repaint) {
  const card = portraitEl?.closest('.dlg-card');
  const host = card?.parentElement;
  if (!host) return false;
  clearBust(host);
  const P = window.Portraits;
  if (!P || !file) return false;
  if (!P.ready()) {
    // The list of pictures is still on its way: small face now, bust after.
    const mine = turn;
    P.load().then(() => { if (mine === turn && card.isConnected && P.has(file)) place(host, card, file, onMissing, repaint); });
    return false;
  }
  if (!P.has(file)) return false;
  place(host, card, file, onMissing, repaint);
  return true;
}

function place(host, card, file, onMissing, repaint) {
  const img = window.Portraits.image(file);
  img.className = 'dlg-bust';
  let painted = false;
  const mine = turn;
  const show = () => {
    if (repaint && !painted) {
      painted = true;
      let url = null;
      try { url = repaint(img); } catch (e) { console.warn('[portraits] repaint failed:', e); }
      if (url) {
        const use = (u) => { img.onload = show; img.src = u; };
        if (url.then) url.then(use, () => show()); else use(url);   // no recoloured one: the shared picture as it is
        return;
      }
    }
    img.classList.add('ready');
    // A phone held upright has no room for the picture beside the person: there
    // the face alone goes in the card's header (ui/phone.css shows one or the other).
    const small = card.querySelector('.dlg-portrait');
    if (small && mine === turn) {
      const face = new Image();
      face.alt = ''; face.src = img.src;
      small.replaceChildren(face);
      small.classList.add('bust-face');
    }
  };
  if (img.complete && img.naturalWidth) show();
  else img.onload = show;
  img.onerror = () => {
    window.Portraits.drop(file);
    if (!img.isConnected) return;
    clearBust(host);
    onMissing?.();
  };
  card.classList.add('has-bust');
  host.insertBefore(img, card);
}
