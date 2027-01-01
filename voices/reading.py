"""A chosen voice, copied from its audition, reading lines it has not read before. Each line is made on its own, as in the game."""
import json, sys, time
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

who = sys.argv[1]
LINES = {
    "mabel": [
        "FIRE. HARBOUR OFFICE. ONE PEW. DRY.",
        "I can see the roof from here. No. There is not.",
        "Ellis is up at the parish, and he never locks the door. Go. I should like it to be wrong about something.",
        "Why are you still here? Harbour office. Along the pier.",
        "I have stopped the clock. It seemed the polite thing to do.",
    ],
    "ruth": [
        "They all rang. Every glass on the ward. What is it?",
        "There is nothing under bed four. There is no cellar on this side.",
        "That is a knell. Five for a woman. Then one for every year of her age.",
        "Then you miscounted. The dead do not have birthdays, Mr Finch.",
        "I shall leave bed four where you put it. I do not think anybody should have it.",
    ],
}[who]
torch.manual_seed(1929)
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
prompt = model.create_voice_clone_prompt(ref_audio=f"{who}-ref.wav", ref_text=json.load(open("voices/chosen/words.json", encoding="utf8"))[who])
out, began = [], time.time()
for line in LINES:
    wavs, rate = model.generate_voice_clone(text=line, language="English", voice_clone_prompt=prompt, max_new_tokens=200)
    print(f"{len(wavs[0]) / rate:.1f}s: {line}", flush=True)
    out += [wavs[0], np.zeros(int(rate * 0.7), dtype=wavs[0].dtype)]
sf.write(f"{who}-new-lines.wav", np.concatenate(out), rate)
print(f"{who}: made in {time.time() - began:.0f}s")
