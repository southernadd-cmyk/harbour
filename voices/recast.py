"""The fisherman and the student, copied from real American speakers. Usage: recast.py <role> <first> <how many>
Sources: VCTK (CSTR Edinburgh, CC BY 4.0) for the student; LibriTTS-R (CC BY 4.0) for the fisherman."""
import io, sys, time
import librosa, numpy as np, pyarrow.parquet as pq, soundfile as sf, torch
from huggingface_hub import HfFileSystem, hf_hub_download

role, first, count = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
LINES = {
    "fisherman": ["There's a tower, out where the water ought to be.", "I wasn't afraid of it. I was late.", "That's the part I didn't care for."],
    "student": ["It's always the same street. I could draw it for you.", "I know which step is broken.", "And I'd never been here before this week."],
}[role]
people = {}
if role == "student":
    fs = HfFileSystem()
    for path in sorted(fs.glob("datasets/sanchit-gandhi/vctk/data/*.parquet")):
        with fs.open(path, block_size=1 << 20) as f:
            table = pq.ParquetFile(f)
            for g in range(table.num_row_groups):
                who = table.read_row_group(g, columns=["speaker_id", "gender", "accent"]).to_pylist()
                wanted = {r["speaker_id"] for r in who if str(r["gender"]).strip().upper().startswith("M") and "american" in str(r["accent"]).lower()}
                wanted = {w for w in wanted if len(people.get(w, [])) < 40}
                if not wanted:
                    continue
                for r in table.read_row_group(g, columns=["speaker_id", "text", "audio"]).to_pylist():
                    if r["speaker_id"] in wanted and len(people.setdefault(r["speaker_id"], [])) < 40:
                        people[r["speaker_id"]].append((r["text"].strip(), r["audio"]["bytes"]))
        if len(people) >= 6:
            break
else:
    for shard in range(2):
        table = pq.ParquetFile(hf_hub_download("mythicinfinity/libritts_r", f"data/dev.other/dev.other-0000{shard}-of-00002.parquet", repo_type="dataset"))
        for batch in table.iter_batches(batch_size=64, columns=["speaker_id", "text_normalized", "audio"]):
            for r in batch.to_pylist():
                clips = people.setdefault(str(r["speaker_id"]), [])
                if len(clips) < 30:
                    clips.append((r["text_normalized"].strip(), r["audio"]["bytes"]))

def measure(clips):
    found = []
    for text, data in clips:
        y, sr = sf.read(io.BytesIO(data), dtype="float32")
        y = y.mean(1) if y.ndim > 1 else y
        if not 2.5 < len(y) / sr < 9 or len(found) >= 12:
            continue
        y = librosa.effects.trim(librosa.resample(y, orig_sr=sr, target_sr=24000), top_db=32)[0]
        f0 = librosa.yin(y, fmin=60, fmax=320, sr=24000)
        found.append((float(np.subtract(*np.percentile(np.log2(f0), [85, 15]))), float(np.median(f0)), text, y / max(1e-3, np.abs(y).max()) * 0.85))
    return sorted(found, key=lambda s: s[0])

cast = {w: m for w, m in ((w, measure(c)) for w, c in people.items()) if len(m) >= 5}
pitch = {w: float(np.median([s[1] for s in m])) for w, m in cast.items()}
# The lowest voices for an old fisherman; every American man for the student.
order = sorted((w for w in cast if pitch[w] < 165), key=lambda w: pitch[w] if role == "fisherman" else w)
print(role, "speakers:", [(w, round(pitch[w])) for w in order], flush=True)
chosen = order[first : first + count]
if not chosen:
    sys.exit("Nobody left to read")
from qwen_tts import Qwen3TTSModel
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
gap = np.zeros(6000, dtype="float32")
for who in chosen:
    # Ordinary sentences from the middle of their range, not the most dramatic ones.
    m = cast[who]
    mid = len(m) // 2
    best = m[mid - 1 : mid + 2]
    ref = np.concatenate([p for s in best for p in (s[3], gap)])
    words = " ".join(s[2] if s[2][-1] in ".?!" else s[2] + "." for s in best)
    sf.write(f"out/{role}-{who}.ref.wav", ref, 24000)
    torch.manual_seed(1929)
    began, out = time.time(), []
    prompt = model.create_voice_clone_prompt(ref_audio=(ref, 24000), ref_text=words)
    for line in LINES:
        wavs, rate = model.generate_voice_clone(text=line, language="English", voice_clone_prompt=prompt, max_new_tokens=160)
        out += [wavs[0], np.zeros(int(rate * 0.45), dtype=wavs[0].dtype)]
    sf.write(f"out/{role}-{who}.wav", np.concatenate(out), rate)
    print(f"{role}-{who}: {sum(map(len, out)) / rate:.1f}s in {time.time() - began:.0f}s", flush=True)
