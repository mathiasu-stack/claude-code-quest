"""Transcribe files listed in a JSON ({key: path}) with the faster-whisper small.en already on this PC, on the processor
(its graphics-card mode hangs here). Run with the Open WebUI venv:  python asr.py in.json out.json"""
import os, sys, json, time
os.environ["HF_HUB_OFFLINE"] = "1"
from concurrent.futures import ThreadPoolExecutor
from faster_whisper import WhisperModel
J = json.load(open(sys.argv[1], encoding="utf-8")); t = time.time()
wm = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4, num_workers=6, download_root=r"D:\AI\tts\whisper", local_files_only=True)
def one(kv): return kv[0], " ".join(x.text.strip() for x in wm.transcribe(kv[1], language="en", beam_size=5, condition_on_previous_text=False)[0])
with ThreadPoolExecutor(6) as ex: R = dict(ex.map(one, J.items()))
json.dump(R, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=0); print("asr", len(R), "files %.0f s" % (time.time() - t))
