"""Get a directed performance first, then the character's voice.
acting.py ming <line>     Ming 3.0 follows a written direction, in Edwin's voice and in a voice of its own
acting.py actor <line>    Qwen's voice designer plays the line as directed, in a voice described to be like Edwin's
acting.py convert <line>  Chatterbox turns each performance into Edwin's voice, keeping its delivery; then the words are checked"""
import difflib, glob, json, os, re, subprocess, sys, time

step, name = sys.argv[1:3]
REF = "voices/chosen/edwin.mp3"
REF_TEXT = "That ought to do it. The needle never moved, and there are new marks on the clean strip. They began before I opened my mouth. A charming place, this. I shall be charmed rather more indoors."
MAN = "A well-spoken Englishman of forty, a telegraph engineer in 1929. Warm, light baritone, dry and understated, close to the microphone, natural and unhurried like a good radio drama actor. British received pronunciation. "
LINES = {
    "lamp": ("That settles the stove. Now the lamp is smoking.", [
        "He has just dealt with one problem and another appears. The first sentence is brisk and satisfied. Then he notices, and says the second sentence slowly, in weary disbelief, with strong emphasis on the word lamp.",
        "Contrast the stove with the lamp. Satisfied about the stove, a pause, then exasperated: now the LAMP is smoking. The stress falls on lamp, and the words after it are thrown away."]),
    "words": ("That ought to do it. My words? The register had them first?", [
        "He reads the first sentence flatly off a strip of paper. He stops dead. Then, quietly astonished, he asks: my words? It is a real question. The last sentence is a second question, rising, in complete disbelief.",
        "Flat reading, then a long pause as it sinks in. My words? is barely believed, half to himself, rising. Then, more shaken, the register had them FIRST? as an incredulous question with the stress on first."]),
}
text, directions = LINES[name]
os.makedirs("raw", exist_ok=True); os.makedirs("out", exist_ok=True)
if step == "ming":
    import torch
    sys.path.insert(0, "Ming"); from ming_tts import MingTTS
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", REF, "-ac", "1", "-ar", "24000", "raw/ref.wav"], check=True)
    model = MingTTS("inclusionAI/Ming-3.0-tts-0.5B", device="cpu", text_normalization=False)
    for d, say in enumerate(directions):
        for seed in range(3):
            for own in (True, False):
                began = time.time(); torch.manual_seed(1929 + seed)
                kind = "edwin" if own else "actor"
                where = dict(prompt_wav_path="raw/ref.wav", prompt_text=REF_TEXT, use_spk_emb=True) if own else dict(use_zero_spk_emb=True)
                try:
                    model.synthesize(task="FREEFORM", text=text, language_id="English", instruction=say if own else MAN + say, raw_text=True, max_decode_steps=250, output_path=f"raw/ming-{kind}-{d + 1}{seed + 1}.wav", **where)
                    print(kind, d + 1, seed + 1, f"{time.time() - began:.0f}s", flush=True)
                except Exception as e:
                    print("FAILED", kind, d + 1, repr(e)[:400], flush=True)
elif step == "actor":
    import numpy as np, soundfile as sf, torch
    from qwen_tts import Qwen3TTSModel
    model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
    for d, say in enumerate(directions):
        for seed in range(4):
            began = time.time(); torch.manual_seed(1929 + seed)
            wavs, rate = model.generate_voice_design(text=text, language="English", instruct=MAN + say, max_new_tokens=140)
            sf.write(f"raw/qwen-actor-{d + 1}{seed + 1}.wav", wavs[0], rate); print(d + 1, seed + 1, f"{time.time() - began:.0f}s", flush=True)
else:
    import librosa, numpy as np, soundfile as sf
    from chatterbox.vc import ChatterboxVC
    from faster_whisper import WhisperModel
    ears = WhisperModel("small.en", device="cpu", compute_type="int8"); vc = ChatterboxVC.from_pretrained("cpu"); vc.set_target_voice(REF)
    plain = lambda t: re.sub(r"[^a-z ]", "", t.lower()).split()
    report = []
    for f in sorted(glob.glob("raw/*-*.wav")):
        base = os.path.basename(f)[:-4]; began = time.time()
        made = [(base, *librosa.load(f, sr=None))]
        if "actor" in base:
            made.append((base.replace("actor", "as-edwin"), vc.generate(f).squeeze(0).numpy(), vc.sr))
        for n, y, rate in made:
            y = librosa.effects.trim(y, top_db=40)[0]
            heard = " ".join(s.text.strip() for s in ears.transcribe(librosa.resample(y, orig_sr=rate, target_sr=16000))[0])
            right = round(difflib.SequenceMatcher(None, plain(text), plain(heard)).ratio(), 2)
            y = y * min(.1 / max(1e-4, float(np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)))), .89 / max(1e-4, float(np.abs(y).max())))
            sf.write("line.wav", np.concatenate([np.zeros(int(rate * .06)), y, np.zeros(int(rate * .06))]), rate)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "line.wav", "-ac", "1", "-ar", "24000", "-b:a", "64k", f"out/{name}-{n}.mp3"], check=True)
            report.append(dict(file=f"{name}-{n}.mp3", seconds=round(len(y) / rate, 1), words=right, heard=heard)); print(report[-1], flush=True)
    json.dump(report, open(f"out/{name}.json", "w"), indent=1)
