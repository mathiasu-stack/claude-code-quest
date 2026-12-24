"""Second half of build-voice-pack.mjs: lines.json -> <out>/<sha256>.mp3.

    python build_voice_pack.py lines.json play/assets/voices [--rebuild] [--keep]

Asks the running Kokoro service (127.0.0.1:8941) for each line that has no file
yet, encodes it as mono MP3 (libsndfile in the TTS venv; a dev-time tool, not
shipped) and removes files that no line uses any more. The file name is the
cache key of save_server.py: sha256(voice + "\\n" + text).
"""
import hashlib
import io
import json
import os
import sys
import urllib.request

import soundfile as sf

MAX_TEXT = 800   # TTS_MAX_TEXT in save_server.py


def main():
    lines = json.load(open(sys.argv[1], encoding='utf-8'))
    out, rebuild = sys.argv[2], '--rebuild' in sys.argv
    os.makedirs(out, exist_ok=True)
    wanted, made, failed, seconds = set(), 0, [], 0.0
    for i, l in enumerate(lines):
        text = l['text'].strip()[:MAX_TEXT]
        name = hashlib.sha256((l['voice'] + '\n' + text).encode('utf-8')).hexdigest() + '.mp3'
        wanted.add(name)
        dst = os.path.join(out, name)
        if os.path.exists(dst) and not rebuild:
            continue
        req = urllib.request.Request('http://127.0.0.1:8941/synth', method='POST',
                                     data=json.dumps({'voice': l['voice'], 'text': text}).encode('utf-8'),
                                     headers={'Content-Type': 'application/json'})
        try:
            wav = urllib.request.urlopen(req, timeout=60).read()
            pcm, rate = sf.read(io.BytesIO(wav), dtype='float32')
            sf.write(dst, pcm, rate, format='MP3', subtype='MPEG_LAYER_III',
                     bitrate_mode='VARIABLE', compression_level=0.6)
        except Exception as e:
            failed.append((l['voice'], text[:60], repr(e)))
            continue
        made += 1
        seconds += len(pcm) / rate
        if made % 200 == 0:
            print(f'  {i + 1}/{len(lines)}', flush=True)
    stale = [f for f in os.listdir(out) if f.endswith('.mp3') and f not in wanted]
    if '--keep' in sys.argv:   # a partial list: nothing is stale
        stale = []
    if not failed:
        for f in stale:
            os.remove(os.path.join(out, f))
    size = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out))
    print(f'{made} made ({seconds / 60:.1f} min of speech), {len(stale)} stale removed, '
          f'{len(wanted)} files, {size / 1e6:.1f} MB, {len(failed)} failed')
    for f in failed[:10]:
        print('  FAILED', f)
    sys.exit(1 if failed else 0)


main()
