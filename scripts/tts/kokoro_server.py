"""Local Kokoro-82M voices for Claude Code Quest (dev PC only).

Two users: build_voice_pack.py imports render() and records the whole game;
and as a service, save_server.py forwards /tts misses here when tts_config.json
has "local_tts_url" (and no Azure key), so a line written today is heard before
it is recorded. The game sends voice names (play/audio/voiceCast.js decides who
has which); VOICE_MAP below decides what a name sounds like.

    POST /synth   {"voice": "en-US-AvaNeural", "text": "..."}  -> audio/wav
    GET  /health  -> {"ok": true, "voices": N}

Listens on 127.0.0.1 only. Runs in the isolated venv under D:\\AI\\tts
(see D:\\AI\\tts\\README.md and start-kokoro.ps1 there):

    D:\\AI\\tts\\venv\\Scripts\\python.exe -I scripts/tts/kokoro_server.py [port]

What render() does with a line: voice_text.py (pronunciation, pieces) -> Kokoro
per piece -> pauses at least as long as GAPS -> silence trimmed -> one loudness.

Output is 24 kHz 16-bit mono WAV: it needs no encoder and plays in Android
Chrome and iOS Safari <audio>.

Model: hexgrad/Kokoro-82M, Apache-2.0. The G2P (misaki) falls back to
espeak-ng (GPL-3.0, via espeakng-loader) for out-of-dictionary words; that
is a dev-time tool on this PC and is never shipped with the game.
"""
import io
import json
import os
import re
import sys
import threading
import time
import wave
import http.server

if os.path.isdir('D:/AI/tts/hf-cache'):      # the model is on disk: never the network
    os.environ.setdefault('HF_HOME', 'D:/AI/tts/hf-cache')
    os.environ.setdefault('HF_HUB_OFFLINE', '1')
import numpy as np
import torch
from kokoro import KModel, KPipeline

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # python -I leaves it out
import voice_text

REPO = 'hexgrad/Kokoro-82M'
SAMPLE_RATE = 24000
MAX_TEXT = 800

# Voice name -> (Kokoro voice or blend, speed). A blend is "voice:weight,..."; the
# first voice decides US or UK pronunciation. F and M stand for the average of all
# women and all men, so "F:0.3,M:-0.3" moves a voice away from a man's.
# Kokoro has US and UK English only: nobody gets an Indian, African or Asian accent.
# Grades (A best, D weak) are VOICES.md of Kokoro-82M. The seven leads each have a
# stock voice that is the main part of nobody else's.
VOICE_MAP = {
    # ── the seven leads ──
    'en-US-AvaNeural':         ('af_heart', 0.98),                      # Linda (A)
    'en-US-MichelleNeural':    ('af_kore', 0.94),                       # Maya (C+)
    'en-US-AndrewNeural':      ('am_michael', 0.98),                    # Marcus (C+)
    'en-US-AriaNeural':        ('af_aoede', 1.00),                      # Sarah (C+)
    'en-GB-AbbiNeural':        ('bf_emma', 0.94),                       # Dr. Engelhardt (B-)
    'en-US-AmberNeural':       ('af_alloy', 0.98),                      # Rena (C)
    # Ines, 9. Kokoro has no child: this is its youngest voice, moved further from the
    # adults inside the engine: 207 -> 240 Hz without touching the finished sound. She
    # still is a very young woman, not a child; that needs another engine.
    'en-US-AnaNeural':         ('af_jessica:1,F:0.6,M:-0.6', 1.04),
    # ── the player ──
    'en-US-GuyNeural':         ('am_fenrir', 1.00),                     # C+
    'en-US-JennyNeural':       ('af_sarah', 1.00),                      # C+
    # ── named people ──
    'en-GB-BellaNeural':       ('bf_isabella', 0.92),                   # Elena
    'en-US-TonyNeural':        ('am_onyx:0.6,am_fenrir:0.4', 0.96),     # Sam
    'en-US-SaraNeural':        ('af_bella', 1.05),                      # Aisha (A-)
    'en-US-NancyNeural':       ('af_nova:0.4,af_sarah:0.3,bf_emma:0.3', 0.98),   # Diana
    'en-US-JasonNeural':       ('am_puck', 1.04),                       # Kenji (C+)
    'en-IN-ArjunNeural':       ('bm_fable:0.6,am_liam:0.4', 0.98),      # Raj
    'en-US-JaneNeural':        ('af_sky:0.5,af_bella:0.5', 1.03),       # Mei
    'en-GB-MaisieNeural':      ('bf_lily:0.6,af_heart:0.4', 0.93),      # Noor
    'en-AU-NatashaNeural':     ('af_sky:0.6,af_heart:0.4', 1.06),       # Tania
    'en-US-ChristopherNeural': ('am_echo', 0.96),                       # Arno
    'en-GB-OliverNeural':      ('bm_george', 0.93),                     # Stan, the actor
    'en-US-JacobNeural':       ('am_liam:0.6,am_puck:0.4', 1.03),       # the new arrival
    'en-IN-MadhurNeural':      ('am_eric:0.5,bm_george:0.5', 1.00),     # Dev Kapoor
    'en-IE-EmilyNeural':       ('bf_alice:0.6,af_river:0.4', 0.98),     # Marta Lindqvist
    'en-US-BrandonNeural':     ('am_adam:0.5,am_puck:0.5', 1.00),       # Theo Brandt
    'en-AU-FreyaNeural':       ('af_sky:0.5,bf_lily:0.5', 1.03),        # Suki Tanabe
    'en-GB-NoahNeural':        ('bm_daniel:0.6,bm_lewis:0.4', 0.95),    # signs and papers
    # ── chapter teachers ──
    'en-US-EmmaNeural':        ('af_sarah:0.6,af_heart:0.4', 1.00),
    'en-US-CoraNeural':        ('af_bella:0.6,af_aoede:0.4', 1.00),
    'en-US-ElizabethNeural':   ('af_sarah:0.5,af_river:0.5', 0.97),
    'en-US-MonicaNeural':      ('af_bella:0.5,bf_isabella:0.5', 1.00),
    'en-US-AshleyNeural':      ('af_nova:0.5,af_sky:0.5', 1.02),
    'en-US-BrianNeural':       ('am_puck:0.7,am_echo:0.3', 1.00),
    'en-US-DavisNeural':       ('am_fenrir:0.5,am_puck:0.5', 0.97),
    'en-US-EricNeural':        ('am_echo:0.5,am_fenrir:0.5', 1.00),
    'en-US-SteffanNeural':     ('bm_george:0.5,am_puck:0.5', 0.98),
    'en-US-RogerNeural':       ('bm_lewis:0.6,am_michael:0.4', 1.00),
    'en-GB-SoniaNeural':       ('bf_isabella:0.6,bf_emma:0.4', 1.00),
    'en-GB-LibbyNeural':       ('bf_lily:0.6,bf_emma:0.4', 1.00),
    'en-GB-HollieNeural':      ('bf_alice:0.6,bf_isabella:0.4', 1.00),
    'en-GB-OliviaNeural':      ('bf_lily:0.5,af_nova:0.5', 0.98),
    'en-GB-RyanNeural':        ('bm_george:0.6,bm_daniel:0.4', 1.00),
    'en-GB-ThomasNeural':      ('bm_fable:0.6,bm_lewis:0.4', 1.00),
    'en-GB-AlfieNeural':       ('bm_george:0.5,am_fenrir:0.5', 1.02),
    'en-GB-ElliotNeural':      ('bm_daniel:0.6,am_puck:0.4', 1.00),
    'en-IN-NeerjaNeural':      ('af_nova:0.6,af_aoede:0.4', 1.00),
    'en-IN-AashiNeural':       ('af_sky:0.6,bf_alice:0.4', 1.03),
    'en-IN-AnanyaNeural':      ('af_river:0.6,bf_lily:0.4', 1.00),
    'en-IN-KavyaNeural':       ('af_sarah:0.5,bf_alice:0.5', 1.02),
    'en-IN-PrabhatNeural':     ('am_fenrir:0.5,am_liam:0.5', 1.00),
    'en-IN-AaravNeural':       ('am_puck:0.6,am_eric:0.4', 1.02),
    'en-IN-KunalNeural':       ('bm_fable:0.5,am_puck:0.5', 1.00),
    'en-IN-RehaanNeural':      ('am_puck:0.6,am_michael:0.4', 1.02),
    'en-NG-EzinneNeural':      ('af_nova:0.6,af_river:0.4', 0.97),
    'en-KE-AsiliaNeural':      ('af_bella:0.5,af_nova:0.5', 1.00),
    'en-ZA-LeahNeural':        ('bf_isabella:0.6,af_nova:0.4', 0.98),
    'en-TZ-ImaniNeural':       ('af_river:0.6,af_kore:0.4', 1.00),
    'en-NG-AbeoNeural':        ('am_fenrir:0.4,am_onyx:0.3,bm_george:0.3', 0.98),
    'en-KE-ChilembaNeural':    ('am_onyx:0.5,am_puck:0.5', 1.00),
    'en-ZA-LukeNeural':        ('bm_george:0.6,am_onyx:0.4', 1.00),
    'en-TZ-ElimuNeural':       ('am_fenrir:0.6,am_michael:0.4', 0.97),
    'en-HK-YanNeural':         ('af_sky:0.6,af_sarah:0.4', 1.02),
    'en-SG-LunaNeural':        ('af_river:0.5,af_bella:0.5', 1.02),
    'en-PH-RosaNeural':        ('af_sky:0.5,bf_isabella:0.5', 1.00),
    'en-HK-SamNeural':         ('am_liam:0.5,am_echo:0.5', 1.02),
    'en-SG-WayneNeural':       ('am_echo:0.5,bm_fable:0.5', 1.00),
    'en-PH-JamesNeural':       ('bm_fable:0.6,am_eric:0.4', 1.00),
}

# Shortest pause (seconds) after a mark inside a piece. Kokoro often runs on.
GAPS = {'.': 0.36, '!': 0.34, '?': 0.42, '…': 0.45, '—': 0.26, ';': 0.24, ':': 0.24, ',': 0.13, '“': 0.07, '”': 0.09}
LOUDNESS = -18.0       # LUFS, every line
PEAK = -2.3            # dBTP before the MP3, which adds a few tenths: under -1.5 in the file
LEAD_IN, TAIL = 0.06, 0.15   # silence kept before the first and after the last word

_model = None
_pipes = {}
_voices = {}
_lock = threading.Lock()   # one GPU inference at a time


def _is_british(spec):
    return spec.startswith('b')


def _single(name):
    return _pipes[name[0]].load_voice(name)


def _average(sex):
    names = [n.split(':')[0] for spec, _ in VOICE_MAP.values() for n in spec.split(',')]
    return torch.stack([_single(n) for n in sorted(set(n for n in names if n[1:2] == sex))]).mean(0)


def voice_tensor(spec):
    if spec not in _voices:
        parts = [(p.split(':') + ['1'])[:2] for p in spec.split(',')]
        _voices[spec] = sum((_average(n.lower()) if n in 'FM' else _single(n)) * float(w) for n, w in parts).float()
    return _voices[spec]


# ── questions ────────────────────────────────────────────────────────────────
# Measured: Kokoro ends "Is it done?" as low as "It is done." So for a yes/no question
# the melody the model planned is bent upwards from the last stressed syllable, before
# the sound is made (the finished sound is never stretched).
RISE = 5.0             # semitones above the middle of the sentence, at its end
_rising = []           # one bool per question mark in the piece being read
_ENDS = '.!?…;:—'
_stress = 'ˈˌ'


def _bend(f0, ids, durations):
    """f0: [1, 2 x frames] in Hz. ids: phoneme numbers with a 0 at both ends."""
    by_id = {v: k for k, v in _model.vocab.items()}
    ph = [by_id.get(i, '') for i in ids]
    at = np.concatenate([[0], np.cumsum(durations)]) * 2
    marks = [i for i, c in enumerate(ph) if c == '?']
    for up, q in zip(_rising, marks):
        if not up:
            continue
        a = max([i + 1 for i in range(q) if ph[i] in _ENDS] or [1])
        stressed = [i for i in range(a, q) if ph[i] == 'ˈ'] or [i for i in range(a, q) if ph[i] in _stress] or [a]
        words = f0[0, at[a]:at[q]]
        voiced = words[words > 60]
        first = stressed[-1]
        while first > a and ph[first - 1] != ' ' and stressed[-1] - first < 3:   # with its consonants
            first -= 1
        x0, x1 = int(at[first]), int(at[q])
        if len(voiced) < 4 or x1 - x0 < 4:
            continue
        mid = voiced.median()
        # The top is reached a little before the last voiced sound, which fades quickly.
        end = max(2, int(torch.nonzero(f0[0, x0:x1] > 60).max()) if (f0[0, x0:x1] > 60).any() else x1 - x0)
        t = (torch.arange(x1 - x0, device=f0.device) / (0.8 * end)).clamp(max=1)
        start = torch.minimum(f0[0, x0:x0 + 4].max().clamp(min=60), mid)
        curve = start * (mid * 2 ** (RISE / 12) / start) ** (t ** 1.2)
        now = f0[0, x0:x1]
        f0[0, x0:x1] = torch.where(now > 60, curve, now)
        f0[0, x1:min(f0.shape[1], x1 + 6)] = torch.where(f0[0, x1:x1 + 6] > 60, curve[-1], f0[0, x1:x1 + 6])
    return f0


@torch.no_grad()
def _forward(input_ids, ref_s, speed=1):
    """KModel.forward_with_tokens of kokoro 0.9.4 with _bend() in the middle."""
    m = _model
    lengths = torch.full((1,), input_ids.shape[-1], device=input_ids.device, dtype=torch.long)
    mask = torch.zeros_like(input_ids, dtype=torch.bool)
    s = ref_s[:, 128:]
    d_en = m.bert_encoder(m.bert(input_ids, attention_mask=(~mask).int())).transpose(-1, -2)
    d = m.predictor.text_encoder(d_en, s, lengths, mask)
    x, _ = m.predictor.lstm(d)
    duration = torch.sigmoid(m.predictor.duration_proj(x)).sum(axis=-1) / speed
    pred_dur = torch.round(duration).clamp(min=1).long().squeeze()
    idx = torch.repeat_interleave(torch.arange(input_ids.shape[1], device=m.device), pred_dur)
    align = torch.zeros((1, input_ids.shape[1], idx.shape[0]), device=m.device)
    align[0, idx, torch.arange(idx.shape[0])] = 1
    f0, energy = m.predictor.F0Ntrain(d.transpose(-1, -2) @ align, s)
    if any(_rising):
        f0 = _bend(f0, input_ids[0].tolist(), pred_dur.cpu().numpy())
    sound = m.text_encoder(input_ids, lengths, mask) @ align
    return m.decoder(sound, f0, energy, ref_s[:, :128]).squeeze(), pred_dur


# ── the sound ────────────────────────────────────────────────────────────────
def _frames(pcm, hop=240):
    n = max(1, len(pcm) // hop)
    x = pcm[:n * hop].reshape(n, -1) if len(pcm) >= hop else pcm.reshape(1, -1)
    return 20 * np.log10(np.sqrt(np.mean(x * x, axis=1)) + 1e-9)


def _trim(pcm, lead, tail):
    """Cut silence at both ends, keep `lead` / `tail` seconds (added if there is less)."""
    lv = _frames(pcm)
    loud = np.where(lv > lv.max() - 42)[0]
    a, b = loud[0] * 240 - int(lead * SAMPLE_RATE), (loud[-1] + 1) * 240 + int(tail * SAMPLE_RATE)
    out = np.concatenate([np.zeros(max(0, -a), pcm.dtype), pcm[max(0, a):b], np.zeros(max(0, b - len(pcm)), pcm.dtype)])
    n = 120
    out[:n] *= np.linspace(0, 1, n)
    out[-n:] *= np.linspace(1, 0, n)
    return out


def _widen(pcm, tokens, factor):
    """Make the pause after each mark at least GAPS long, by adding silence where the
    voice is already silent. Where it never gets quiet (Kokoro ran on), only a full
    stop, dash or colon is worth a cut, at the quietest point."""
    lv = _frames(pcm)
    top = np.percentile(lv, 95)
    cuts = []
    for i, t in enumerate(tokens):
        marks = [c for c in (t.phonemes or '') if c in GAPS]
        if not marks or i == len(tokens) - 1:
            continue
        want = max(GAPS[c] for c in marks) * factor
        before = next((x.end_ts for x in reversed(tokens[:i]) if x.end_ts and re.search(r'\w', x.phonemes or '')), None)
        after = next((x.start_ts for x in tokens[i + 1:] if x.start_ts and re.search(r'\w', x.phonemes or '')), None)
        if before is None or after is None:
            continue
        a, b = max(0, int((before - 0.10) * 100)), min(len(lv), int((after + 0.10) * 100) + 1)
        if b - a < 2:
            continue
        quiet = lv[a:b] < top - 30
        best = (0, 0)
        run = 0
        for k, q in enumerate(quiet):
            run = run + 1 if q else 0
            best = max(best, (run, k))
        have = best[0] / 100
        if have >= want:
            continue
        if have:
            at = a + best[1] - best[0] // 2
        elif want >= 0.2 * factor or lv[a:b].min() < top - 18:
            at = a + int(np.argmin(lv[a:b]))
        else:
            continue
        cuts.append((at * 240 + 120, want - have))
    out, last, n = [], 0, 96
    for at, add in sorted(cuts):
        if at - last < 2 * n:
            continue
        piece = pcm[last:at].copy()
        piece[-n:] *= np.linspace(1, 0, n)
        if last:
            piece[:n] *= np.linspace(0, 1, n)
        out += [piece, np.zeros(int(add * SAMPLE_RATE), pcm.dtype)]
        last = at
    piece = pcm[last:].copy()
    if last:
        piece[:n] *= np.linspace(0, 1, n)
    return np.concatenate(out + [piece])


def _k_weight(n):
    """ITU-R BS.1770 weighting as a spectrum for a signal of n samples."""
    f = np.fft.rfftfreq(n, 1 / SAMPLE_RATE)
    w = 2j * np.pi * f

    def bilinear(f0, q, vh, vb, vl):            # the analogue prototype, no warping needed below 12 kHz
        s = w / (2 * np.pi * f0)
        return (vh * s * s + vb / q * s + vl) / (s * s + s / q + 1)
    shelf = 10 ** (3.999843853973347 / 20)
    return np.abs(bilinear(1681.974450955533, 0.7071752369554196, shelf, shelf ** 0.4996667741545416, 1.0)
                  * bilinear(38.13547087602444, 0.5003270373238773, 1.0, 0.0, 0.0))


def loudness(pcm):
    """Integrated loudness in LUFS, gated like ITU-R BS.1770."""
    x = np.concatenate([pcm, np.zeros(max(0, 9600 - len(pcm)))]).astype(np.float64)
    y = np.fft.irfft(np.fft.rfft(x) * _k_weight(len(x)), len(x))
    power = np.array([np.mean(y[i:i + 9600] ** 2) for i in range(0, len(y) - 9600 + 1, 2400)])
    lufs = -0.691 + 10 * np.log10(power + 1e-12)
    keep = power[lufs > -70]
    if not len(keep):
        return -70.0
    gate = -0.691 + 10 * np.log10(keep.mean()) - 10
    return float(-0.691 + 10 * np.log10(power[lufs > gate].mean()))


def true_peak(pcm):
    return float(20 * np.log10(_peaks(pcm).max() + 1e-9))


def _peaks(pcm):
    """|signal| at 4x the rate (true peak), the maximum per original sample."""
    n = len(pcm)
    up = np.fft.irfft(np.fft.rfft(pcm), 4 * n) * 4
    return np.abs(up).reshape(n, 4).max(axis=1)


def level(pcm, peak=PEAK):
    """Same loudness for every line; the few peaks above `peak` are turned down smoothly."""
    pcm = pcm.astype(np.float64)
    pcm = pcm - pcm.mean()
    limit = 10 ** (peak / 20)
    for _ in range(4):
        pcm = pcm * 10 ** ((LOUDNESS - loudness(pcm)) / 20)
        need = np.minimum(1.0, limit / np.maximum(_peaks(pcm), 1e-9))
        if need.min() >= 1.0:
            break
        hold = 120                                        # 5 ms either side, then smoothed
        pad = np.pad(need, hold, constant_values=1.0)
        low = np.lib.stride_tricks.sliding_window_view(pad, 2 * hold + 1).min(axis=1)
        win = np.hanning(2 * hold + 1)
        soft = np.convolve(np.pad(low, hold, mode='edge'), win / win.sum(), mode='valid')
        pcm = pcm * np.minimum(soft, 1.0)
    top = _peaks(pcm).max()
    return pcm * min(1.0, limit / top)


def render(voice_name, say, speed=1.0, pause=1.0):
    """One finished line as float samples. `say` may hold “quotes” and {} (see voice_text)."""
    spec, own = VOICE_MAP[voice_name]
    british = _is_british(spec)
    pipe, voice = _pipes['b' if british else 'a'], voice_tensor(spec)
    pieces = voice_text.prepare(say, british)
    out = []
    with _lock, torch.inference_mode():
        for i, (text, gap) in enumerate(pieces):
            _rising[:] = voice_text.rising(re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', text))
            sound = [_widen(r.audio.detach().cpu().numpy().astype(np.float64), r.tokens or [], pause / speed)
                     for r in pipe(text, voice=voice, speed=own * speed) if r.audio is not None]
            if not sound:
                raise RuntimeError('no sound for: ' + text)
            out.append(_trim(np.concatenate(sound), 0.02, 0.05))
            if i < len(pieces) - 1:
                out.append(np.zeros(int(max(0.0, gap * pause / speed - 0.07) * SAMPLE_RATE)))
    return level(_trim(np.concatenate(out), LEAD_IN, TAIL))


def synth(voice_name, text):
    pcm = (np.clip(render(voice_name, text), -1.0, 1.0) * 32767.0).astype('<i2')
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SAMPLE_RATE)
        w.writeframes(pcm.tobytes())
    return buf.getvalue()


def load(device=None):
    global _model
    device = device or ('cuda' if torch.cuda.is_available() else 'cpu')
    t0 = time.time()
    _model = KModel(repo_id=REPO).to(device).eval()
    _model.forward_with_tokens = _forward
    for code in 'ab':
        _pipes[code] = KPipeline(lang_code=code, repo_id=REPO, model=_model)
    for spec, _ in set(VOICE_MAP.values()):     # preload every voice pack
        voice_tensor(spec)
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
