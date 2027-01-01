"""Narrators, copied from the slowest and calmest real speakers in a group. Usage: narrate.py <group> <how many>
Groups: english_dialects (OpenSLR 83, CC BY-SA 4.0) or libri (LibriTTS-R, CC BY 4.0; women only)."""
import io, sys
import librosa, numpy as np, pyarrow.parquet as pq, soundfile as sf, torch
from huggingface_hub import HfApi, hf_hub_download

group, count = sys.argv[1], int(sys.argv[2])
LINES = [
    "Behind the frosted glass, she sits down.",
    "The pegs slide out as though they had been waiting. The pew goes into the stove, a plank at a time.",
    "Neither of them looks at the register. Up on the hill, the bell: five strokes, a pause, then three.",
]
if group == "libri":
    repo, files, text = "mythicinfinity/libritts_r", [f"data/dev.other/dev.other-0000{n}-of-00002.parquet" for n in (0, 1)], "text_normalized"
else:
    repo, text = "ylacombe/english_dialects", "text"
    files = sorted(f for f in HfApi().list_repo_files(repo, repo_type="dataset") if f.startswith(group + "/") and f.endswith(".parquet"))[:1]
people = {}
for f in files:
    for batch in pq.ParquetFile(hf_hub_download(repo, f, repo_type="dataset")).iter_batches(batch_size=64, columns=["speaker_id", text, "audio"]):
        for r in batch.to_pylist():
            clips = people.setdefault(str(r["speaker_id"]), [])
            if len(clips) < 24:
                clips.append((r[text].strip(), r["audio"]["bytes"]))
cast = {}
for who, clips in people.items():
    found = []
    for words, data in clips:
        y, sr = sf.read(io.BytesIO(data), dtype="float32")
        y = y.mean(1) if y.ndim > 1 else y
        if not 3 < len(y) / sr < 10 or len(found) >= 10:
            continue
        y = librosa.effects.trim(librosa.resample(y, orig_sr=sr, target_sr=24000), top_db=32)[0]
        f0 = librosa.yin(y, fmin=65, fmax=380, sr=24000)
        found.append((len(words) / (len(y) / 24000), float(np.median(f0)), float(np.subtract(*np.percentile(np.log2(f0), [85, 15]))), words, y / max(1e-3, np.abs(y).max()) * 0.85))
    if len(found) >= 5:
        cast[who] = (float(np.median([f[0] for f in found])), float(np.median([f[1] for f in found])), sorted(found, key=lambda f: f[0]))
if group == "libri":
    cast = {w: c for w, c in cast.items() if c[1] > 165}
order = sorted(cast, key=lambda w: cast[w][0])
print(group, "speakers (slowest first):", [(w, round(cast[w][0], 1), round(cast[w][1])) for w in order], flush=True)
from qwen_tts import Qwen3TTSModel
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
for who in order[:count]:
    best = cast[who][2][1:4]
    ref = np.concatenate([p for s in best for p in (s[4], np.zeros(7000, dtype="float32"))])
    sf.write(f"out/{group}-{who}.ref.wav", ref, 24000)
    torch.manual_seed(1929)
    prompt = model.create_voice_clone_prompt(ref_audio=(ref, 24000), ref_text=" ".join(s[3] if s[3][-1] in ".?!" else s[3] + "." for s in best))
    out = []
    for line in LINES:
        wavs, rate = model.generate_voice_clone(text=line, language="English", voice_clone_prompt=prompt, max_new_tokens=220)
        out += [wavs[0], np.zeros(int(rate * 0.7), dtype=wavs[0].dtype)]
    sf.write(f"out/{group}-{who}.wav", np.concatenate(out), rate)
