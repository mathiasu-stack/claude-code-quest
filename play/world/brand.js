// brand.js: the Kedash wordmark on the signs in the building. The letters are
// the ones of ui/brand/kedash-wordmark.svg (Icons.wordmarkPath in ui/icons.js),
// so the title page, the sidebar and every wall carry the same name. It is one
// path, not a font: it looks the same on every computer and at any size.

const BOX = { w: 604, h: 100 };                  // the drawing: 604 wide, letters 100 high
export const WORDMARK_WIDTH = BOX.w;             // per 100 of height

// Centred on (cx, cy), h = height of the letters. color: one colour, or 'gold'
// for the shaded gold of the logo.
export function drawWordmark(ctx, cx, cy, h, color = 'gold') {
  const d = window.Icons?.wordmarkPath, s = h / BOX.h;
  ctx.save();
  ctx.translate(cx - BOX.w * s / 2, cy - h / 2);
  ctx.scale(s, s);
  if (color === 'gold') {
    const g = ctx.createLinearGradient(0, 0, 0, BOX.h);
    g.addColorStop(0, '#f7e2a6'); g.addColorStop(0.45, '#d9b45b'); g.addColorStop(1, '#a67c2c');
    ctx.fillStyle = g;
  } else ctx.fillStyle = color;
  if (d) ctx.fill(new Path2D(d));
  else { ctx.font = `italic 700 ${BOX.h}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KEDASH', BOX.w / 2, BOX.h / 2, BOX.w); }
  ctx.restore();
}
