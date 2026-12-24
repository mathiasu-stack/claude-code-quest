"""From a line of the game to what the voice engine should read.

    prepare(say, british) -> [(text for Kokoro, pause after it in seconds), ...]

- names and terms from pronunciation.json, as [word](/sounds/) links;
- commands, flags, file names, chapter codes and version numbers in spoken words;
- the line cut into pieces at sentence ends, so that a long line is not one breath
  and a question gets a question's melody. "{}" (a stage cue or a new paragraph,
  see speakLine in play/audio/voice.js) always ends a piece, with a longer pause.
The text on screen and the name of the sound file never change.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
PIECE_MAX = 170        # characters; one more sentence starts a new piece
PIECE_MIN = 25         # shorter than this is weak on its own: read it with its neighbour
CUE_PAUSE = 0.80
END_PAUSE = {'.': 0.42, '!': 0.40, '?': 0.50, '…': 0.55}


def _load():
    d = json.load(open(os.path.join(HERE, 'pronunciation.json'), encoding='utf-8'))
    words = {k: v[0] for part in ('owner', 'names', 'terms') for k, v in d[part].items()}
    return words, d['spelled in capitals, read as a word']


WORDS, SHOUTED = _load()
# Longest first, so CLAUDE.md wins over Claude. Names in any place, terms in capitals as written.
_WORD_RE = re.compile(r'(?<![\w/\[(])(' + '|'.join(re.escape(w) for w in sorted(WORDS, key=len, reverse=True)) + r')(?![\w])')
_SHOUT_RE = re.compile(r'\b(' + '|'.join(SHOUTED) + r')\b')
_EXT = {'md': 'M D', 'json': 'JSON', 'js': 'J S', 'py': 'P Y', 'sh': 'S H', 'yml': 'Y M L', 'html': 'H T M L', 'txt': 'T X T'}


def to_british(ps):
    ps = ps.replace('O', 'Q').replace('æ', 'a')
    ps = re.sub(r'ɹ(?![aæɑɔəɛɪiuʊʌAIOQWYˈˌj])', '', ps)
    return re.sub(r'([ˈˌ][^aɑɔəɛɪiuʊʌAIQWY ]*)([iuɑɔ])(?!ː)', r'\1\2ː', ps)


def spoken_terms(t):
    t = t.replace('CLAUDE.md', '\0')                                # keep it whole for the word list
    t = re.sub(r'(?<!\w)CLAUDE(?!\w)', 'Claude', t)
    t = re.sub(r'\bCH0?(\d+)\b', r'chapter \1', t)                   # by the CH05 sign
    t = re.sub(r'\bCX-?(\d+)\b', r'C X \1', t)
    t = re.sub(r'#?\bcx-(?=[a-z])', 'C X ', t)
    t = re.sub(r'\bv(\d+(?:\.\d+)+)\b', r'version \1', t)
    t = re.sub(r'\b\d+(?:\.\d+)+\b', lambda m: m[0].replace('.', ' point '), t)
    t = re.sub(r'\b0(\d)\b', r'oh \1', t)                            # Cycle 07
    t = re.sub(r'(?<!\S)--([a-z][\w-]*)', lambda m: 'dash dash ' + m[1].replace('-', ' '), t)
    t = re.sub(r'(?<!\S)-([a-z])\b', lambda m: 'dash ' + m[1].upper(), t)
    t = re.sub(r'(?<!\w)\.([a-z]+)/(\w+)/?', r'dot \1 slash \2', t)   # .claude/agents/
    t = re.sub(r'(?<![\w.])/([a-z][\w-]*)', lambda m: 'slash ' + m[1].replace('-', ' '), t)
    t = re.sub(r'(?<!\w)\.([a-z]{2,})\b', r'dot \1', t)              # .env
    t = re.sub(r'\b([\w-]+)\.(' + '|'.join(_EXT) + r')\b', lambda m: f'{m[1]} dot {_EXT[m[2]]}', t)
    t = re.sub(r'\b(\w+)\+(\w+)\b', r'\1 \2', t)                     # Shift+Tab
    t = re.sub(r'\s*&\s*', ' and ', t)
    t = t.replace('dot claude', 'dot Claude').replace('\0', 'CLAUDE.md')
    return _SHOUT_RE.sub(lambda m: m[0].lower(), t)


def pronounce(t, british=False):
    def link(m):
        w = WORDS[m[0]]
        if not w.startswith('/'):
            return pronounce(w, british) if w != m[0] else w
        ps = w.strip('/')
        return f'[{m[0]}](/{to_british(ps) if british else ps}/)'
    return _WORD_RE.sub(link, t)


def sentences(t):
    """Cut after . ! ? … (and a closing quote) before a new word, not after Dr. or M.K."""
    out, last = [], 0
    for m in re.finditer(r'[.!?…]+[”")]?\s+(?=[“"(]?[A-Z0-9])', t):
        if re.search(r'\b(Dr|Mr|Mrs|Ms|St|No|[A-Z])\.\s+$', t[:m.end()]) and not re.search(r'[A-Z]\.[A-Z]\.\s+$', t[:m.end()]):
            continue
        out.append(t[last:m.end()].strip())
        last = m.end()
    if t[last:].strip():
        out.append(t[last:].strip())
    return out


def prepare(say, british=False):
    say = re.sub(r'\s+', ' ', say.replace('--', '—') if ' -- ' in say else say).strip()
    # straight quotes to “ ”, which Kokoro reads as a title set apart
    n = iter(range(10 ** 6))
    say = re.sub(r'"', lambda m: '“' if next(n) % 2 == 0 else '”', say)
    parts = [p.strip() for p in say.split('{}') if p.strip()]
    pieces = []
    for pi, part in enumerate(parts):
        cur = ''
        for s in sentences(part):
            full = cur and (len(cur) + len(s) > PIECE_MAX or re.search(r'\?[”"]?$', cur)) and len(cur) >= PIECE_MIN
            if full:
                pieces.append([cur, None])
                cur = ''
            cur = f'{cur} {s}'.strip()
        if cur:
            pieces.append([cur, None])
        if pi < len(parts) - 1:
            pieces[-1][1] = CUE_PAUSE
    out = []
    for text, pause in pieces:
        end = re.sub(r'[”")\s]+$', '', text)[-1:]
        out.append((pronounce(spoken_terms(text), british), pause or END_PAUSE.get(end, 0.35)))
    return out


def rising(text):
    """For each question mark in a piece: does the voice go up? Yes for "Is it done?" and
    "Tea?", no for questions with what, why, who ..., which fall in English."""
    out = []
    for m in re.finditer(r'\?', text):
        q = re.split(r'[.!?…“]\s*', text[:m.start()])[-1]
        last = re.sub(r'^(so|sorry|and|but|or)[, ]+', '', re.split(r'[,:]\s*', q.strip())[-1].strip(), flags=re.I)
        wh = r'(what|which|who|whose|where|when|why|how)\b'
        out.append(not (re.match(wh, last, re.I) or (re.match(wh, q.strip(), re.I) and ',' not in q)))
    return out


if __name__ == '__main__':
    import sys
    sys.stdout.reconfigure(encoding='utf-8')
    for a in sys.argv[1:]:
        for piece in prepare(a):
            print(piece)
