"""Record one line to direction. Usage: direct.py <line> <batch>
Makes many takes from several ways of writing the line, measures how far each leans on the wanted words (pitch, length, loudness),
keeps the best three, and saves each as made and again with the wanted words lifted and the pauses set."""
import difflib, json, re, subprocess, sys, time
import librosa, numpy as np, parselmouth, soundfile as sf, torch
from faster_whisper import WhisperModel
from parselmouth.praat import call
from qwen_tts import Qwen3TTSModel

# lean: word numbers (from 0) to stress. rise: words that should go up like a question. pause: {after word number: seconds}.
LINES = {
    "lamp": dict(old="edwin-0d653d1aa2", lean=[6], rise=[], pause={3: .5}, ways=[
        "That settles the stove. Now the lamp is smoking.", "That settles the stove. Now the LAMP is smoking!",
        "That settles the stove. Now the lamp, is smoking.", "That settles the stove. Now, the *lamp* is smoking."]),
    "words": dict(old="edwin-7206bcb3da", lean=[5, 6], rise=[6, 11], pause={4: .8, 6: .45}, ways=[
        "That ought to do it. My words? The register had them first?", "That ought to do it... My words?! The register had them first?!",
        "That ought to do it. My words? The register had them... first?", "That ought to do it. MY words? The register had them FIRST?"])}
name, batch = sys.argv[1], int(sys.argv[2])
L = LINES[name]
words = re.sub(r"[^a-z ]", "", L["ways"][0].lower()).split()
chosen = "That ought to do it. The needle never moved, and there are new marks on the clean strip. They began before I opened my mouth. A charming place, this. I shall be charmed rather more indoors."
ears = WhisperModel("small.en", device="cpu", compute_type="int8")


def places(y, rate):
    """Where each word starts and ends, or None if the words are wrong."""
    segs = ears.transcribe(librosa.resample(y, orig_sr=rate, target_sr=16000), word_timestamps=True, initial_prompt=L["ways"][0])[0]
    got = [(re.sub(r"[^a-z]", "", w.word.lower()), w.start, w.end) for s in segs for w in s.words]
    got = [g for g in got if g[0]]
    return [(a, b) for _, a, b in got] if [g[0] for g in got] == words else None


def measure(y, rate, at):
    """Each word's highest pitch in semitones, rise at its end, length per letter and loudness, against the line's own middle."""
    snd = parselmouth.Sound(y.astype("float64"), rate)
    f0 = snd.to_pitch_ac(time_step=.005, pitch_floor=60, pitch_ceiling=380)
    t, f = f0.xs(), f0.selected_array["frequency"]
    mid = np.median(f[f > 0])
    rows = []
    for w, (a, b) in zip(words, at):
        v = f[(t >= a) & (t <= b) & (f > 0)]
        s = 12 * np.log2(v / mid) if len(v) > 3 else np.zeros(4)
        part = y[int(a * rate):int(b * rate)]
        loud = 20 * np.log10(max(1e-5, float(np.sqrt(np.mean(part ** 2))))) if len(part) else -60
        rows.append(dict(word=w, top=float(np.percentile(s, 92)), rise=float(np.mean(s[-max(2, len(s) // 4):]) - np.min(s)), length=(b - a) / (len(w) + 1), loud=loud))
    return rows


def score(rows):
    first = 4 if name == "lamp" else 5  # the sentence that the direction is about
    rest = [r for i, r in enumerate(rows) if i >= first and i not in L["lean"]]
    total = 0
    for i in L["lean"]:
        r = rows[i]
        total += r["top"] - max(x["top"] for x in rest) + 4 * np.log2(r["length"] / np.median([x["length"] for x in rest])) + .4 * (r["loud"] - max(x["loud"] for x in rest))
    for i in L["rise"]:
        total += min(8, rows[i]["rise"])
    return float(total / max(1, len(L["lean"])))


def shape(y, rate, at, lift=3.0, stretch=1.22, gain=2.5):
    """Raise, lengthen and strengthen the wanted words, ease the others down a little, then set the pauses."""
    snd = parselmouth.Sound(y.astype("float64"), rate)
    man = call(snd, "To Manipulation", .005, 60, 380)
    tier, dur, end, e = call(man, "Extract pitch tier"), call(man, "Extract duration tier"), len(y) / rate, .03
    lean = [at[i] for i in L["lean"]]
    for a, b in lean:
        m = (a + b) / 2
        call(tier, "Multiply frequencies", max(0, a - .01), min(end, b + .01), 2 ** (lift / 12))
        for when, v in ((a - e, 1), (a, stretch), (b, stretch), (b + e, 1)):
            call(dur, "Add point", min(end, max(0, when)), v)
    call([tier, man], "Replace pitch tier"); call([dur, man], "Replace duration tier")
    z = call(man, "Get resynthesis (overlap-add)").values[0].astype("float32")
    def moved(t):  # where a moment of the old take falls in the new one
        out = t
        for a, b in lean:
            out += (stretch - 1) * max(0, min(t, b) - a) + (stretch - 1) * e / 2 * ((t > a) + (t > b + e))
        return out
    now = [(moved(a), moved(b)) for a, b in at]
    env = np.ones(len(z), dtype="float32")
    for i in L["lean"]:
        a, b = (int(x * rate) for x in now[i]); env[a:b] = 10 ** (gain / 20)
    k = np.hanning(int(rate * .05)); env = np.convolve(np.pad(env, len(k), mode="edge"), k / k.sum(), "same")[len(k):-len(k)]
    return z * env, now


def pauses(y, rate, at):
    for i in sorted(L["pause"], reverse=True):
        a, b = at[i][1], at[i + 1][0]
        lo, hi = int(max(0, (a - .06) * rate)), int((b + .06) * rate)
        hop = int(rate * .01); part = y[lo:hi]
        if len(part) < 3 * hop: continue
        quiet = [float(np.sqrt(np.mean(part[j:j + hop] ** 2))) for j in range(0, len(part) - hop, hop)]
        cut = lo + int(np.argmin(quiet)) * hop + hop // 2
        # Count the silence already there, and add only what is missing.
        floor = 10 ** (-38 / 20) * np.abs(y).max(); s, t = cut, cut
        while s > lo - rate // 2 and s > 0 and np.abs(y[max(0, s - hop):s]).max() < floor: s -= hop
        while t < len(y) - hop and np.abs(y[t:t + hop]).max() < floor: t += hop
        need = int(L["pause"][i] * rate) - (t - s); f = min(hop, cut, len(y) - cut)
        if need > 0:
            l, r = y[:cut].copy(), y[cut:].copy(); l[-f:] *= np.linspace(1, 0, f); r[:f] *= np.linspace(0, 1, f)
            y = np.concatenate([l, np.zeros(need, dtype="float32"), r])
    return y


def save(y, rate, out):
    y = y * min(.1 / max(1e-4, float(np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)))), .89 / max(1e-4, float(np.abs(y).max())))
    pad = np.zeros(int(rate * .06), dtype="float32"); sf.write("out/line.wav", np.concatenate([pad, y, pad]), rate)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/line.wav", "-ac", "1", "-ar", "24000", "-b:a", "64k", out], check=True)


report = {"line": name}
old, rate = librosa.load(f"old/{L['old']}.mp3", sr=24000)
at = places(old, rate)
if at:
    rows = measure(old, rate, at); report["old"] = dict(score=score(rows), words=rows)
    print("OLD", round(score(rows), 2), flush=True)
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
prompt = model.create_voice_clone_prompt(ref_audio=(librosa.load("voices/chosen/edwin.mp3", sr=24000)[0], 24000), ref_text=chosen)
takes, began, n = [], time.time(), 0
while time.time() - began < 11 * 60:
    say = L["ways"][n % len(L["ways"])]; torch.manual_seed(5000 + batch * 1000 + n); n += 1
    wavs, rate = model.generate_voice_clone(text=say, language="English", voice_clone_prompt=prompt, max_new_tokens=120)
    y = librosa.effects.trim(np.asarray(wavs[0], dtype="float32"), top_db=38)[0]
    at = places(y, rate)
    if not at or not 6 < len(say) / (len(y) / rate) < 22: continue
    rows = measure(y, rate, at); takes.append((score(rows), y, at, rows, say)); print("TAKE", n, round(takes[-1][0], 2), say, flush=True)
takes.sort(key=lambda t: -t[0]); report["takes"] = n; report["good"] = len(takes); report["scores"] = [round(t[0], 2) for t in takes]; report["best"] = []
for k, (s, y, at, rows, say) in enumerate(takes[:3]):
    f = f"out/{name}-{batch}{k + 1}"
    save(pauses(y, rate, at), rate, f + "-as-spoken.mp3")
    z, now = shape(y, rate, at); again = places(z, rate); z2 = pauses(z, rate, now); save(z2, rate, f + "-shaped.mp3")
    shaped = measure(z, rate, now)
    report["best"].append(dict(file=f, said=say, score=s, shaped=score(shaped), words_still_right=bool(again), words=rows, shaped_words=shaped))
json.dump(report, open(f"out/{name}-{batch}.json", "w"), indent=1)
print(json.dumps({k: report[k] for k in ("takes", "good", "scores")}))
