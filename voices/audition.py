"""One audition: a voice designed from a written description, reading lines from the game."""
import json, sys, time
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

name = sys.argv[1]
who = json.load(open("voices/auditions.json", encoding="utf8"))[name]
torch.manual_seed(1929)
began = time.time()
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
print(f"loaded in {time.time() - began:.0f}s", flush=True)
began = time.time()
wavs, rate = model.generate_voice_design(text=who["lines"], language="English", instruct=who["voice"], max_new_tokens=420)
sf.write(f"{name}.wav", wavs[0], rate)
print(f"{name}: {len(wavs[0]) / rate:.1f}s of speech in {time.time() - began:.0f}s")
