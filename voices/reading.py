"""Edwin reading new lines, each made on its own as in the game. Usage: reading.py speaker|clip
speaker: copies the real recording he was cast from. clip: copies the audition that was chosen."""
import io, sys
import librosa, numpy as np, pyarrow.parquet as pq, soundfile as sf, torch
from huggingface_hub import HfApi, hf_hub_download
from qwen_tts import Qwen3TTSModel

way = sys.argv[1]
LINES = [
    "A stove, a ledger, a church pew, and nobody at all.",
    "One bench, one register, one red plug. Something here ought to obey the laws of physics.",
    "I have stopped looking out of that window.",
    "It rolls aside at a touch. That is one request dealt with.",
    "So it is not the wires. It never is.",
    "No better there. The smoke follows it across the room, and back again.",
    "I should tell Mabel. I am not certain what I shall tell her.",
    "Under the boards, a bell. Five strokes, a pause, then four.",
]
if way == "clip":
    ref = librosa.load("voices/chosen/edwin.mp3", sr=24000)[0]
    words = "That ought to do it. The needle never moved, and there are new marks on the clean strip. They began before I opened my mouth. A charming place, this. I shall be charmed rather more indoors."
else:
    # The same three sentences that cast him.
    repo = "ylacombe/english_dialects"
    f = sorted(f for f in HfApi().list_repo_files(repo, repo_type="dataset") if f.startswith("southern_male/") and f.endswith(".parquet"))[0]
    clips = [r for b in pq.ParquetFile(hf_hub_download(repo, f, repo_type="dataset")).iter_batches(batch_size=64) for r in b.to_pylist() if str(r["speaker_id"]) == "2121"][:14]
    scored = []
    for r in clips:
        y, sr = sf.read(io.BytesIO(r["audio"]["bytes"]), dtype="float32")
        y = librosa.effects.trim(librosa.resample(y.mean(1) if y.ndim > 1 else y, orig_sr=sr, target_sr=24000), top_db=32)[0]
        if 2 < len(y) / 24000 < 9:
            scored.append((np.subtract(*np.percentile(np.log2(librosa.yin(y, fmin=65, fmax=320, sr=24000)), [85, 15])), r["text"].strip(), y / np.abs(y).max() * 0.85))
    best = sorted(scored, key=lambda s: -s[0])[:3]
    ref = np.concatenate([p for _, _, y in best for p in (y, np.zeros(6000, dtype="float32"))])
    words = " ".join(t if t[-1] in ".?!" else t + "." for _, t, _ in best)
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
prompt = model.create_voice_clone_prompt(ref_audio=(ref, 24000), ref_text=words)
torch.manual_seed(1929)
together = []
for i, line in enumerate(LINES, 1):
    wavs, rate = model.generate_voice_clone(text=line, language="English", voice_clone_prompt=prompt, max_new_tokens=160)
    sf.write(f"out/{way}-{i}.wav", wavs[0], rate)
    together += [wavs[0], np.zeros(int(rate * 0.8), dtype=wavs[0].dtype)]
    print(f"{i}: {len(wavs[0]) / rate:.1f}s", flush=True)
sf.write(f"out/{way}-all.wav", np.concatenate(together), rate)
