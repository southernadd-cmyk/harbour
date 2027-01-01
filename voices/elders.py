"""Narrators from older Welsh men who recorded themselves in Welsh. Usage: elders.py <rank> [<rank> ...]
elders.py words <code> only writes down what that man says in his sample.
Common Voice 22 (Mozilla), Welsh, CC0. Speakers give their own age; they are known here only by a short code."""
import csv, io, sys, tarfile
import librosa, numpy as np, soundfile as sf, torch
from huggingface_hub import hf_hub_download

REPO = "fsicoli/common_voice_22_0"
LINES = [
    "Behind the frosted glass, she sits down.",
    "The pegs slide out as though they had been waiting. The pew goes into the stove, a plank at a time.",
    "Neither of them looks at the register. Up on the hill, the bell: five strokes, a pause, then three.",
]
get = lambda p: hf_hub_download(REPO, p, repo_type="dataset")
csv.field_size_limit(10**7)
people, owner = {}, {}
for part in ("validated", "other"):
    for r in csv.DictReader(open(get(f"transcript/cy/{part}.tsv"), encoding="utf8"), delimiter="\t", quoting=csv.QUOTE_NONE):
        if r["age"] in ("sixties", "seventies", "eighties", "nineties") and r["gender"].startswith("male"):
            people.setdefault(r["client_id"], {"age": r["age"], "clips": []})
            owner[r["path"]] = (r["client_id"], r["sentence"])
for part in ("test", "dev", "train", "other"):
    with tarfile.open(get(f"audio/cy/{part}/cy_{part}_0.tar")) as tar:
        for member in tar:
            name = member.name.split("/")[-1]
            if name in owner:
                who, words = owner.pop(name)
                if len(people[who]["clips"]) < 30:
                    people[who]["clips"].append((words, tar.extractfile(member).read()))
cast = []
for who, p in people.items():
    found = []
    for words, data in p["clips"]:
        y = librosa.load(io.BytesIO(data), sr=24000)[0]
        y = librosa.effects.trim(y, top_db=32)[0]
        if not 2.5 < len(y) / 24000 < 10:
            continue
        loud = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0]
        noise = 20 * np.log10(np.percentile(loud, 90) / max(1e-6, np.percentile(loud, 5)))   # speech above its own quiet moments
        f0 = librosa.yin(y, fmin=60, fmax=320, sr=24000)
        found.append((noise, float(np.median(f0)), len(words) / (len(y) / 24000), words, y / max(1e-3, np.abs(y).max()) * 0.85))
    if len(found) >= 3:
        found.sort(key=lambda f: -f[0])
        cast.append((who[:8], p["age"], float(np.median([f[0] for f in found])), float(np.median([f[1] for f in found])), float(np.median([f[2] for f in found])), found))
elder = {"nineties": 9, "eighties": 9, "seventies": 7, "sixties": 0}
cast.sort(key=lambda c: -(min(c[2], 45) + elder[c[1]] - max(0, c[4] - 13) * 1.5 - max(0, c[3] - 150) * .3))
print("speakers:", [(c[0], c[1], round(c[2]), round(c[3]), round(c[4], 1), len(c[5])) for c in cast], flush=True)

def sample(clips):
    best, total = [], 0
    for c in clips:
        if total < 14:
            best.append(c); total += len(c[4]) / 24000
    return best, " ".join(c[3] if c[3][-1] in ".?!" else c[3] + "." for c in best)

if sys.argv[1] == "words":
    best, words = sample(next(c[5] for c in cast if c[0] == sys.argv[2]))
    print("WORDS", round(sum(len(c[4]) for c in best) / 24000 + len(best) * 7000 / 24000, 1), "s", words)
    open("out/narrator.txt", "w", encoding="utf8").write(words)
    sys.exit()
from qwen_tts import Qwen3TTSModel
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
for rank in map(int, sys.argv[1:]):
    if rank >= len(cast):
        continue
    who, age, *_, clips = cast[rank]
    best, words = sample(clips)
    ref = np.concatenate([p for c in best for p in (c[4], np.zeros(7000, dtype="float32"))])
    sf.write(f"out/{rank}-{age}-{who}.ref.wav", ref, 24000)
    for way, voice_only in (("a", False), ("b", True)):
        torch.manual_seed(1929)
        prompt = model.create_voice_clone_prompt(ref_audio=(ref, 24000), ref_text=None if voice_only else words, x_vector_only_mode=voice_only)
        out = []
        for line in LINES:
            wavs, rate = model.generate_voice_clone(text=line, language="English", voice_clone_prompt=prompt, max_new_tokens=220)
            out += [wavs[0], np.zeros(int(rate * 0.7), dtype=wavs[0].dtype)]
        sf.write(f"out/{rank}-{age}-{who}-{way}.wav", np.concatenate(out), rate)
