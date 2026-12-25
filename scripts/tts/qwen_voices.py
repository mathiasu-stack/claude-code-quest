"""Qwen3-TTS voices (Apache-2.0, local, dev PC only): the engine and the reference clips.

Every voice name of play/audio/voiceCast.js is locked to one short reference clip; the Base model copies it
for each line, so a character is the same person every time. Moods: the clip's voice says the same sentence warm,
quiet, firm and bright (speaker vector of the plain clip + a mood instruction in the CustomVoice model). A line then
copies the mood clip's delivery and the PLAIN clip's speaker vector. Measured: the voice stays, pitch and pace move.

    D:/AI/tts/qwen3-tts/venv/Scripts/python.exe -I scripts/tts/qwen_voices.py [voice name ...]

makes the clips of new voices (all that qwen_cast.json has and REFS lacks; or remakes the voices named).
Without a graphics card with 14 GB free it is very slow: batches that spill into system memory crawl.
"""
import json, os, pathlib, subprocess, sys
os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', HF_HUB_DISABLE_TELEMETRY='1', DO_NOT_TRACK='1')
import librosa
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel
from qwen_tts.inference.qwen3_tts_model import VoiceClonePromptItem

HERE = pathlib.Path(__file__).resolve().parent
HOME = pathlib.Path(os.environ.get('CCQ_QWEN_HOME', 'D:/AI/tts/qwen3-tts'))
REFS = HOME / 'refs'
ASR_PY = os.environ.get('CCQ_ASR_PYTHON', 'D:/AI/open-webui/venv/Scripts/python.exe')
SR = 24000
SAY = "The meeting room is on the second floor, just past the stairs. I'll show you where it is, and then we can begin."
ACCENT = {'US': 'General American accent', 'UK': 'Standard British accent'}
STYLE = {'warm': 'Warm and friendly, relaxed, with a small smile.', 'quiet': 'Quiet and low, soft and slow, a little sad.',
         'firm': 'Firm, serious and matter-of-fact, clipped.', 'bright': 'Lively and pleased, slightly faster.'}
# Median pitch in Hz an adult reference may have. The first Linda sounded like a girl: she was at 337.
PITCH = {'f': (150, 228), 'm': (75, 165), 'c': (300, 480)}
_models = {}


def cast():
    return {k: v for k, v in json.load(open(HERE / 'qwen_cast.json', encoding='utf-8')).items() if k[0] != '_'}


def model(kind):
    if kind not in _models:
        for k in [k for k in _models if k != 'Base']:       # never three at once
            del _models[k]
        torch.cuda.empty_cache()
        _models[kind] = Qwen3TTSModel.from_pretrained(str(HOME / 'models' / f'Qwen3-TTS-12Hz-1.7B-{kind}'), device_map='cuda:0',
                                                      dtype=torch.bfloat16, attn_implementation='sdpa')
    return _models[kind]


def batched(fn, seed, n, texts, *lists):
    """fn(texts, *lists) in slices of n with texts of similar length together; results in the order given."""
    order = sorted(range(len(texts)), key=lambda i: len(texts[i]))
    out = [None] * len(order)
    for a in range(0, len(order), n):
        ix = order[a:a + n]
        torch.manual_seed(seed + a)
        torch.cuda.manual_seed_all(seed + a)
        for i, w in zip(ix, fn([texts[i] for i in ix], *[[l[i] for i in ix] for l in lists])):
            out[i] = np.asarray(w, np.float32)
        if a // n % 10 == 9:
            print(f'    {a + len(ix)}/{len(order)}', flush=True)
        torch.cuda.empty_cache()
    return out


def design(texts, says):
    return model('VoiceDesign').generate_voice_design(text=texts, language=['English'] * len(texts), instruct=says, max_new_tokens=400)[0]


def steer(texts, vectors, moods):
    m, n = model('CustomVoice'), len(texts)
    codes, _ = m.model.generate(
        input_ids=m._tokenize_texts([m._build_assistant_text(t) for t in texts]),
        instruct_ids=[m._tokenize_texts([m._build_instruct_text(i)])[0] for i in moods],
        languages=['English'] * n, non_streaming_mode=True,
        voice_clone_prompt=dict(ref_code=None, ref_spk_embedding=vectors, x_vector_only_mode=[True] * n, icl_mode=[False] * n),
        **m._merge_generate_kwargs(max_new_tokens=400))
    return m.model.speech_tokenizer.decode([{'audio_codes': c} for c in codes])[0]


def clone(texts, prompts):
    # 12.5 steps are one second; a line that needs three times its expected length has run away
    limit = int(12.5 * (4 + max(map(len, texts)) / 14 * 2.2))
    return model('Base').generate_voice_clone(text=texts, language=['English'] * len(texts), voice_clone_prompt=prompts,
                                              non_streaming_mode=True, max_new_tokens=limit)[0]


# ── measuring ────────────────────────────────────────────────────────────────
def level(x, db=-23.0):
    return (x * 10 ** (db / 20) / (np.sqrt((x[np.abs(x) > .01] ** 2).mean()) + 1e-9)).astype(np.float32) if (np.abs(x) > .01).any() else x


def vector(x):
    """Who is speaking, as the Base model hears it."""
    with torch.inference_mode():
        return model('Base').model.extract_speaker_embedding(audio=level(x), sr=SR).float()


def same(a, b, mean):
    """1 = same voice. Compared around the average of the whole cast: the raw vectors of any two people already agree by 0.95."""
    return float(torch.nn.functional.cosine_similarity(a - mean, b - mean, dim=0))


def pitch(x):
    f, v, _ = librosa.pyin(x.astype(np.float32), fmin=60, fmax=600, sr=SR, frame_length=2048, hop_length=480)
    f = f[v]
    return (float(np.median(f)), float(12 * np.log2(np.percentile(f, 90) / np.percentile(f, 10)))) if len(f) > 5 else (0.0, 0.0)


def tail(x):
    """Level of the last 80 ms against the loudest moment (dB). Above about -30 the last sound is cut off."""
    r = np.sqrt((x[:len(x) // 480 * 480].reshape(-1, 480) ** 2).mean(1)) + 1e-9
    return float(20 * np.log10(np.sqrt((x[-1920:] ** 2).mean() + 1e-12) / np.sort(r)[-3:].mean()))


def heard(files):
    """{key: path} -> {key: what the speech recogniser (faster-whisper small.en, processor) understood}"""
    work = HOME / 'pack'
    work.mkdir(exist_ok=True)
    a, b = work / f'asr-in-{os.getpid()}.json', work / f'asr-out-{os.getpid()}.json'
    json.dump({k: str(p) for k, p in files.items()}, open(a, 'w', encoding='utf-8'))
    subprocess.run([ASR_PY, str(HERE / 'speech_check.py'), str(a), str(b)], check=True)
    said = json.load(open(b, encoding='utf-8'))
    a.unlink()
    b.unlink()
    return said


def save(p, x):
    p.parent.mkdir(parents=True, exist_ok=True)
    sf.write(p, np.clip(x, -1, 1), SR, subtype='PCM_16')


def load(p):
    return sf.read(p, dtype='float32')[0]


# ── reference clips ──────────────────────────────────────────────────────────
def meta():
    p = REFS / 'refs.json'
    return json.load(open(p, encoding='utf-8')) if p.exists() else {}


def prompts(need):
    """{(voice, clip): prompt} for clone()."""
    M, base, plain, out = meta(), model('Base'), {}, {}
    for v, clip in need:
        x = np.concatenate([load(REFS / f'{v}.{clip}.wav'), np.zeros(int(.4 * SR), np.float32)])   # silence after it: fewer hard endings
        it = base.create_voice_clone_prompt(ref_audio=(x, SR), ref_text=M[v]['text'])[0]
        if v not in plain:
            plain[v] = base.create_voice_clone_prompt(ref_audio=(load(REFS / f'{v}.plain.wav'), SR), ref_text=M[v]['text'])[0].ref_spk_embedding
        out[v, clip] = VoiceClonePromptItem(ref_code=it.ref_code, ref_spk_embedding=plain[v], x_vector_only_mode=False, icl_mode=True, ref_text=M[v]['text'])
    return out


def cast_mean():
    return torch.stack([vector(load(REFS / f'{v}.plain.wav')) for v in meta()]).mean(0)


def _right(said, text):
    import re
    w = lambda s: re.findall(r"[a-z']+", s.lower().replace('2nd', 'second'))
    return w(said) == w(text)


def make_refs(names, takes=6, mood_takes=4):
    C, M, t = cast(), meta(), HOME / 'pack' / 'ref-takes'
    new = [v for v in names if v not in M or not M[v].get('fixed')]
    if new:
        jobs = [(v, i) for v in new for i in range(takes)]
        say = lambda v: f'{C[v][2]} {ACCENT[C[v][1]]}, natural conversational speech, understated, an adult voice, close to the microphone.'
        clips = dict(zip(jobs, batched(design, 700, 16, [SAY] * len(jobs), [say(v) for v, _ in jobs])))
        for (v, i), x in clips.items():
            save(t / f'{v}.plain.{i}.wav', x)
        H = heard({f'{v}|{i}': t / f'{v}.plain.{i}.wav' for v, i in jobs})
        vec = {j: vector(x) for j, x in clips.items()}
        have = {v: vector(load(REFS / f'{v}.plain.wav')) for v in M if v not in new}
        mean = torch.stack(list(vec.values()) + list(have.values())).mean(0)
        for v in new:
            lo, hi = PITCH[C[v][0]]
            rows = []
            for i in range(takes):
                p, rng = pitch(clips[v, i])
                twin = max([same(vec[v, i], h, mean) for o, h in have.items() if C[o][0] == C[v][0]] or [-1])
                off = max(0, lo - p, p - hi) / 10            # outside the pitch of an adult
                rows.append((twin + off + (0 if _right(H[f'{v}|{i}'], SAY) else 1) + (rng < 4) * .3 + (rng > 15) * .3, i, round(p), round(rng, 1), round(twin, 2)))
            s, i, p, rng, twin = min(rows)
            print(v, 'take', i, 'pitch', p, 'range', rng, 'nearest other', twin, '' if s < 1 else '  <-- CHECK', flush=True)
            save(REFS / f'{v}.plain.wav', clips[v, i])
            have[v] = vec[v, i]
            M[v] = {'text': SAY, 'pitch': p, 'nearest': twin}
        json.dump(M, open(REFS / 'refs.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    # moods
    jobs = [(v, m, i) for v in names for m in STYLE for i in range(mood_takes)]
    plain = {v: load(REFS / f'{v}.plain.wav') for v in names}
    vec = {v: vector(x) for v, x in plain.items()}
    mean = cast_mean()
    clips = dict(zip(jobs, batched(steer, 900, 16, [M[v]['text'] for v, _, _ in jobs], [vec[v] for v, _, _ in jobs], [STYLE[m] for _, m, _ in jobs])))
    for (v, m, i), x in clips.items():
        save(t / f'{v}.{m}.{i}.wav', x)
    H = heard({'|'.join(map(str, j)): t / f'{j[0]}.{j[1]}.{j[2]}.wav' for j in jobs})
    for v in names:
        p0, _ = pitch(plain[v])
        for m in STYLE:
            rows = []
            for i in range(mood_takes):
                x = clips[v, m, i]
                p, _ = pitch(x)
                up, slow = 12 * np.log2(max(p, 1) / p0), len(x) / len(plain[v])
                wrong = {'quiet': max(0, up - 1) * .1 + max(0, 1.05 - slow), 'firm': max(0, up - 2) * .1,
                         'warm': max(0, abs(up) - 3) * .1, 'bright': max(0, up - 5) * .1 + max(0, slow - 1.05)}[m]
                rows.append((-same(vec[v], vector(x), mean) + wrong + (0 if _right(H[f'{v}|{m}|{i}'], M[v]['text']) else .15), i, round(up, 1), round(slow, 2), round(same(vec[v], vector(x), mean), 2)))
            s, i, up, slow, sim = min(rows)
            save(REFS / f'{v}.{m}.wav', clips[v, m, i])
            M[v][m] = {'semitones': up, 'length': slow, 'same': sim}
        print(v, {m: M[v][m] for m in STYLE}, flush=True)
    json.dump(M, open(REFS / 'refs.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    make_refs(sys.argv[1:] or [v for v in cast() if 'bright' not in meta().get(v, {})])
