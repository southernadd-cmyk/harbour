"""Record the game's lines. Usage: record.py <who> <part> <parts>
Each line is transcribed again by another model; if the words are wrong it is made again, up to four times, and the best is kept."""
import difflib, hashlib, json, re, subprocess, sys, time
import librosa, numpy as np, soundfile as sf, torch
from faster_whisper import WhisperModel
from qwen_tts import Qwen3TTSModel

who, part, parts = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
chosen = json.load(open("voices/chosen/words.json", encoding="utf8"))
chosen["edwin"] = "That ought to do it. The needle never moved, and there are new marks on the clean strip. They began before I opened my mouth. A charming place, this. I shall be charmed rather more indoors."
if who == "Narrator":
    chosen["narrator"] = open("out/narrator.txt", encoding="utf8").read()  # Welsh, from elders.py
lines = [l["text"] for l in json.load(open("voices/lines.json", encoding="utf8")) if l["who"] == who][part::parts]

def spoken(t):
    """The caption as a person would read it aloud."""
    t = t.replace("“", "").replace("”", "").replace("’", "'").replace(" — ", " ").replace("…", ".").replace("4:00", "Four o'clock").replace("Line 7", "Line seven").replace("LINE 7", "Line seven")
    shouted = lambda m: m.group(0).capitalize()
    t = re.sub(r"\b[A-Z]{2,}(?: [A-Z]{2,})*\b", shouted, t)
    return t.replace("harbour", "harbour").strip()

def plain(t):
    t = t.lower().replace("harbor", "harbour").replace("color", "colour").replace("gray", "grey")
    for a, b in (("7", "seven"), ("4", "four"), ("5", "five"), ("2", "two"), ("3", "three"), ("6", "six"), ("20", "twenty")):
        t = re.sub(rf"\b{a}\b", b, t)
    return re.sub(r"[^a-z ]", "", t.replace("-", " ")).split()

ears = WhisperModel("small.en", device="cpu", compute_type="int8")
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
ref = librosa.load(f"voices/chosen/{who.lower()}.mp3", sr=24000)[0]
prompt = model.create_voice_clone_prompt(ref_audio=(ref, 24000), ref_text=chosen[who.lower()])
report = []
for n, text in enumerate(lines):
    say, best = spoken(text), None
    began = time.time()
    for take in range(7 if who == "Narrator" else 4):
        torch.manual_seed(1929 + take + (40 if who == "Narrator" and parts == 8 else 0))
        wavs, rate = model.generate_voice_clone(text=say, language="English", voice_clone_prompt=prompt, max_new_tokens=240)
        y = librosa.effects.trim(np.asarray(wavs[0], dtype="float32"), top_db=38)[0]
        heard = " ".join(s.text.strip() for s in ears.transcribe(librosa.resample(y, orig_sr=rate, target_sr=16000))[0])
        score = difflib.SequenceMatcher(None, plain(say), plain(heard)).ratio()
        pace = len(say) / (len(y) / rate)
        if not 7 < pace < 24:  # a stall or a gabble
            score -= 0.3
        spans = librosa.effects.split(y, top_db=32)
        gap = max((int(b[0] - c[1]) for c, b in zip(spans, spans[1:])), default=0) / rate
        if gap > 1.1:  # the line is over and something else has been muttered after it
            score -= 0.3
        if who == "Narrator":  # every take is made; prefer right words, then an unhurried reading
            score -= max(0, pace - 13) * .004
        if best is None or score > best[0]:
            best = (score, y, heard, take, pace)
        if score > 0.93 and who != "Narrator":
            break
    score, y, heard, take, pace = best
    y = y * min(0.1 / max(1e-4, float(np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2)))), 0.89 / max(1e-4, float(np.abs(y).max())))
    pad = np.zeros(int(rate * 0.06), dtype="float32")
    name = who.lower() + "-" + hashlib.sha1(f"{who}|{text}".encode()).hexdigest()[:10]
    sf.write("out/line.wav", np.concatenate([pad, y, pad]), rate)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/line.wav", "-ac", "1", "-ar", "24000", "-b:a", "48k", f"out/{name}.mp3"], check=True)
    row = {"who": who, "text": text, "file": name + ".mp3", "score": round(score, 2), "takes": take + 1, "pace": round(pace, 1), "seconds": round(len(y) / rate, 1), "heard": heard}
    report.append(row)
    print("LINE " + json.dumps(row) + f" {time.time() - began:.0f}s", flush=True)
json.dump(report, open(f"out/{who.lower()}-{part}.json", "w"), indent=1)
