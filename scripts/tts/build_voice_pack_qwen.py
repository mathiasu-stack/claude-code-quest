"""Second half of build-voice-pack.mjs, Qwen engine: lines.json -> <out>/<sha256>.mp3 + index.json.

    D:/AI/tts/qwen3-tts/venv/Scripts/python.exe -I build_voice_pack_qwen.py lines.json <out> [--rebuild] [--keep] [--dry-run]

Same files, names, loudness, index.json and pack-recipes.json as build_voice_pack.py (Kokoro). Each piece of a line
is recorded in several takes with the voice and mood clips of qwen_voices.py; every take is measured and the best one
is kept. What is checked: the words (a speech recogniser), the end (not cut off), the length for this much text, the
voice (against its reference clip). A piece that fails is taken again, up to ROUNDS times; what still fails is listed
in <work>/report.json and kept with its best take. All takes stay in <work>/takes, so a second run is quick.
"""
import collections, difflib, hashlib, json, math, os, pathlib, re, sys, time
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import numpy as np
import voice_text

ENGINE = 'qwen-1'
MAX_TEXT = 800
FIRST, MORE, ROUNDS = 2, 2, 5     # takes in the first round, in each later one, number of rounds
BATCH = 12          # 16 needs 21 GB of graphics memory
MP3_PEAK, QUALITY = -1.5, 0.7
END_DB, SAME_MIN, LONG = -30.0, 0.25, 1.75
digest = lambda s: hashlib.sha256(s.encode('utf-8')).hexdigest()

# ── the text ─────────────────────────────────────────────────────────────────
_P = json.load(open(HERE / 'pronunciation.json', encoding='utf-8'))
SPELL = _P['qwen']
_SPELL = re.compile(r"(?<!\w)(" + '|'.join(re.escape(k) for k in sorted(SPELL, key=len, reverse=True)) + r")(?!\w)")
NAMES = {w for part in ('owner', 'names') for w in _P[part]} | {'Claude', 'Kedash'}


def pieces(say):
    """[(as the screen says it but in spoken words, as the engine gets it)]; a {} cue or paragraph starts a new piece."""
    say = re.sub(r'\s+', ' ', say.replace(' -- ', ' — ')).strip()
    n = iter(range(10 ** 6))
    say = re.sub(r'"', lambda m: '“' if next(n) % 2 == 0 else '”', say)
    out = []
    for p in say.split('{}'):
        p = p.strip()
        if re.search(r'\w', p):
            plain = voice_text.spoken_terms(p).replace('CLAUDE.md', 'Claude dot M D')
            spoken = re.sub(r'\b([A-Z])\.\.', r'\1.', _SPELL.sub(lambda m: SPELL[m[0]], plain))
            out.append((plain, spoken[0].upper() + spoken[1:]))
    return out


# ── what was understood ──────────────────────────────────────────────────────
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def number(m):
    n = int(m[0].replace(',', ''))
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + (' ' + ONES[n % 10] if n % 10 else '')
    if n < 1000:
        return ONES[n // 100] + ' hundred' + (' ' + number(re.match(r'\d+', str(n % 100))) if n % 100 else '')
    if 1990 < n < 2100:
        return 'twenty ' + (number(re.match(r'\d+', str(n % 100))) if n % 100 else 'hundred')
    return m[0]


# The same sound, written another way by the recogniser. Only true sound-alikes: a wrong word must stay visible.
ALIKE = {'woah': 'whoa', 'past': 'passed', 'versus': 'vs', "who's": 'whose', 'cue': 'queue', 'esc': 'escape', 'sua': 'sooah', 'mira': 'meera',
         'puja': 'pooja', 'lynn': 'lin', 'linh': 'lin', 'june': 'joon', 'emmy': 'emi', 'margaux': 'margo'}


def words(t):
    t = t.replace('’', "'").replace('á', 'a').replace('è', 'e').replace('%', ' percent ').replace('$', ' dollars ')
    t = re.sub(r'(\d)(st|nd|rd|th)\b', r'\1', t)
    t = re.sub(r'(\d):00\b', r'\1', t)
    t = re.sub(r'\d[\d,]*', number, re.sub(r'(\d):(\d)', r'\1 \2', t)).lower()
    t = re.sub(r'\b(ok|o\.k\.)(?!\w)', 'okay', t)
    t = re.sub(r'\bdr\b\.?', 'doctor', t)
    t = re.sub(r'\bsoo-ah\b', 'sooah', re.sub(r'(\bdot|\.) ?m\.? ?d\b', ' md', t))
    return [ALIKE.get(w, w) for w in re.findall(r"[a-z]+(?:'[a-z]+)?", t.replace('-', ' '))]


NAME_WORDS = {w for n in NAMES for w in words(n)}


def mistakes(text, said):
    """Words that differ, forgiving spelling: names, compounds and sound-alikes that a recogniser writes its own way."""
    a, b, bad = words(text), words(said), []
    for op, i, j, k, l in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'equal':
            continue
        x, y = a[i:j], b[k:l]
        jx, jy = ''.join(x).replace("'", ''), ''.join(y).replace("'", '')
        if jx == jy:
            continue
        if any(w in NAME_WORDS for w in x) and len(y) <= len(x) + 2:
            continue
        contraction = any("'" in w for w in y) != any("'" in w for w in x)
        if not contraction and jx and difflib.SequenceMatcher(None, jx, jy).ratio() >= .8 and abs(len(jx) - len(jy)) <= 2:
            continue
        if k >= len(b) - 4 and op == 'insert' and ' '.join(y) in ('you', 'thank you', 'thanks for watching', 'bye'):
            continue                                            # the recogniser makes these up from silence
        bad.append(f"{' '.join(x) or '-'}>{' '.join(y) or '-'}")
    return bad


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    lines, out, opt = json.load(open(sys.argv[1], encoding='utf-8')), pathlib.Path(sys.argv[2]).resolve(), sys.argv[3:]
    home = pathlib.Path(os.environ.get('CCQ_QWEN_HOME', 'D:/AI/tts/qwen3-tts'))
    refs, work = home / 'refs', home / 'pack' / 'work'
    in_game = out == (HERE.parent.parent / 'play/assets/voices').resolve()
    recipes = HERE / 'pack-recipes.json' if in_game else out / 'pack-recipes.json'
    direct = json.load(open(HERE / 'directions.json', encoding='utf-8'))
    old = json.load(open(recipes, encoding='utf-8')) if recipes.exists() else {}
    os.makedirs(out, exist_ok=True)
    (work / 'takes').mkdir(parents=True, exist_ok=True)

    missing = sorted({l['voice'] for l in lines if not (refs / f"{l['voice']}.bright.wav").exists()})
    if missing:
        sys.exit('no reference clips for: ' + ', '.join(missing) + '\nadd them to qwen_cast.json, then run qwen_voices.py')
    stamp = {}
    def clip_id(v, c):
        if (v, c) not in stamp:
            stamp[v, c] = hashlib.sha256((refs / f'{v}.{c}.wav').read_bytes() + (refs / f'{v}.plain.wav').read_bytes()).hexdigest()[:12]
        return stamp[v, c]

    jobs, units = {}, {}
    for l in lines:
        text = l['text'].strip()[:MAX_TEXT]
        d = next((d for d in direct['lines'] if text.startswith(d['line'])), None)
        clip = direct['moods'][d['mood']]['clip'] if d else 'plain'
        ids = []
        for plain, spoken in pieces((l.get('say') or text)[:MAX_TEXT + 100]):
            u = digest(json.dumps([ENGINE, clip_id(l['voice'], clip), spoken]))[:20]
            units[u] = dict(voice=l['voice'], clip=clip, text=spoken, want=plain)
            ids.append(u)
        jobs[digest(l['voice'] + '\n' + text) + '.mp3'] = (ids, digest(json.dumps([ENGINE, QUALITY, ids]))[:12], l)
    todo = [n for n, j in jobs.items() if '--rebuild' in opt or old.get(n) != j[1] or not (out / n).exists()]
    stale = [] if '--keep' in opt else [f for f in os.listdir(out) if f.endswith('.mp3') and f not in jobs]
    print(f'{len(jobs)} lines: {len(todo)} to record, {len(jobs) - len(todo)} unchanged; {len(stale)} files no line uses any more', flush=True)
    if '--dry-run' in opt:
        return
    units = {u: units[u] for u in dict.fromkeys(u for n in todo for u in jobs[n][0])}
    book = work / 'takes.json'
    takes = json.load(open(book, encoding='utf-8')) if book.exists() else {}
    for u in units:
        takes.setdefault(u, [])

    import soundfile as sf
    from sound import SAMPLE_RATE, LEAD_IN, TAIL, _trim, level, loudness, true_peak
    if units:
        import qwen_voices as qv
        import torch
        P = qv.prompts(sorted({(x['voice'], x['clip']) for x in units.values()}))
        mean = qv.cast_mean()
        home_vec = {v: qv.vector(qv.load(refs / f'{v}.plain.wav')) for v in {x['voice'] for x in units.values()}}
    rate = {}

    def judge():
        """Marks each take: bad words, cut-off end, strange length, other voice. Lower score is better."""
        t = [(units[u]['voice'], len(units[u]['want']), k['sec']) for u in units for k in takes[u]]
        per = lambda s: float(np.median([(sec - .4) / n for _, n, sec in s])) if s else .06
        everyone = per(t)
        for v in {x[0] for x in t}:
            mine = [x for x in t if x[0] == v]
            rate[v] = per(mine) if len(mine) >= 8 else everyone
        for u, x in units.items():
            for k in takes[u]:
                want = .4 + rate[x['voice']] * len(x['want'])
                k['stretch'] = round(k['sec'] / want, 2)
                k['bad'] = mistakes(x['want'], k['said'])
                k['flags'] = [f for f, on in (('words', k['bad']), ('end', k['tail'] > END_DB), ('voice', k['same'] < SAME_MIN and k['sec'] > 1.2),
                              ('length', abs(math.log(k['stretch'])) > math.log(LONG) and abs(k['sec'] - want) > .5)) if on]
                k['score'] = round(len(k['flags']) + .5 * len(k['bad']) + max(0, .8 - k['same']) + .5 * abs(math.log(k['stretch'])), 3)

    t0 = time.time()
    for r in range(ROUNDS):
        judge() if r or any(takes[u] for u in units) else None
        need = [u for u in units for _ in range(FIRST - len(takes[u]) if len(takes[u]) < FIRST else
                MORE if len(takes[u]) < FIRST + MORE * r and all(k['flags'] for k in takes[u]) else 0)]
        if not need:
            continue
        print(f'round {r + 1}: {len(need)} takes, {time.time() - t0:.0f} s so far', flush=True)
        got = qv.batched(qv.clone, 1000 * (r + 1) + sum(map(len, takes.values())) % 997, BATCH, [units[u]['text'] for u in need],
                         [P[units[u]['voice'], units[u]['clip']] for u in need])
        files, fresh = {}, []
        for u, x in zip(need, got):
            n = len(takes[u])
            p = work / 'takes' / f'{u}.{n}.wav'
            qv.save(p, x)
            f0, rng = qv.pitch(x)
            k = dict(sec=round(len(x) / SAMPLE_RATE, 2), tail=round(qv.tail(x), 1), same=round(qv.same(qv.vector(x), home_vec[units[u]['voice']], mean), 3), pitch=round(f0), range=round(rng, 1))
            takes[u].append(k)
            files[f'{u}.{n}'] = p
            fresh.append((f'{u}.{n}', k))
        torch.cuda.empty_cache()
        H = qv.heard(files)
        for key, k in fresh:
            k['said'] = H[key]
        json.dump(takes, open(book, 'w', encoding='utf-8'), ensure_ascii=False)
    judge()
    json.dump(takes, open(book, 'w', encoding='utf-8'), ensure_ascii=False)

    # ── finished files ──
    best = {u: min(range(len(takes[u])), key=lambda i: takes[u][i]['score']) for u in units}
    done = {n: r for n, r in old.items() if n in jobs or '--keep' in opt}
    report, failed = [], []
    for name in todo:
        ids, recipe, l = jobs[name]
        try:
            parts = []
            for u in ids:
                x = sf.read(work / 'takes' / f'{u}.{best[u]}.wav', dtype='float64')[0]
                if takes[u][best[u]]['tail'] > -40:           # the engine stops with the last sound: let it die away
                    n = int(.045 * SAMPLE_RATE)
                    x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
                parts += [_trim(level(x), .02, .08), np.zeros(int(.55 * SAMPLE_RATE))]
            pcm = level(_trim(np.concatenate(parts[:-1]), LEAD_IN, TAIL + .05))
            peak = None
            for _ in range(5):
                sf.write(out / name, pcm.astype('float32'), SAMPLE_RATE, format='MP3', subtype='MPEG_LAYER_III', bitrate_mode='VARIABLE', compression_level=QUALITY)
                y = sf.read(out / name)[0]
                over = true_peak(y) - MP3_PEAK
                if over <= 0:
                    break
                peak = (peak if peak is not None else -2.3) - over - .2
                pcm = level(pcm, peak)
            end = 20 * math.log10(np.sqrt((y[-1920:] ** 2).mean()) / (np.sqrt((y ** 2).mean()) + 1e-9) + 1e-6)
            report.append(dict(file=name, id=l['id'], voice=l['voice'], text=l['text'], sec=round(len(y) / SAMPLE_RATE, 2), lufs=round(loudness(y), 1), peak=round(true_peak(y), 1), end=round(end, 1),
                               pieces=[dict(unit=u, take=best[u], of=len(takes[u]), clip=units[u]['clip'], **takes[u][best[u]]) for u in ids]))
            done[name] = recipe
        except Exception as e:
            failed.append((l['voice'], l['text'][:60], repr(e)))
    json.dump(report, open(work / 'report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if failed:
        stale = []
    for f in stale:
        os.remove(out / f)
        done.pop(f, None)
    json.dump(done, open(recipes, 'w', encoding='utf-8', newline='\n'), indent=0, sort_keys=True)
    files = sorted(f for f in os.listdir(out) if f.endswith('.mp3'))
    with open(out / 'index.json', 'w', encoding='utf-8', newline='\n') as fh:
        json.dump({'build': digest(json.dumps([done.get(f) for f in files]))[:8], 'files': [f[:16] for f in files]}, fh, separators=(',', ':'))
    flags = collections.Counter(f for r in report for f in {f for p in r['pieces'] for f in p['flags']})
    print(f'{len(report)} recorded ({sum(r["sec"] for r in report) / 60:.1f} min), {len(stale)} stale removed, {len(files)} files, '
          f'{sum((out / f).stat().st_size for f in files) / 1e6:.1f} MB, {len(failed)} failed, {time.time() - t0:.0f} s')
    print('still flagged after all takes:', dict(flags) or 'none', '| files whose last 80 ms are not quiet:', sum(r['end'] > -35 for r in report))
    for f in failed[:10]:
        print('  FAILED', f)
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
