"""Local Kokoro-82M voice service for Claude Code Quest (dev PC only).

save_server.py forwards /tts cache misses here when tts_config.json has
"local_tts_url" (and no Azure key). The game keeps sending Azure-style voice
names (en-US-AvaNeural ...), so the cache key and the server's voice-name
validation stay the same; this file casts each name onto a Kokoro voice.

    POST /synth   {"voice": "en-US-AvaNeural", "text": "..."}  -> audio/wav
    GET  /health  -> {"ok": true, "voices": N}

Listens on 127.0.0.1 only. Runs in the isolated venv under D:\\AI\\tts
(see D:\\AI\\tts\\README.md and start-kokoro.ps1 there):

    D:\\AI\\tts\\venv\\Scripts\\python.exe -I scripts/tts/kokoro_server.py [port]

Output is 24 kHz 16-bit mono WAV: it needs no encoder (every MP3 encoder is
LGPL LAME or similar) and plays in Android Chrome and iOS Safari <audio>.

Model: hexgrad/Kokoro-82M, Apache-2.0. The G2P (misaki) falls back to
espeak-ng (GPL-3.0, via espeakng-loader) for out-of-dictionary words; that
is a dev-time tool on this PC and is never shipped with the game.
"""
import io
import json
import re
import sys
import threading
import time
import wave
import http.server

import numpy as np
import torch
from kokoro import KModel, KPipeline

REPO = 'hexgrad/Kokoro-82M'
SAMPLE_RATE = 24000
MAX_TEXT = 800

# Azure voice name -> (Kokoro voice, or "a,b" for an averaged blend; speed).
# Kokoro has US and UK English only, so Indian / African / East-Asian
# accent buckets borrow US/UK voices. Within each client bucket
# (play/audio/voice.js AZ_VOICES) every name gets a different voice; reuse
# across buckets differs in speed. Grades: VOICES.md of Kokoro-82M.
VOICE_MAP = {
    # en-US female. Ava = Linda (casting override in voice.js).
    'en-US-AvaNeural':      ('af_heart', 1.00),    # A
    'en-US-AriaNeural':     ('af_bella', 1.00),    # A-
    'en-US-JennyNeural':    ('af_sarah', 1.00),    # C+
    'en-US-MichelleNeural': ('af_kore', 0.97),     # C+  (Maya)
    # en-US male. Andrew = Marcus.
    'en-US-AndrewNeural':   ('am_michael', 1.00),  # C+
    'en-US-GuyNeural':      ('am_fenrir', 1.00),   # C+
    'en-US-BrianNeural':    ('am_puck', 1.00),     # C+
    'en-US-DavisNeural':    ('am_fenrir,am_puck', 0.96),
    # Child: Ines (9). Kokoro has no child voice: its youngest-sounding one, raised by
    # CHILD_RAISE.
    'en-US-AnaNeural':      ('af_jessica', 0.98),
    # en-GB (arab / hijab rigs).
    'en-GB-SoniaNeural':    ('bf_emma', 1.00),     # B-
    'en-GB-LibbyNeural':    ('bf_isabella', 1.00), # C
    'en-GB-HollieNeural':   ('bf_alice', 1.00),    # D
    'en-GB-OliviaNeural':   ('bf_lily', 1.00),     # D
    'en-GB-RyanNeural':     ('bm_george', 1.00),   # C
    'en-GB-ThomasNeural':   ('bm_fable', 1.00),    # C
    'en-GB-AlfieNeural':    ('bm_lewis', 1.00),    # D+
    'en-GB-ElliotNeural':   ('bm_daniel', 1.00),   # D
    # en-IN bucket (sasian rigs).
    'en-IN-NeerjaNeural':   ('af_aoede', 1.00),    # C+
    'en-IN-AashiNeural':    ('af_nova', 1.00),     # C
    'en-IN-AnanyaNeural':   ('af_alloy', 1.00),    # C
    'en-IN-KavyaNeural':    ('bf_emma', 1.05),
    'en-IN-PrabhatNeural':  ('am_eric', 1.00),     # D
    'en-IN-AaravNeural':    ('am_liam', 1.00),     # D
    'en-IN-KunalNeural':    ('am_onyx', 1.00),     # D
    'en-IN-RehaanNeural':   ('am_michael,am_puck', 1.03),
    # African bucket (african rigs): en-NG / en-KE / en-ZA / en-TZ names.
    'en-NG-EzinneNeural':   ('af_nova', 0.95),
    'en-KE-AsiliaNeural':   ('af_aoede', 1.05),
    'en-ZA-LeahNeural':     ('bf_isabella', 0.96),
    'en-TZ-ImaniNeural':    ('af_bella', 1.05),
    'en-NG-AbeoNeural':     ('am_fenrir,am_onyx', 0.96),
    'en-KE-ChilembaNeural': ('am_echo', 1.00),     # D
    'en-ZA-LukeNeural':     ('bm_george', 1.05),
    'en-TZ-ElimuNeural':    ('am_michael', 0.95),
    # East-Asian bucket (easian rigs): en-HK / en-SG / en-PH names.
    'en-HK-YanNeural':      ('af_kore', 1.05),
    'en-SG-LunaNeural':     ('af_sarah', 0.96),
    'en-PH-RosaNeural':     ('af_alloy', 1.05),
    'en-HK-SamNeural':      ('am_puck', 1.05),
    'en-SG-WayneNeural':    ('am_eric', 0.95),
    'en-PH-JamesNeural':    ('bm_fable', 1.05),
}

# A child's throat is shorter, so pitch AND resonance are higher. Speaking
# slower and then playing the result faster by the same factor raises both
# (a plain pitch shift would sound like a cartoon): name -> factor.
CHILD_RAISE = {'en-US-AnaNeural': 1.22}

_model = None
_pipes = {}
_lock = threading.Lock()   # one GPU inference at a time


def _pipe_for(spec):
    return _pipes['b' if spec.split(',')[0].startswith('b') else 'a']


def synth(voice_name, text):
    spec, speed = VOICE_MAP[voice_name]
    raise_by = CHILD_RAISE.get(voice_name, 1.0)
    speed /= raise_by
    pipe = _pipe_for(spec)
    chunks = []
    with _lock, torch.inference_mode():
        for res in pipe(text, voice=spec, speed=speed):
            if res.audio is not None:
                chunks.append(res.audio.detach().cpu().numpy())
    if not chunks:
        return b''
    pcm = np.concatenate(chunks)
    if raise_by != 1.0:   # shorten the wave through its spectrum (no aliasing)
        n = int(len(pcm) / raise_by)
        pcm = np.fft.irfft(np.fft.rfft(pcm)[:n // 2 + 1], n) * (n / len(pcm))
        pcm = pcm * (0.5 / max(0.05, float(np.abs(pcm).max())))   # as loud as the others
    pcm = (np.clip(pcm, -1.0, 1.0) * 32767.0).astype('<i2')
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SAMPLE_RATE)
        w.writeframes(pcm.tobytes())
    return buf.getvalue()


def load():
    global _model
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    t0 = time.time()
    _model = KModel(repo_id=REPO).to(device).eval()
    for code in 'ab':
        _pipes[code] = KPipeline(lang_code=code, repo_id=REPO, model=_model)
    for spec, _ in set(VOICE_MAP.values()):     # preload every voice pack
        _pipe_for(spec).load_voice(spec)
    for name in ('en-US-AvaNeural', 'en-GB-RyanNeural'):  # warm up both G2Ps + kernels
        synth(name, 'Welcome to Kedash. Your badge is ready at the front desk.')
    print(f'[kokoro] model on {device}, {len(VOICE_MAP)} voice names, ready in {time.time() - t0:.1f}s', flush=True)


class Handler(http.server.BaseHTTPRequestHandler):
    def _json(self, code, obj):
        body = json.dumps(obj).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == '/health':
            return self._json(200, {'ok': True, 'voices': len(VOICE_MAP)})
        return self._json(404, {'ok': False})

    def do_POST(self):
        if self.path != '/synth':
            return self._json(404, {'ok': False})
        try:
            n = int(self.headers.get('Content-Length', '0') or '0')
        except ValueError:
            n = -1
        if n <= 0 or n > 16 * 1024:
            return self._json(400, {'ok': False, 'error': 'invalid body size'})
        try:
            req = json.loads(self.rfile.read(n).decode('utf-8'))
        except (ValueError, UnicodeDecodeError):
            return self._json(400, {'ok': False, 'error': 'invalid JSON'})
        voice = req.get('voice') if isinstance(req, dict) else None
        text = req.get('text') if isinstance(req, dict) else None
        if not isinstance(voice, str) or not isinstance(text, str) or not text.strip():
            return self._json(400, {'ok': False, 'error': 'voice and text required'})
        if voice not in VOICE_MAP:
            return self._json(400, {'ok': False, 'error': 'unknown voice'})
        # One paragraph: Kokoro splits on newlines into separate chunks.
        text = re.sub(r'\s+', ' ', text.strip())[:MAX_TEXT]
        t0 = time.time()
        try:
            audio = synth(voice, text)
        except Exception as e:  # never kill the service on one bad line
            print(f'[kokoro] synth failed: {e!r}', flush=True)
            return self._json(500, {'ok': False, 'error': 'synthesis failed'})
        if not audio:
            return self._json(500, {'ok': False, 'error': 'empty audio'})
        print(f'[kokoro] {voice} {len(text)} chars {time.time() - t0:.2f}s', flush=True)
        self.send_response(200)
        self.send_header('Content-Type', 'audio/wav')
        self.send_header('Content-Length', str(len(audio)))
        self.end_headers()
        self.wfile.write(audio)

    def log_message(self, fmt, *args):
        pass


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8941
    load()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler)
    srv.daemon_threads = True
    print(f'[kokoro] listening on http://127.0.0.1:{port}', flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
