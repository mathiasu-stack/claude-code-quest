# Recorded voices: how to change them

The game plays `play/assets/voices/<sha256(voice + "\n" + text)>.mp3`. They are made on the dev PC with **Qwen3-TTS**
(Apache-2.0, in `D:\AI\tts\qwen3-tts`, nothing goes online). Each character is locked to a reference clip; moods come from
a second clip of the same voice.

| You changed | Do this |
|---|---|
| Dialogue, names | `node scripts/tts/build-voice-pack.mjs --dry-run`, then without it. Only new lines are recorded |
| How a line is said | A row in `directions.json`: warm, bright, quiet, heavy, firm, quick, urgent. Then as above |
| How a word sounds | The `qwen` list in `pronunciation.json` (plain respelling, "Ked-ash"). Then as above |
| Who has which voice | `play/audio/voiceCast.js` |
| What a voice sounds like, or a new one | A row in `qwen_cast.json`, then `D:/AI/tts/qwen3-tts/venv/Scripts/python.exe -I scripts/tts/qwen_voices.py <voice name>`, listen to `D:\AI\tts\qwen3-tts\refs\<voice name>.*.wav`, then as above |

- **Free the graphics card first** (`nvidia-smi`; about 20 GB). With ComfyUI's or Qwen's model still loaded, a batch spills
  into system memory and is ten times slower. A whole pack takes one to two hours, a few lines a few minutes.
- Every take is checked for its words, a cut-off end, its length and its voice, and retaken when it fails. What still fails
  is flagged in `D:\AI\tts\qwen3-tts\pack\work\report.json`: listen to those.
- The engine stops at the last sound, sometimes inside it. That is why ends are checked, faded and padded.
- **An adult woman's reference stays below about 228 Hz** (`PITCH` in `qwen_voices.py`). The first Linda was at 337 Hz and
  sounded like a girl.
- `--engine kokoro` still builds the old pack (all of it: never mix the two).
