// lookLadder.js — which rig the player wears.
//
// Owner decision (2026-12-19): no outfit picker. The player chooses Hero or
// Heroine once, when starting the game (progress.playerCharacter, never
// changed afterwards), and the look follows the level: 5 looks, one per two
// levels, from very casual (levels 1-2) to very smart (levels 9-10). The level
// comes from totalXP, which never goes down (shop purchases don't touch it),
// so the look only ever moves forward.
//
// A look whose model isn't installed yet (manifest entry missing or not
// available) falls back to the nearest smarter-or-earlier installed one: first
// the earlier tiers (the look the player already had), then the later ones.

export const LOOK_LADDER = {
  hero:    ['hero_hoodie', 'hero_weekend', 'hero', 'hero_blazer', 'hero_exec'],
  heroine: ['heroine_casual', 'heroine_weekend', 'heroine_base', 'heroine_smart', 'heroine_exec'],
};

export const CHARACTERS = ['hero', 'heroine'];

export function playerCharacter(progress) {
  const c = progress?.playerCharacter;
  return CHARACTERS.includes(c) ? c : 'hero';
}

// 0-based level index (0 = New Hire … 9 = VP of AI) from the progress save.
export function levelIndex(progress) {
  const xp = progress?.totalXP || 0;
  const lvl = window.Scoring?.getLevel?.(xp, progress);
  if (!lvl) return 0;
  // getLevel returns a copy of the LEVELS row; its rank is "Grade N".
  const m = /(\d+)/.exec(lvl.rank || '');
  return m ? Math.max(0, Math.min(9, Number(m[1]) - 1)) : 0;
}

export function lookTier(progress) {
  return Math.min(4, Math.floor(levelIndex(progress) / 2));
}

// The rig id for this player now. isAvailable(id) says whether the model is
// installed (play.js passes the manifest check).
export function playerRigId(progress, isAvailable = () => true) {
  const ladder = LOOK_LADDER[playerCharacter(progress)];
  const tier = lookTier(progress);
  for (let t = tier; t >= 0; t--) if (isAvailable(ladder[t])) return ladder[t];
  for (let t = tier + 1; t < ladder.length; t++) if (isAvailable(ladder[t])) return ladder[t];
  return 'hero';
}
