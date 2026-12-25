"""Checks finished recordings, whichever engine made them:  <qwen3-tts venv python> -I check_pack.py lines.json <pack folder>
Every line has a file and index.json knows it; the last 80 ms are near silence; the length fits the text; loudness and peak."""
import hashlib, json, os, pathlib, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding='utf-8')
import collections, math
import numpy as np
import soundfile as sf
from sound import SAMPLE_RATE, loudness, true_peak

lines, pack = json.load(open(sys.argv[1], encoding='utf-8')), pathlib.Path(sys.argv[2])
idx = json.load(open(pack / 'index.json', encoding='utf-8'))
want = {hashlib.sha256((l['voice'] + '\n' + l['text'].strip()[:800]).encode()).hexdigest(): l for l in lines}
have = {p.stem for p in pack.glob('*.mp3')}
bad = collections.defaultdict(list)
bad['no recording'] = [want[h]['text'][:70] for h in want if h not in have]
bad['no line uses it'] = [h[:16] for h in have if h not in want]
bad['index.json differs'] = sorted(set(idx['files']) ^ {h[:16] for h in have})
S = {}
for h in have & set(want):
    x = sf.read(pack / f'{h}.mp3')[0]
    S[h] = dict(sec=len(x) / SAMPLE_RATE, end=20 * math.log10(np.sqrt((x[-1920:] ** 2).mean()) / np.sqrt((x ** 2).mean()) + 1e-6), lufs=loudness(x), peak=true_peak(x))
per = collections.defaultdict(list)
for h, s in S.items():
    per[want[h]['voice']].append((s['sec'] - .8) / len(want[h]['text']))
mid = float(np.median([v for vs in per.values() for v in vs]))
for h, s in S.items():
    l = want[h]
    guess = .8 + .55 * l['say'].count('{}') + len(l['text']) * (float(np.median(per[l['voice']])) if len(per[l['voice']]) >= 8 else mid)
    tag = f"{l['id']}: {l['text'][:60]}"
    if s['end'] > -30: bad['ends hard (last 80 ms)'].append((round(s['end']), tag))
    if len(l['text']) >= 12 and not .5 < s['sec'] / guess < 1.8 and abs(s['sec'] - guess) > .8: bad['odd length'].append((round(s['sec'], 1), 'expected', round(guess, 1), tag))
    if abs(s['lufs'] + 18) > 1.5: bad['loudness'].append((round(s['lufs'], 1), tag))
    if s['peak'] > -1.4: bad['peak'].append((round(s['peak'], 1), tag))
print(f"{len(have)} files, {sum(s['sec'] for s in S.values()) / 60:.0f} min, {sum(p.stat().st_size for p in pack.glob('*.mp3')) / 1e6:.1f} MB, loudness {min(s['lufs'] for s in S.values()):.1f} to {max(s['lufs'] for s in S.values()):.1f} LUFS")
for k, v in bad.items():
    print(f'{len(v):4} {k}', *v[:12], sep='\n       ' if v else '')
sys.exit(1 if any(bad.values()) else 0)
