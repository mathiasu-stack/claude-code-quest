"""Second half of build-voice-pack.mjs: lines.json -> <out>/<sha256>.mp3 + index.json.

    python -I build_voice_pack.py lines.json play/assets/voices [--rebuild] [--keep] [--dry-run]

Records each line with render() of kokoro_server.py (in this process, so the
service on 8941 needn't run and can't answer with old code), encodes it as mono
MP3 (libsndfile in the TTS venv; a dev-time tool, not shipped) and removes files
that no line uses any more, only after everything else worked. The file name is
sha256(voice + "\\n" + text), which the game computes too.

pack-recipes.json beside this script remembers how each file was made (voice or
blend, speed, pronunciation, pauses, mood). A line whose recipe changed is recorded
again; so after editing VOICE_MAP, pronunciation.json or directions.json just run it.
"""
import hashlib
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
RECIPES = os.path.join(HERE, 'pack-recipes.json')
MAX_TEXT = 800     # TTS_MAX_TEXT in save_server.py
ENGINE = 1         # raise it after changing how render() makes the sound: records everything again
MP3_PEAK = -1.5    # dBTP, in the finished file
QUALITY = 0.7      # MP3, variable rate, 0 best .. 1 smallest: about 40 kbit/s for this mono speech


def digest(s):
    return hashlib.sha256(s.encode('utf-8')).hexdigest()


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    lines = json.load(open(sys.argv[1], encoding='utf-8'))
    out, opt = sys.argv[2], sys.argv[3:]
    import soundfile as sf
    import kokoro_server as ks
    import voice_text
    direct = json.load(open(os.path.join(HERE, 'directions.json'), encoding='utf-8'))
    os.makedirs(out, exist_ok=True)
    old = json.load(open(RECIPES, encoding='utf-8')) if os.path.exists(RECIPES) else {}

    unknown = sorted({l['voice'] for l in lines} - set(ks.VOICE_MAP))
    if unknown:
        sys.exit('voices of play/audio/voiceCast.js that VOICE_MAP does not have: ' + ', '.join(unknown))

    jobs, unused = {}, {d['line'] for d in direct['lines']}
    for l in lines:
        text = l['text'].strip()[:MAX_TEXT]
        say = (l.get('say') or text)[:MAX_TEXT + 100]
        d = next((d for d in direct['lines'] if text.startswith(d['line'])), None)
        mood = direct['moods'][d['mood']] if d else {'speed': 1.0, 'pause': 1.0}
        unused.discard(d and d['line'])
        spec = ks.VOICE_MAP[l['voice']]
        recipe = digest(json.dumps([ENGINE, QUALITY, spec, voice_text.prepare(say, ks._is_british(spec[0])), mood], ensure_ascii=False))[:12]
        jobs[digest(l['voice'] + '\n' + text) + '.mp3'] = (l['voice'], say, mood, recipe)
    for d in sorted(unused if '--keep' not in opt else []):
        print('  directions.json: no line starts with', repr(d))

    todo = [n for n, j in jobs.items() if '--rebuild' in opt or old.get(n) != j[3] or not os.path.exists(os.path.join(out, n))]
    stale = [] if '--keep' in opt else [f for f in os.listdir(out) if f.endswith('.mp3') and f not in jobs]
    print(f'{len(jobs)} lines: {len(todo)} to record, {len(jobs) - len(todo)} unchanged; {len(stale)} files no line uses any more', flush=True)
    if '--dry-run' in opt:
        return

    if todo:
        try:
            ks.load(os.environ.get('CCQ_TTS_DEVICE'))
        except RuntimeError as e:      # the graphics card is full (Qwen, ComfyUI): slower, same sound
            print('  graphics card not available, using the processor:', str(e)[:80])
            ks.load('cpu')
    done = {n: r for n, r in old.items() if n in jobs or '--keep' in opt}
    failed, seconds, t0 = [], 0.0, time.time()
    for i, name in enumerate(todo):
        voice, say, mood, recipe = jobs[name]
        try:
            pcm = ks.render(voice, say, **mood)
            peak = ks.PEAK
            for _ in range(4):       # the MP3 can raise a peak by up to 2 dB: look, and leave more room
                sf.write(os.path.join(out, name), pcm.astype('float32'), ks.SAMPLE_RATE, format='MP3', subtype='MPEG_LAYER_III',
                         bitrate_mode='VARIABLE', compression_level=QUALITY)
                over = ks.true_peak(sf.read(os.path.join(out, name))[0]) - MP3_PEAK
                if over <= 0:
                    break
                peak -= over + 0.2
                pcm = ks.level(pcm, peak)
        except Exception as e:
            failed.append((voice, say[:60], repr(e)))
            continue
        done[name] = recipe
        seconds += len(pcm) / ks.SAMPLE_RATE
        if (i + 1) % 100 == 0:
            print(f'  {i + 1}/{len(todo)}  {time.time() - t0:.0f} s', flush=True)
    if failed:
        stale = []
    for f in stale:
        os.remove(os.path.join(out, f))
        done.pop(f, None)
    with open(RECIPES, 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(done, fh, indent=0, sort_keys=True)
    files = sorted(f for f in os.listdir(out) if f.endswith('.mp3'))
    with open(os.path.join(out, 'index.json'), 'w', encoding='utf-8', newline='\n') as fh:
        # `build` goes behind the file name in the game, so a browser never keeps an older take
        json.dump({'build': digest(json.dumps([done.get(f) for f in files]))[:8], 'files': [f[:16] for f in files]}, fh, separators=(',', ':'))
    size = sum(os.path.getsize(os.path.join(out, f)) for f in files)
    print(f'{len(todo) - len(failed)} recorded ({seconds / 60:.1f} min of speech), {len(stale)} stale removed, '
          f'{len(files)} files, {size / 1e6:.1f} MB, {len(failed)} failed')
    for f in failed[:10]:
        print('  FAILED', f)
    sys.exit(1 if failed else 0)


main()
