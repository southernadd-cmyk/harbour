"""Edwin read in voices copied from real British speakers. Usage: cast.py <source> <first> <how many>
Sources: english_dialects groups (OpenSLR 83, CC BY-SA 4.0) or vctk (CSTR Edinburgh, CC BY 4.0). Both were recorded for speech technology."""
import io, json, sys, time
import librosa, numpy as np, pyarrow.parquet as pq, soundfile as sf, torch
from huggingface_hub import HfApi, hf_hub_download
from qwen_tts import Qwen3TTSModel

source, first, count = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
LINES = [
    "That ought to do it. The needle never moved, and there are new marks on the clean strip.",
    "They began before I opened my mouth.",
    "A charming place, this. I shall be charmed rather more indoors.",
]
repo = "sanchit-gandhi/vctk" if source == "vctk" else "ylacombe/english_dialects"
prefix = "data/" if source == "vctk" else source + "/"
files = sorted(f for f in HfApi().list_repo_files(repo, repo_type="dataset") if f.startswith(prefix) and f.endswith(".parquet"))
people = {}
for f in files[: 5 if source == "vctk" else 1]:
    table = pq.ParquetFile(hf_hub_download(repo, f, repo_type="dataset"))
    for batch in table.iter_batches(batch_size=64):
        for r in batch.to_pylist():
            if source == "vctk" and not (str(r.get("gender", "")).upper().startswith("M") and "english" in str(r.get("accent", "")).lower()):
                continue
            clips = people.setdefault(str(r["speaker_id"]), [])
            if len(clips) < 14:
                clips.append((r["text"].strip(), r["audio"]["bytes"]))
print(source, "speakers:", sorted(people), flush=True)
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
for who in sorted(people)[first : first + count]:
    # The liveliest three sentences: the widest swing in pitch.
    scored = []
    for text, data in people[who]:
        y, sr = sf.read(io.BytesIO(data), dtype="float32")
        y = librosa.resample(y.mean(1) if y.ndim > 1 else y, orig_sr=sr, target_sr=24000)
        y = librosa.effects.trim(y, top_db=32)[0]
        if not 2 < len(y) / 24000 < 9:
            continue
        f0 = librosa.yin(y, fmin=65, fmax=320, sr=24000)
        scored.append((np.subtract(*np.percentile(np.log2(f0), [85, 15])), text, y / max(1e-3, np.abs(y).max()) * 0.85))
    scored.sort(key=lambda s: -s[0])
    best = scored[:3]
    if not best:
        continue
    gap = np.zeros(6000, dtype="float32")
    ref = np.concatenate([p for _, _, y in best for p in (y, gap)])
    words = " ".join(t if t[-1] in ".?!" else t + "." for _, t, _ in best)
    name = f"{source}-{who}"
    sf.write(f"out/{name}.ref.wav", ref, 24000)
    torch.manual_seed(1929)
    began, out = time.time(), []
    prompt = model.create_voice_clone_prompt(ref_audio=(ref, 24000), ref_text=words)
    for line in LINES:
        wavs, rate = model.generate_voice_clone(text=line, language="English", voice_clone_prompt=prompt, max_new_tokens=160)
        out += [wavs[0], np.zeros(int(rate * 0.5), dtype=wavs[0].dtype)]
    sf.write(f"out/{name}.wav", np.concatenate(out), rate)
    print(f"{name}: {sum(map(len, out)) / rate:.1f}s in {time.time() - began:.0f}s", flush=True)
